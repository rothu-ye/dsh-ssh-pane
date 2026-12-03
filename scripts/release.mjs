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
 */
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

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

/** Run one command, inheriting the terminal, and return its stdout. */
function run(command, commandArgs, options = {}) {
  return execFileSync(command, commandArgs, { cwd: ROOT, stdio: 'inherit', ...options })
}

/** Run one command and capture its stdout as text. */
function capture(command, commandArgs) {
  return execFileSync(command, commandArgs, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })
}

/** The command line that runs pnpm on this machine. */
function pnpm() {
  if (process.env.PNPM_JS) return [process.execPath, [process.env.PNPM_JS]]
  try {
    capture('pnpm', ['--version'])
    return ['pnpm', []]
  } catch {
    // Fall through to the runtime DSH ships.
  }
  const candidates = [
    join(process.env.LOCALAPPDATA || '', '..', 'dsh', 'dsh-runtimes', 'dsh-primary-runtime', 'dependencies', 'pnpm', 'bin', 'pnpm.mjs'),
    'F:/dsh-home/dsh-runtimes/dsh-primary-runtime/dependencies/pnpm/bin/pnpm.mjs',
  ]
  for (const candidate of candidates) {
    if (candidate && existsSync(candidate)) return [process.execPath, [resolve(candidate)]]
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
  try {
    const status = capture('git', ['status', '--porcelain']).trim()
    if (status !== '' && !dry) {
      console.log('git working tree is not clean:')
      console.log(status)
      throw new Error('commit or stash first, or pass --dry')
    }
  } catch (error) {
    if (String(error.message).indexOf('not clean') >= 0) throw error
    console.log('git unavailable, skipping the cleanliness check')
  }
}

/** Syntax-check both halves with this Node. */
function checkSyntax() {
  for (const file of ['client.js', 'index.js', 'scripts/release.mjs']) {
    process.stdout.write('check ' + file + ' … ')
    capture(process.execPath, ['--check', join(ROOT, file)])
    console.log('ok')
  }
}

/** Pack, then prove the tarball holds every file a user needs. */
function packAndVerify(version) {
  const out = mkdtempSync(join(tmpdir(), 'dsh-pane-pack-'))
  const [command, prefix] = pnpm()
  run(command, prefix.concat(['--dir', ROOT, 'pack', '--pack-destination', out]))
  const tarball = join(out, NAME + '-' + version + '.tgz')
  if (!existsSync(tarball)) throw new Error('pack produced no tarball at ' + tarball)
  const list = capture('tar', ['-tzf', tarball])
    .split('\n')
    .map((line) => line.replace(/^package\//, '').trim())
    .filter(Boolean)
  const missing = REQUIRED.filter((file) => list.indexOf(file) < 0)
  console.log('packed  :', list.length, 'files')
  if (missing.length > 0) throw new Error('tarball is missing: ' + missing.join(', '))
  console.log('contents: ok')
  rmSync(out, { recursive: true, force: true })
}

/** Publish through a throwaway user config so no token touches the disk. */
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
        console.log('published:', NAME + '@' + version, '→ latest is', body['dist-tags'].latest)
        if (body['dist-tags'].latest !== version) {
          console.log('warning :  latest points at', body['dist-tags'].latest, '— approve the staged release on npmjs.com')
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

const current = JSON.parse(readFileSync(PKG, 'utf8')).version
const target = nextVersion(current, requested)
console.log('release :', NAME, current, '→', target, dry ? '(dry run)' : '')

checkGit()
if (dry) {
  checkSyntax()
  packAndVerify(current)
  console.log('dry run: nothing bumped, nothing published')
  process.exit(0)
}

const pkg = JSON.parse(readFileSync(PKG, 'utf8'))
pkg.version = target
writeFileSync(PKG, JSON.stringify(pkg, null, 2) + '\n')

checkSyntax()
packAndVerify(target)
publish()
await confirm(target)

console.log('')
console.log('now finish the release by hand:')
console.log('  git add -A && git commit -m "chore: release ' + target + '"')
console.log('  git tag v' + target + ' && git push && git push --tags')
