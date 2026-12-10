/**
 * One-command release for dsh-ssh-pane.
 *
 *   node scripts/release.mjs patch|minor|major      # or an explicit 0.4.2
 *   node scripts/release.mjs patch --dry            # everything except publishing
 *
 * Environment:
 *   NPM_TOKEN   required to publish; a token that may bypass 2FA, otherwise
 *               npm answers 403 while holding the staged package.
 *   PNPM_JS     optional path to pnpm.mjs when pnpm is not on PATH.
 *
 * What it does, in order: bump the version, syntax-check both halves, pack and
 * verify the tarball contents, publish, then poll the registry until the new
 * version is visible. Sources stay uncommitted on purpose: commit and tag after
 * you have seen the release land.
 *
 * Note: every child process runs with inherited or ignored stdio. A sandboxed
 * DSH host refuses piped stdio for child processes (EPERM on named pipes), so
 * this script never captures a child's stdout — it reads exit codes instead and
 * lists the tarball with Node's own zlib.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gunzipSync } from 'node:zlib'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const PKG = join(ROOT, 'package.json')
const NAME = 'dsh-ssh-pane'

/** Files a published tarball must contain, relative to the package root. */
const REQUIRED = [
  'package.json',
  'index.js',
  'client.js',
  'cordis.patch.yml',
  'assets/xterm.js',
  'assets/xterm.css',
  'assets/addon-fit.js',
  'locale/en.json',
  'locale/zh.json',
  'docs/DETAIL.md',
  'icon.svg',
  'README.md',
]

const args = process.argv.slice(2)
const dry = args.includes('--dry')
const requested = args.find((value) => !value.startsWith('--')) || 'patch'

/** Run one command with the terminal attached; a non-zero exit throws. */
function run(command, commandArgs, options = {}) {
  return execFileSync(command, commandArgs, { cwd: ROOT, stdio: 'inherit', ...options })
}

/** Whether `command` exists, without capturing any output. */
function available(command, commandArgs) {
  try {
    execFileSync(command, commandArgs, { cwd: ROOT, stdio: 'ignore' })
    return true
  } catch (error) {
    return error.code !== 'ENOENT'
  }
}

/** The command line that runs pnpm on this machine. */
function pnpm() {
  if (process.env.PNPM_JS) return [process.execPath, [process.env.PNPM_JS]]
  if (available('pnpm', ['--version'])) return ['pnpm', []]
  const candidates = [
    'F:/dsh-home/dsh-runtimes/dsh-primary-runtime/dependencies/pnpm/bin/pnpm.mjs',
    'C:/Users/' + (process.env.USERNAME || '') + '/.dsh/dsh-runtimes/dsh-primary-runtime/dependencies/pnpm/bin/pnpm.mjs',
  ]
  for (const candidate of candidates) {
    if (existsSync(candidate)) return [process.execPath, [candidate]]
  }
  throw new Error('pnpm not found: put it on PATH or set PNPM_JS to pnpm.mjs')
}

/** The next version for the requested bump, or the explicit version given. */
function nextVersion(current, request) {
  if (/^\d+\.\d+\.\d+/.test(request)) return request
  const [major, minor, patch] = current.split('-')[0].split('.').map(Number)
  if (request === 'major') return (major + 1) + '.0.0'
  if (request === 'minor') return major + '.' + (minor + 1) + '.0'
  if (request === 'patch') return major + '.' + minor + '.' + (patch + 1)
  throw new Error('unknown bump "' + request + '": use patch, minor, major or an explicit version')
}

/** Refuse to release on top of uncommitted work. */
function checkGit() {
  for (const gitArgs of [['diff', '--quiet'], ['diff', '--cached', '--quiet']]) {
    try {
      execFileSync('git', gitArgs, { cwd: ROOT, stdio: 'ignore' })
    } catch (error) {
      if (error.code === 'ENOENT') {
        console.log('git not on PATH, skipping the cleanliness check')
        return
      }
      if (dry) {
        console.log('git     : dirty (ignored by --dry)')
        return
      }
      throw new Error('the working tree is not clean — commit or stash first, or pass --dry')
    }
  }
  console.log('git     : clean')
}

/** Syntax-check both halves with this Node. */
function checkSyntax() {
  for (const file of ['client.js', 'index.js', 'scripts/release.mjs']) {
    process.stdout.write('check ' + file + ' … ')
    run(process.execPath, ['--check', join(ROOT, file)])
    console.log('ok')
  }
}

/** The file names inside a gzipped tar, read without any child process. */
function tarEntries(tarball) {
  const buffer = gunzipSync(readFileSync(tarball))
  const names = []
  for (let offset = 0; offset + 512 <= buffer.length;) {
    const header = buffer.subarray(offset, offset + 512)
    const name = header.subarray(0, 100).toString('utf8').replace(/\0[\s\S]*$/, '')
    if (name === '') break
    const sizeField = header.subarray(124, 136).toString('utf8').replace(/\0[\s\S]*$/, '').trim()
    const size = parseInt(sizeField, 8) || 0
    names.push(name.replace(/^package\//, ''))
    offset += 512 + Math.ceil(size / 512) * 512
  }
  return names
}

/** Pack, then prove the tarball holds every file a user needs. */
function packAndVerify(version) {
  const out = mkdtempSync(join(tmpdir(), 'dsh-pane-pack-'))
  const [command, prefix] = pnpm()
  run(command, prefix.concat(['--dir', ROOT, 'pack', '--pack-destination', out]))
  const tarball = join(out, NAME + '-' + version + '.tgz')
  if (!existsSync(tarball)) throw new Error('pack produced no tarball at ' + tarball)
  const list = tarEntries(tarball)
  const missing = REQUIRED.filter((file) => list.indexOf(file) < 0)
  console.log('packed  :', list.length, 'files')
  if (missing.length > 0) throw new Error('tarball is missing: ' + missing.join(', '))
  console.log('contents: ok')
  rmSync(out, { recursive: true, force: true })
}

/** Publish through a throwaway user config so no token touches the project. */
function publish() {
  const token = process.env.NPM_TOKEN || ''
  if (token === '') throw new Error('NPM_TOKEN is not set')
  const rc = join(tmpdir(), 'dsh-pane-npmrc-' + Date.now())
  writeFileSync(rc, '//registry.npmjs.org/:_authToken=' + token + '\n', { mode: 0o600 })
  try {
    const [command, prefix] = pnpm()
    run(command, prefix.concat(['--dir', ROOT, 'publish', '--no-git-checks']), {
      env: { ...process.env, NPM_CONFIG_USERCONFIG: rc },
    })
  } finally {
    rmSync(rc, { force: true })
  }
}

/** Poll the registry until the new version shows up, or explain why it has not. */
async function confirm(version) {
  const deadline = Date.now() + 90000
  for (;;) {
    try {
      const response = await fetch('https://registry.npmjs.org/' + NAME, {
        headers: { 'user-agent': 'dsh-ssh-pane-release' },
        signal: AbortSignal.timeout(15000),
      })
      const body = await response.json()
      if (body.versions && body.versions[version]) {
        console.log('published:', NAME + '@' + version, '| latest is', body['dist-tags'].latest)
        if (body['dist-tags'].latest !== version) {
          console.log('warning : latest still points at', body['dist-tags'].latest)
          console.log('          approve the staged release at https://www.npmjs.com/package/' + NAME)
        }
        return true
      }
    } catch {
      // Registry hiccup: keep polling until the deadline.
    }
    if (Date.now() > deadline) {
      console.log('not visible after 90s. Open https://www.npmjs.com/package/' + NAME)
      console.log('and approve the staged release, then check the registry again.')
      return false
    }
    await new Promise((done) => setTimeout(done, 3000))
  }
}

/** Read the manifest, tolerating a byte-order mark some editors add. */
function readPackage() {
  return JSON.parse(readFileSync(PKG, 'utf8').replace(/^\uFEFF/, ''))
}

/** Write the manifest back as plain UTF-8 with two-space indentation. */
function writePackage(pkg) {
  writeFileSync(PKG, JSON.stringify(pkg, null, 2) + '\n')
}

const current = readPackage().version
const target = nextVersion(current, requested)
console.log('release :', NAME, current, '→', target, dry ? '(dry run)' : '')

checkGit()
if (dry) {
  checkSyntax()
  packAndVerify(current)
  console.log('dry run: nothing bumped, nothing published')
  process.exit(0)
}

const pkg = readPackage()
pkg.version = target
writePackage(pkg)

checkSyntax()
packAndVerify(target)
publish()
await confirm(target)

console.log('')
console.log('now finish the release by hand:')
console.log('  git add -A && git commit -m "chore: release ' + target + '"')
console.log('  git tag v' + target + ' && git push && git push --tags')
