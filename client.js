/**
 * Browser half of dsh-ssh-pane.
 *
 * Registers a right-sidebar tab type (`dsh-ssh-pane`) that hosts one remote
 * host: an SFTP file tree on the left and an xterm terminal on the right. The
 * conversation stays in the main column.
 *
 * Two-stage seat, as documented by @deepseek-ai/dsh-client-ui-sidebar-right:
 * `sidebarRightTabs.register({ id, kind, multiple, ... })` declares the type,
 * `slots.register('sidebar.right.pane.tab', { key })` draws a tab body, and the
 * optional `sidebar.right.pane.tab.title` seat draws its chip.
 *
 * One tab binds to one host. Picking another host in a tab's toolbar opens a
 * NEW tab for that host instead of rebinding the current one, so several hosts
 * can stay open side by side.
 */
window.__ModuleLoader__.load({
  id: 'dsh-ssh-pane',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    const TAB_ID = 'dsh-ssh-pane'
    const TAB_KIND = 'dsh-ssh-pane'
    const ASSET = {
      css: '/dsh-ssh-pane/xterm.css',
      term: '/dsh-ssh-pane/xterm.js',
      fit: '/dsh-ssh-pane/addon-fit.js',
    }
    const API = {
      hosts: '/api/dsh-ssh/hosts',
      ls: '/api/dsh-ssh/ls',
      terminal: '/api/dsh-ssh/terminal',
      upload: '/api/dsh-ssh/upload',
      download: '/api/dsh-ssh/download',
      exec: '/api/dsh-ssh/exec',
    }

    const ZH = {
      title: 'SSH 终端',
      guide: 'SSH 终端',
      host: '主机',
      files: '文件',
      newTab: '新标签',
      reconnect: '重连',
      refresh: '刷新',
      idle: '未连接',
      connecting: '连接中…',
      ready: '已连接',
      closed: '已断开',
      empty: '空目录',
      loadFail: '读取目录失败',
      upload: '上传',
      download: '下载',
      uploading: '上传中',
      downloading: '下载中',
      uploadDone: '已上传',
      downloadDone: '已下载',
      uploadFail: '上传失败',
      downloadFail: '下载失败',
      downloadCancel: '已取消下载',
      rootDenied: '不能打包整个根目录',
      packing: '打包中',
      working: '处理中',
      copied: '已复制路径',
      copyToPrompt: '复制到（绝对路径）',
      renamePrompt: '新名称',
      mkdirPrompt: '新文件夹名称',
      touchPrompt: '新文件名称',
      deleteConfirm: '确定删除这个条目？此操作不可撤销。',
      downloadDir: '下载（打包为 tar.gz）',
      copyPath: '复制路径',
      copyTo: '复制到…',
      rename: '重命名',
      remove: '删除',
      newFile: '新建文件',
      newFolder: '新建文件夹',
      uploadHere: '上传到此处',
      openInTerminal: '在终端中打开',
      refreshHere: '刷新此目录',
      done: '完成',
      ok: '确定',
      cancel: '取消',
      selected: '已选',
      items: '项',
      filesCount: '个文件',
      preparing: '正在统计',
      pulling: '正在拉取',
      downloadZip: '下载为 ZIP',
      downloadTree: '下载到文件夹…',
      downloadTar: '远端打包 tar.gz',
      tooLarge: '选区超过 300 MB，请改用「远端打包 tar.gz」',
      walkLimit: '目录条目超过 20000，请改用「远端打包 tar.gz」',
      emptySelection: '选区里没有可下载的文件',
      noDirectoryPicker: '当前环境不支持目录选择器，请改用「下载为 ZIP」',
      permTitle: '权限不足',
      permBody: '当前登录账号 {user} 没有权限访问这个路径。',
      permBodyNoUser: '当前登录账号没有权限访问这个路径。',
      permHint: '可以改用有权限的账号，或在右侧终端里用 sudo 操作。',
      expand: '展开',
      collapse: '收起',
      resizePanes: '拖动调整上下两栏高度',
      settingsTitle: '显示设置',
      setTreeIcon: '文件树图标',
      setTreeFont: '文件树字体',
      setTermFont: '终端字体',
      setStatusIcon: '状态栏图标',
      setStatusFont: '状态栏字体',
      setStatusBar: '显示状态栏',
      save: '保存',
      resetDefaults: '恢复默认',
      noHosts: '还没有配置主机，请先在左侧 SSH 面板里添加。',
      hostsFail: '读取主机列表失败',
      socketFail: '终端通道打开失败',
      libFail: 'xterm 资源加载失败',
      insertHint: '双击插入路径 · ⇪ 上传到当前目录 · ⇩ 下载文件',
    }
    const EN = {
      title: 'SSH terminal',
      guide: 'SSH terminal',
      host: 'Host',
      files: 'Files',
      newTab: 'New tab',
      reconnect: 'Reconnect',
      refresh: 'Refresh',
      idle: 'Not connected',
      connecting: 'Connecting…',
      ready: 'Connected',
      closed: 'Disconnected',
      empty: 'Empty directory',
      loadFail: 'Could not read the directory',
      upload: 'Upload',
      download: 'Download',
      uploading: 'Uploading',
      downloading: 'Downloading',
      uploadDone: 'Uploaded',
      downloadDone: 'Downloaded',
      uploadFail: 'Upload failed',
      downloadFail: 'Download failed',
      downloadCancel: 'Download cancelled',
      rootDenied: 'Refusing to archive the filesystem root',
      packing: 'Packing',
      working: 'Working',
      copied: 'Path copied',
      copyToPrompt: 'Copy to (absolute path)',
      renamePrompt: 'New name',
      mkdirPrompt: 'New folder name',
      touchPrompt: 'New file name',
      deleteConfirm: 'Delete this entry? This cannot be undone.',
      downloadDir: 'Download as tar.gz',
      copyPath: 'Copy path',
      copyTo: 'Copy to…',
      rename: 'Rename',
      remove: 'Delete',
      newFile: 'New file',
      newFolder: 'New folder',
      uploadHere: 'Upload here',
      openInTerminal: 'Open in terminal',
      refreshHere: 'Refresh this folder',
      done: 'Done',
      ok: 'OK',
      cancel: 'Cancel',
      selected: 'selected',
      items: 'items',
      filesCount: 'files',
      preparing: 'Collecting',
      pulling: 'Fetching',
      downloadZip: 'Download as ZIP',
      downloadTree: 'Download into a folder…',
      downloadTar: 'Pack a tar.gz on the host',
      tooLarge: 'The selection is over 300 MB — use "Pack a tar.gz on the host" instead',
      walkLimit: 'More than 20000 entries — use "Pack a tar.gz on the host" instead',
      emptySelection: 'The selection holds no downloadable file',
      noDirectoryPicker: 'This environment has no directory picker — use "Download as ZIP"',
      permTitle: 'Permission denied',
      permBody: 'The login account {user} is not allowed to access this path.',
      permBodyNoUser: 'The login account is not allowed to access this path.',
      permHint: 'Use an account with the right permissions, or run the operation with sudo in the terminal.',
      expand: 'Expand',
      collapse: 'Collapse',
      resizePanes: 'Drag to resize the two panes',
      settingsTitle: 'Display settings',
      setTreeIcon: 'Tree icons',
      setTreeFont: 'Tree text',
      setTermFont: 'Terminal text',
      setStatusIcon: 'Status icons',
      setStatusFont: 'Status text',
      setStatusBar: 'Show the status bar',
      save: 'Save',
      resetDefaults: 'Reset',
      noHosts: 'No host configured yet — add one in the SSH panel first.',
      hostsFail: 'Could not read the host list',
      socketFail: 'The terminal channel failed to open',
      libFail: 'Could not load the xterm assets',
      insertHint: 'Double-click to type the path · ⇪ uploads here · ⇩ downloads',
    }
    const L = (() => {
      const lang = String((globalThis.navigator && globalThis.navigator.language) || '').toLowerCase()
      return lang.indexOf('zh') === 0 ? ZH : EN
    })()

    // ------------------------------------------------------------ assets

    let assetsPromise
    /**
     * Load the stylesheet and the two UMD scripts once per page.
     * @returns {{ Terminal: any, FitAddon: any }} the globals they install.
     */
    function loadAssets() {
      if (assetsPromise !== undefined) return assetsPromise
      assetsPromise = (async () => {
        if (document.querySelector('link[data-dsh-ssh-pane]') === null) {
          const link = document.createElement('link')
          link.rel = 'stylesheet'
          link.href = ASSET.css
          link.setAttribute('data-dsh-ssh-pane', '')
          document.head.appendChild(link)
        }
        if (document.querySelector('style[data-dsh-ssh-pane]') === null) {
          const style = document.createElement('style')
          style.setAttribute('data-dsh-ssh-pane', '')
          style.textContent = PANE_CSS
          document.head.appendChild(style)
        }
        if (!globalThis.Terminal) await injectScript(ASSET.term)
        if (!globalThis.FitAddon) await injectScript(ASSET.fit)
        if (!globalThis.Terminal) throw new Error(L.libFail)
        return {
          Terminal: globalThis.Terminal,
          FitAddon: globalThis.FitAddon && globalThis.FitAddon.FitAddon,
        }
      })().catch((error) => {
        assetsPromise = undefined
        throw error
      })
      return assetsPromise
    }

    /**
     * Append one classic script and resolve when it has run.
     * @param src - same-origin asset URL.
     * @returns a promise settling with the script's load.
     */
    function injectScript(src) {
      return new Promise((resolve, reject) => {
        const script = document.createElement('script')
        script.src = src
        script.async = true
        script.onload = () => resolve()
        script.onerror = () => reject(new Error('script failed: ' + src))
        document.head.appendChild(script)
      })
    }

    // ------------------------------------------------------- socket URL

    const WEB_SCHEMES = new Set(['http:', 'https:', 'blob:', 'data:', 'about:', 'filesystem:'])

    /**
     * The terminal socket URL, resolved exactly as dsh-ssh resolves it.
     * @param alias - configured host alias.
     * @param cols - terminal columns.
     * @param rows - terminal rows.
     * @returns an absolute ws:// or wss:// URL.
     */
    function terminalUrl(alias, cols, rows) {
      const query = new URLSearchParams({ alias, cols: String(cols), rows: String(rows) }).toString()
      const location = window.location
      if (WEB_SCHEMES.has(location.protocol)) {
        const scheme = location.protocol === 'https:' ? 'wss' : 'ws'
        return scheme + '://' + location.host + API.terminal + '?' + query
      }
      const transport = globalThis.__DSH_TRANSPORT__
      const base = transport && typeof transport.streamBaseUrl === 'string' ? transport.streamBaseUrl : ''
      if (base === '') throw new Error(L.socketFail)
      const url = new URL(base)
      const scheme = url.protocol === 'https:' ? 'wss' : 'ws'
      return scheme + '://' + url.host + API.terminal + '?' + query
    }

    // ------------------------------------------------------------ utils

    /** Resolve one theme token with a literal fallback. */
    function token(name, fallback) {
      try {
        const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
        return value === '' ? fallback : value
      } catch {
        return fallback
      }
    }

    /** The xterm palette, taken from the page's own theme tokens. */
    function terminalTheme() {
      return {
        background: token('--dsw-alias-bg-base', '#101216'),
        foreground: token('--dsw-alias-label-primary', '#e6e8eb'),
        cursor: token('--dsw-alias-label-primary', '#e6e8eb'),
        cursorAccent: token('--dsw-alias-bg-base', '#101216'),
        selectionBackground: token('--dsw-alias-interactive-bg-hover', '#2a2f3a'),
      }
    }

    /** Join one remote path segment onto a directory path. */
    function joinPath(dir, name) {
      if (dir === '' || dir === '/') return '/' + name
      return dir.replace(/\/+$/, '') + '/' + name
    }

    /** A short human size for a directory listing row. */
    function formatSize(bytes) {
      if (typeof bytes !== 'number' || !isFinite(bytes) || bytes < 0) return ''
      if (bytes < 1024) return bytes + 'B'
      const units = ['K', 'M', 'G', 'T']
      let value = bytes / 1024
      let unit = 0
      while (value >= 1024 && unit < units.length - 1) { value /= 1024; unit++ }
      return (value < 10 ? value.toFixed(1) : String(Math.round(value))) + units[unit]
    }

    /** The parent directory of a remote path (never above the filesystem root). */
    function parentPath(path) {
      const clean = String(path).replace(/\/+$/, '')
      const index = clean.lastIndexOf('/')
      return index <= 0 ? '/' : clean.slice(0, index)
    }

    /** The last path segment, used as a display name. */
    function baseName(path) {
      const parts = String(path).replace(/\/+$/, '').split('/')
      return parts[parts.length - 1] || path
    }

    /**
     * Upload one browser File to a remote absolute path, reading the NDJSON
     * progress stream dsh-ssh answers with.
     * @param file - the picked browser file.
     * @param alias - host alias.
     * @param remotePath - absolute destination on the host.
     * @param onProgress - receives percent updates.
     */
    async function uploadFile(file, alias, remotePath, onProgress) {
      const url = API.upload + '?alias=' + encodeURIComponent(alias) + '&remotePath=' + encodeURIComponent(remotePath)
      const response = await fetch(url, { method: 'POST', body: file, credentials: 'same-origin' })
      if (!response.ok || response.body === null) {
        const text = await response.text().catch(() => '')
        throw new Error(text === '' ? 'HTTP ' + response.status : text.slice(0, 200))
      }
      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''
      let failure = ''
      let sawResult = false
      for (;;) {
        const chunk = await reader.read()
        if (chunk.done) break
        buffer += decoder.decode(chunk.value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() || ''
        for (const line of lines) {
          if (line.trim() === '') continue
          let frame
          try { frame = JSON.parse(line) } catch { continue }
          if (frame.type === 'progress' && frame.progress) {
            onProgress(frame.progress)
          } else if (frame.type === 'result') {
            sawResult = true
            if (!frame.ok) failure = frame.error || 'upload failed'
          }
        }
      }
      if (failure !== '') throw new Error(failure)
      if (!sawResult) throw new Error('upload ended without a result frame')
    }

    /**
     * Download a remote file, preferring the File System Access API so the
     * bytes stream straight to disk, and falling back to a Blob link.
     * @param alias - host alias.
     * @param remotePath - absolute source path on the host.
     * @param onProgress - receives percent updates.
     * @returns the saved filename and byte count.
     */
    async function downloadFile(alias, remotePath, onProgress, nameHint) {
      const url = API.download + '?alias=' + encodeURIComponent(alias) + '&remotePath=' + encodeURIComponent(remotePath)
      const response = await fetch(url, { credentials: 'same-origin' })
      if (!response.ok || response.body === null) {
        const text = await response.text().catch(() => '')
        throw new Error(text === '' ? 'HTTP ' + response.status : text.slice(0, 200))
      }
      const total = Number(response.headers.get('content-length') || '0')
      const disposition = response.headers.get('content-disposition') || ''
      const match = /filename="([^"]+)"/.exec(disposition)
      const filename = nameHint !== undefined && nameHint !== ''
        ? nameHint
        : (match !== null ? match[1] : (remotePath.split('/').pop() || 'download'))
      const reader = response.body.getReader()

      let writable
      if (typeof window.showSaveFilePicker === 'function') {
        let handle
        try {
          handle = await window.showSaveFilePicker({ suggestedName: filename })
        } catch (failure) {
          // A dismissed picker ends the transfer. Falling through to the Blob
          // path here would pop a second, unwanted download.
          if (isCancelled(failure)) {
            try { await response.body.cancel() } catch { /* already gone */ }
            throw new TransferCancelled()
          }
          handle = undefined
        }
        if (handle !== undefined) {
          try {
            writable = await handle.createWritable()
          } catch (failure) {
            if (isCancelled(failure)) {
              try { await response.body.cancel() } catch { /* already gone */ }
              throw new TransferCancelled()
            }
            writable = undefined
          }
        }
      }

      const chunks = []
      let received = 0
      for (;;) {
        const chunk = await reader.read()
        if (chunk.done) break
        if (writable !== undefined) await writable.write(chunk.value)
        else chunks.push(chunk.value)
        received += chunk.value.length
        onProgress({ percent: total > 0 ? Math.round((received / total) * 1000) / 10 : 0 })
      }
      if (writable !== undefined) {
        await writable.close()
        return { filename, bytes: received }
      }
      const blob = new Blob(chunks)
      const objectUrl = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = objectUrl
      anchor.download = filename
      document.body.appendChild(anchor)
      anchor.click()
      anchor.remove()
      setTimeout(() => URL.revokeObjectURL(objectUrl), 10000)
      return { filename, bytes: received }
    }

    /** Marker for "the user dismissed the save dialog"; never an error toast. */
    class TransferCancelled extends Error {
      constructor() {
        super('cancelled')
        this.name = 'TransferCancelled'
      }
    }

    /** Whether a picker failure means the user dismissed the dialog. */
    function isCancelled(failure) {
      if (failure === null || failure === undefined) return false
      const name = String(failure.name || '')
      const message = String(failure.message || '').toLowerCase()
      return name === 'AbortError' || message.indexOf('abort') >= 0 || message.indexOf('cancel') >= 0
    }

    /** Quote one value for a POSIX shell command line. */
    function shQuote(value) {
      return "'" + String(value).replace(/'/g, "'\\''") + "'"
    }

    /**
     * Run one command on the host through dsh-ssh's non-interactive exec route.
     * @returns the command's stdout.
     */
    async function execRemote(alias, command) {
      const response = await fetch(API.exec, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ alias, command }),
      })
      let payload
      try { payload = await response.json() } catch { payload = undefined }
      if (!response.ok) throw new Error(payload && payload.error ? payload.error : 'HTTP ' + response.status)
      const result = (payload && payload.result) || {}
      if (result.success !== true) {
        const detail = result.stderr || result.error || ('exit ' + String(result.exitCode))
        throw new Error(String(detail).trim().slice(0, 300))
      }
      return String(result.stdout || '')
    }

    /**
     * dsh-ssh writes the remote basename into a Content-Disposition header,
     * and a header value outside Latin-1 makes Node throw before the body, so
     * the route answers 400 and the transfer never starts. A name that is not
     * plain ASCII therefore travels through an ASCII temporary copy.
     * @param remotePath - the path the user asked for.
     * @returns whether the name needs that detour.
     */
    function needsAsciiAlias(remotePath) {
      return /[^\x20-\x7e]/.test(baseName(remotePath))
    }

    /**
     * Run `work` against a path the download route accepts, copying a
     * non-ASCII name to a temporary one first and removing it afterwards.
     * @param alias - host alias.
     * @param remotePath - the real remote path.
     * @param work - receives the path the route can serve.
     */
    async function withAsciiPath(alias, remotePath, work) {
      if (!needsAsciiAlias(remotePath)) return work(remotePath)
      const temp = '/tmp/.dsh-pane-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
      await execRemote(alias, 'cp -a -- ' + shQuote(remotePath) + ' ' + shQuote(temp))
      try {
        return await work(temp)
      } finally {
        try { await execRemote(alias, 'rm -f -- ' + shQuote(temp)) } catch { /* best effort */ }
      }
    }

    /** Whether an error means the login account is not allowed to do this. */
    function isPermissionError(message) {
      return /permission denied|eacces|access denied|operation not permitted|not permitted/i.test(String(message === undefined || message === null ? '' : message))
    }

    /**
     * Pack one remote directory with tar, download the archive, then remove it.
     * @returns the saved filename and byte count.
     */
    async function downloadDirectory(alias, dirPath, onProgress) {
      const name = baseName(dirPath) || 'directory'
      const parent = parentPath(dirPath)
      const archive = '/tmp/.dsh-pane-' + Date.now() + '.tgz'
      onProgress({ percent: 0 })
      await execRemote(alias, 'tar czf ' + shQuote(archive) + ' -C ' + shQuote(parent) + ' ' + shQuote(name))
      try {
        return await downloadFile(alias, archive, onProgress, name + '.tar.gz')
      } finally {
        try { await execRemote(alias, 'rm -f ' + shQuote(archive)) } catch { /* best effort */ }
      }
    }

    /**
     * Host aliases waiting for a tab body that cannot read its own params.
     * Entries are timestamped so a stale one never binds the wrong host.
     */
    const pendingAliases = []

    /** Remember the alias an open was asked for. */
    function rememberPending(alias) {
      pendingAliases.push({ alias, at: Date.now() })
      while (pendingAliases.length > 20) pendingAliases.shift()
    }

    /** Take the freshest pending alias, or undefined when none is recent. */
    function takePending() {
      const entry = pendingAliases.shift()
      if (entry === undefined) return undefined
      return Date.now() - entry.at < 5000 ? entry.alias : undefined
    }

    // ----------------------------------------------------------- styles

    const colors = {
      border: 'var(--dsw-alias-border-l1, #2a2f3a)',
      label: 'var(--dsw-alias-label-primary, #e6e8eb)',
      secondary: 'var(--dsw-alias-label-secondary, #8b929c)',
      tertiary: 'var(--dsw-alias-label-tertiary, #6b7280)',
      layer: 'var(--dsw-alias-bg-layer-2, #16181d)',
      hover: 'var(--dsw-alias-interactive-bg-hover, #2a2f3a)',
    }

    /**
     * The tree's styling, modelled on the host's own file tree
     * (`dsh-better-sidebar`): 32px rows, a 25px indent per level, a guide line
     * joining siblings, a hover fill, and a 2px accent bar on the active row.
     */
    /** The indeterminate progress sweep; the tree itself is styled inline. */
    const PANE_CSS = `
@keyframes dsh-ssh-pane-sweep{0%{transform:translateX(-120%)}100%{transform:translateX(320%)}}
@keyframes dsh-ssh-pane-spin{to{transform:rotate(360deg)}}
`


    const styles = {
      root: { display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0, width: '100%' },
      bar: {
        display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 10px',
        borderBottom: '1px solid ' + colors.border, fontSize: '12px', flex: '0 0 auto',
      },
      select: {
        fontSize: '12px', padding: '2px 6px', borderRadius: '6px',
        border: '1px solid ' + colors.border, background: colors.layer,
        color: colors.label, maxWidth: '160px',
      },
      button: {
        fontSize: '12px', padding: '2px 8px', borderRadius: '6px',
        border: '1px solid ' + colors.border, background: 'transparent',
        color: colors.label, cursor: 'pointer', whiteSpace: 'nowrap',
      },
      status: { marginLeft: 'auto', whiteSpace: 'nowrap' },
      note: {
        color: colors.tertiary, overflow: 'hidden', textOverflow: 'ellipsis',
        whiteSpace: 'nowrap', minWidth: 0,
      },
      body: { display: 'flex', flex: '1 1 auto', minHeight: 0 },
      tree: {
        display: 'flex', flexDirection: 'column', minWidth: 0,
        borderRight: '1px solid ' + colors.border, overflow: 'auto', flex: '0 0 auto',
      },
      treeHead: {
        display: 'flex', alignItems: 'center', gap: '6px', padding: '4px 8px',
        fontSize: '11px', color: colors.secondary, borderBottom: '1px solid ' + colors.border,
        position: 'sticky', top: 0, background: 'inherit',
      },
      row: {
        display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px',
        padding: '2px 6px', cursor: 'pointer', color: colors.label, whiteSpace: 'nowrap',
      },
      caret: { width: '10px', flex: '0 0 auto', color: colors.tertiary, fontSize: '10px' },
      name: { overflow: 'hidden', textOverflow: 'ellipsis' },
      size: { marginLeft: 'auto', color: colors.tertiary, fontSize: '10px', paddingLeft: '8px' },
      divider: { width: '4px', cursor: 'col-resize', flex: '0 0 auto', background: 'transparent' },
      termWrap: { display: 'flex', flexDirection: 'column', flex: '1 1 auto', minWidth: 0, minHeight: 0 },
      term: { flex: '1 1 auto', minHeight: 0, padding: '6px 4px 4px 8px', overflow: 'hidden' },
      hint: { padding: '2px 8px', fontSize: '10px', color: colors.tertiary, borderTop: '1px solid ' + colors.border },
    }

    /** The status pill's colour for one state. */
    function statusColor(status) {
      if (status === 'ready') return 'var(--dsw-alias-state-success-primary, #3ba55d)'
      if (status === 'error') return 'var(--dsw-alias-state-error-primary, #e5534b)'
      if (status === 'connecting') return 'var(--dsw-alias-state-warn-primary, #d29922)'
      return colors.tertiary
    }

    /** The status pill's text for one state. */
    function statusText(status) {
      if (status === 'ready') return L.ready
      if (status === 'connecting') return L.connecting
      if (status === 'closed') return L.closed
      return L.idle
    }

    // ------------------------------------------------------------ dialog

    /**
     * A small in-app modal, because an Electron renderer refuses
     * `window.prompt`. `kind: 'input'` resolves to the text or null;
     * `kind: 'confirm'` resolves to true or false; `kind: 'notice'` shows one
     * message with a single acknowledgement button.
     */
    function Dialog(props) {
      const [value, setValue] = React.useState(typeof props.initial === 'string' ? props.initial : '')
      const inputRef = React.useRef(null)
      const notice = props.kind === 'notice'

      React.useEffect(() => {
        if (inputRef.current !== null) {
          inputRef.current.focus()
          if (typeof inputRef.current.select === 'function') inputRef.current.select()
        }
      }, [])

      const accept = () => props.onResolve(notice ? true : (props.kind === 'input' ? value : true))
      const dismiss = () => props.onResolve(notice ? true : (props.kind === 'input' ? null : false))

      return h('div', {
        style: {
          position: 'fixed', inset: 0, zIndex: 90, background: 'rgba(0, 0, 0, 0.45)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        },
        onMouseDown: dismiss,
      }, h('div', {
        style: {
          minWidth: '320px', maxWidth: '78vw', padding: '14px', borderRadius: '10px',
          background: colors.layer, border: '1px solid ' + colors.border,
          boxShadow: '0 12px 32px rgba(0, 0, 0, 0.42)',
        },
        onMouseDown: (event) => event.stopPropagation(),
      },
        h('div', {
          style: { fontSize: '12px', color: colors.secondary, marginBottom: '8px', whiteSpace: 'pre-wrap', lineHeight: 1.5 },
        }, props.title),
        props.kind === 'input' ? h('input', {
          ref: inputRef,
          value,
          onChange: (event) => setValue(event.target.value),
          onKeyDown: (event) => {
            if (event.key === 'Enter') accept()
            if (event.key === 'Escape') dismiss()
          },
          style: {
            width: '100%', boxSizing: 'border-box', fontSize: '13px', padding: '6px 8px',
            borderRadius: '6px', border: '1px solid ' + colors.border,
            background: colors.layer, color: colors.label,
          },
        }) : null,
        h('div', { style: { display: 'flex', gap: '8px', justifyContent: 'flex-end', marginTop: '12px' } },
          notice ? null : h('button', { style: styles.button, onClick: dismiss }, L.cancel),
          h('button', {
            style: {
              ...styles.button,
              borderColor: props.danger === true ? 'var(--dsw-alias-state-error-primary, #e5534b)' : colors.border,
              color: props.danger === true ? 'var(--dsw-alias-state-error-primary, #e5534b)' : colors.label,
            },
            onClick: accept,
          }, L.ok),
        ),
      ))
    }

    // -------------------------------------------------------- transfers

    /** List one remote directory; throws with the route's own message. */
    async function listRemote(alias, path) {
      const url = API.ls + '?alias=' + encodeURIComponent(alias) + '&path=' + encodeURIComponent(path)
      const response = await fetch(url, { credentials: 'same-origin' })
      const payload = await response.json().catch(() => undefined)
      if (!response.ok) throw new Error(payload && payload.error ? payload.error : 'HTTP ' + response.status)
      return payload && Array.isArray(payload.entries) ? payload.entries : []
    }

    /** Hard ceiling before a browser-side archive becomes a bad idea. */
    const ARCHIVE_LIMIT_BYTES = 300 * 1024 * 1024
    /** Hard ceiling on entries walked in one operation. */
    const WALK_LIMIT = 20000

    /**
     * Walk every selected root into a flat file list, keeping the path each
     * file must take inside the archive or the chosen folder.
     * @param alias - host alias.
     * @param roots - selected entries ({ path, rel, type }).
     * @param onTick - progress callback while walking.
     * @returns every file with its archive-relative path and the byte total.
     */
    async function collectRemoteFiles(alias, roots, onTick) {
      const files = []
      let totalBytes = 0
      let visited = 0
      const queue = roots.map((root) => ({ path: root.path, rel: root.rel, type: root.type, size: root.size }))
      while (queue.length > 0) {
        const item = queue.shift()
        visited++
        if (visited > WALK_LIMIT) throw new Error('WALK_LIMIT')
        if (item.type === 'file') {
          files.push({ remote: item.path, rel: item.rel })
          totalBytes += typeof item.size === 'number' ? item.size : 0
        } else if (item.type === 'dir') {
          const entries = await listRemote(alias, item.path)
          for (const entry of entries) {
            const type = entry.type === 'dir' ? 'dir' : entry.type === 'file' ? 'file' : 'skip'
            if (type === 'skip') continue
            queue.push({
              path: joinPath(item.path, entry.name),
              rel: item.rel + '/' + entry.name,
              type,
              size: entry.size,
            })
          }
        }
        if (onTick !== undefined) onTick({ entries: visited, files: files.length, bytes: totalBytes })
      }
      return { files, totalBytes }
    }

    // ------------------------------------------------------------- zip

    /** CRC-32 lookup table, built once. */
    const CRC_TABLE = (() => {
      const table = new Uint32Array(256)
      for (let index = 0; index < 256; index++) {
        let value = index
        for (let bit = 0; bit < 8; bit++) value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1
        table[index] = value >>> 0
      }
      return table
    })()

    /** The ZIP checksum for one byte range. */
    function crc32(bytes) {
      let crc = 0xffffffff
      for (let index = 0; index < bytes.length; index++) {
        crc = CRC_TABLE[(crc ^ bytes[index]) & 0xff] ^ (crc >>> 8)
      }
      return (crc ^ 0xffffffff) >>> 0
    }

    /** Pack a Date into the DOS time and date words a ZIP header carries. */
    function dosDateTime(date) {
      const time = (date.getHours() << 11) | (date.getMinutes() << 5) | Math.floor(date.getSeconds() / 2)
      const day = ((date.getFullYear() - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate()
      return { time: time & 0xffff, date: day & 0xffff }
    }

    /**
     * A minimal ZIP writer: stored (uncompressed) entries, UTF-8 names. No
     * dependency, and Windows Explorer opens the result without a helper.
     */
    class ZipWriter {
      constructor() {
        this.parts = []
        this.entries = []
        this.offset = 0
      }

      /** Append one stored file. */
      add(name, bytes) {
        const nameBytes = new TextEncoder().encode(name)
        const crc = crc32(bytes)
        const stamp = dosDateTime(new Date())
        const local = new Uint8Array(30 + nameBytes.length)
        const view = new DataView(local.buffer)
        view.setUint32(0, 0x04034b50, true)
        view.setUint16(4, 20, true)
        view.setUint16(6, 0x0800, true)
        view.setUint16(8, 0, true)
        view.setUint16(10, stamp.time, true)
        view.setUint16(12, stamp.date, true)
        view.setUint32(14, crc, true)
        view.setUint32(18, bytes.length, true)
        view.setUint32(22, bytes.length, true)
        view.setUint16(26, nameBytes.length, true)
        view.setUint16(28, 0, true)
        local.set(nameBytes, 30)
        this.parts.push(local, bytes)
        this.entries.push({ name: nameBytes, crc, size: bytes.length, offset: this.offset, time: stamp.time, date: stamp.date })
        this.offset += local.length + bytes.length
      }

      /** Close the archive and return it as a Blob. */
      finish() {
        const central = []
        let centralSize = 0
        for (const entry of this.entries) {
          const head = new Uint8Array(46 + entry.name.length)
          const view = new DataView(head.buffer)
          view.setUint32(0, 0x02014b50, true)
          view.setUint16(4, 20, true)
          view.setUint16(6, 20, true)
          view.setUint16(8, 0x0800, true)
          view.setUint16(10, 0, true)
          view.setUint16(12, entry.time, true)
          view.setUint16(14, entry.date, true)
          view.setUint32(16, entry.crc, true)
          view.setUint32(20, entry.size, true)
          view.setUint32(24, entry.size, true)
          view.setUint16(28, entry.name.length, true)
          view.setUint16(30, 0, true)
          view.setUint16(32, 0, true)
          view.setUint16(34, 0, true)
          view.setUint16(36, 0, true)
          view.setUint32(38, 0, true)
          view.setUint32(42, entry.offset, true)
          head.set(entry.name, 46)
          central.push(head)
          centralSize += head.length
        }
        const end = new Uint8Array(22)
        const view = new DataView(end.buffer)
        view.setUint32(0, 0x06054b50, true)
        view.setUint16(4, 0, true)
        view.setUint16(6, 0, true)
        view.setUint16(8, this.entries.length, true)
        view.setUint16(10, this.entries.length, true)
        view.setUint32(12, centralSize, true)
        view.setUint32(16, this.offset, true)
        view.setUint16(20, 0, true)
        return new Blob(this.parts.concat(central, [end]), { type: 'application/zip' })
      }
    }

    /** Hand one Blob to the user as a file download. */
    function saveBlob(blob, filename) {
      const objectUrl = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = objectUrl
      anchor.download = filename
      document.body.appendChild(anchor)
      anchor.click()
      anchor.remove()
      setTimeout(() => URL.revokeObjectURL(objectUrl), 20000)
    }

    /** Fetch one remote file completely into memory. */
    async function fetchRemoteFile(alias, remotePath) {
      const url = API.download + '?alias=' + encodeURIComponent(alias) + '&remotePath=' + encodeURIComponent(remotePath)
      const response = await fetch(url, { credentials: 'same-origin' })
      if (!response.ok) {
        const text = await response.text().catch(() => '')
        throw new Error(text === '' ? 'HTTP ' + response.status : text.slice(0, 200))
      }
      return new Uint8Array(await response.arrayBuffer())
    }

    // ------------------------------------------------------------ icons

    /** Icon tints, picked to read on both light and dark backgrounds. */
    const ICON_COLORS = {
      folder: '#e8b55b',
      code: '#6cb6ff',
      text: '#9aa4b2',
      image: '#c084fc',
      archive: '#f0a35e',
      media: '#5ad1b0',
      pdf: '#ef7a7a',
      exec: '#8fd18f',
      file: '#9aa4b2',
    }

    /** Extension → glyph kind. */
    const EXT_KIND = (() => {
      const map = new Map()
      const put = (kind, list) => { for (const ext of list) map.set(ext, kind) }
      put('code', ['js', 'mjs', 'cjs', 'ts', 'tsx', 'jsx', 'json', 'py', 'go', 'rs', 'c', 'h', 'cc', 'cpp', 'hpp', 'java', 'kt', 'rb', 'php', 'sh', 'bash', 'zsh', 'sql', 'yml', 'yaml', 'toml', 'xml', 'html', 'htm', 'css', 'scss', 'less', 'lua', 'pl', 'vue', 'svelte', 'gradle', 'cmake', 'ini', 'conf', 'cfg'])
      put('text', ['txt', 'md', 'log', 'properties', 'env', 'rst', 'csv', 'tsv', 'lock'])
      put('image', ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'bmp', 'ico', 'tiff', 'psd'])
      put('archive', ['zip', 'tar', 'gz', 'tgz', 'bz2', 'xz', '7z', 'rar', 'zst', 'jar', 'war'])
      put('media', ['mp3', 'wav', 'flac', 'aac', 'ogg', 'm4a', 'mp4', 'mkv', 'avi', 'mov', 'webm', 'wmv', 'flv'])
      put('pdf', ['pdf'])
      put('exec', ['exe', 'bin', 'run', 'app', 'deb', 'rpm', 'apk', 'msi', 'dll', 'so', 'dylib'])
      return map
    })()

    /** The glyph kind for one entry. */
    function kindOf(entry) {
      if (entry.type === 'dir') return 'folder'
      const name = String(entry.name === undefined ? '' : entry.name)
      const dot = name.lastIndexOf('.')
      const ext = dot >= 0 ? name.slice(dot + 1).toLowerCase() : ''
      return EXT_KIND.get(ext) || 'file'
    }

    /** One 14px file glyph, drawn inline so no asset request is needed. */
    function fileIcon(entry, size) {
      const box = typeof size === 'number' && size > 0 ? size : 14
      const kind = kindOf(entry)
      const color = ICON_COLORS[kind] || ICON_COLORS.file
      const frame = { width: box, height: box, viewBox: '0 0 16 16', 'aria-hidden': 'true', style: { flex: 'none', display: 'block' } }
      if (kind === 'folder') {
        return h('svg', frame, h('path', {
          d: 'M1.6 4.3c0-.66.54-1.2 1.2-1.2h3.05l1.3 1.4h6.05c.66 0 1.2.54 1.2 1.2v6.2c0 .66-.54 1.2-1.2 1.2H2.8c-.66 0-1.2-.54-1.2-1.2z',
          fill: color,
        }))
      }
      if (kind === 'image') {
        return h('svg', frame,
          h('rect', { x: 2, y: 2.6, width: 12, height: 10.8, rx: 1.5, fill: 'none', stroke: color, strokeWidth: 1.3 }),
          h('circle', { cx: 5.9, cy: 6.3, r: 1.15, fill: color }),
          h('path', { d: 'M3.2 12.1l3.1-3.3 2.1 2.1 2-2.3 2.4 3.5z', fill: color }))
      }
      if (kind === 'archive') {
        return h('svg', frame,
          h('rect', { x: 2.6, y: 3, width: 10.8, height: 10.4, rx: 1.4, fill: 'none', stroke: color, strokeWidth: 1.3 }),
          h('path', { d: 'M8 3.4v1.9M8 6.4v1.9M8 9.4v1.9', stroke: color, strokeWidth: 1.3, strokeLinecap: 'round' }))
      }
      if (kind === 'media') {
        return h('svg', frame,
          h('circle', { cx: 8, cy: 8, r: 5.6, fill: 'none', stroke: color, strokeWidth: 1.3 }),
          h('path', { d: 'M6.8 5.7l4 2.3-4 2.3z', fill: color }))
      }
      if (kind === 'pdf') {
        return h('svg', frame,
          h('path', { d: 'M4.1 1.9h5.1L12.9 5.6v8.5H4.1z', fill: 'none', stroke: color, strokeWidth: 1.3, strokeLinejoin: 'round' }),
          h('path', { d: 'M9 2.1v3.5h3.5', fill: 'none', stroke: color, strokeWidth: 1.1 }))
      }
      if (kind === 'code') {
        return h('svg', frame, h('path', {
          d: 'M6.1 5.3L3.5 8l2.6 2.7M9.9 5.3L12.5 8l-2.6 2.7',
          fill: 'none', stroke: color, strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round',
        }))
      }
      if (kind === 'exec') {
        return h('svg', frame,
          h('rect', { x: 2, y: 2.6, width: 12, height: 10.8, rx: 2, fill: 'none', stroke: color, strokeWidth: 1.3 }),
          h('path', { d: 'M5.4 6.3L7.5 8l-2.1 1.7M9 10.2h2.2', fill: 'none', stroke: color, strokeWidth: 1.3, strokeLinecap: 'round', strokeLinejoin: 'round' }))
      }
      return h('svg', frame,
        h('path', { d: 'M4.1 1.9h5.1L12.9 5.6v8.5H4.1z', fill: 'none', stroke: color, strokeWidth: 1.3, strokeLinejoin: 'round' }),
        h('path', { d: 'M9 2.1v3.5h3.5', fill: 'none', stroke: color, strokeWidth: 1.1 }),
        h('path', { d: 'M6 8.4h4.2M6 10.4h4.2', stroke: color, strokeWidth: 1.1, strokeLinecap: 'round' }))
    }

    /** A rotating glyph used wherever a directory is still loading. */
    function spinner(size) {
      const box = size || 12
      return h('svg', {
        width: box, height: box, viewBox: '0 0 16 16', 'aria-hidden': 'true',
        style: { display: 'block', animation: 'dsh-ssh-pane-spin .9s linear infinite' },
      }, h('path', {
        d: 'M8 2.2a5.8 5.8 0 1 1-4.1 1.7',
        fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round',
      }))
    }

    // ---------------------------------------------------------- settings

    /** Where the pane remembers its display preferences. */
    const SETTINGS_KEY = 'dsh-ssh-pane:settings'

    /** Out-of-the-box sizes, matching the host's own type scale. */
    const DEFAULT_SETTINGS = {
      treeIcon: 14,
      treeFont: 12,
      termFont: 12,
      statusIcon: 14,
      statusFont: 12,
      statusBar: true,
    }

    /** The sliders the dialog offers; `label` names a locale key. */
    const SETTING_SLIDERS = [
      { key: 'treeIcon', label: 'setTreeIcon', min: 10, max: 24 },
      { key: 'treeFont', label: 'setTreeFont', min: 10, max: 18 },
      { key: 'termFont', label: 'setTermFont', min: 10, max: 24 },
      { key: 'statusIcon', label: 'setStatusIcon', min: 10, max: 24 },
      { key: 'statusFont', label: 'setStatusFont', min: 10, max: 18 },
    ]

    /** Read the saved settings, ignoring anything malformed. */
    function loadSettings() {
      const fallback = { ...DEFAULT_SETTINGS }
      try {
        const storage = globalThis.localStorage
        if (storage === undefined || storage === null) return fallback
        const raw = storage.getItem(SETTINGS_KEY)
        if (raw === null || raw === undefined || raw === '') return fallback
        const parsed = JSON.parse(raw)
        if (parsed === null || typeof parsed !== 'object') return fallback
        for (const key of Object.keys(DEFAULT_SETTINGS)) {
          const value = parsed[key]
          if (typeof DEFAULT_SETTINGS[key] === 'boolean') {
            if (typeof value === 'boolean') fallback[key] = value
          } else if (typeof value === 'number' && isFinite(value)) {
            fallback[key] = value
          }
        }
        return fallback
      } catch {
        return fallback
      }
    }

    /** Persist the settings; a blocked storage must not break the pane. */
    function saveSettings(settings) {
      try {
        const storage = globalThis.localStorage
        if (storage !== undefined && storage !== null) storage.setItem(SETTINGS_KEY, JSON.stringify(settings))
      } catch {
        // Private mode or a full quota: keep the in-memory values only.
      }
    }

    /** The settings dialog: five size sliders and the status-bar switch. */
    function SettingsDialog(props) {
      const draft = props.draft
      const set = (key, value) => props.onChange({ ...draft, [key]: value })
      const secondary = 'var(--dsw-alias-label-secondary, #8b929c)'
      const primary = 'var(--dsw-alias-label-primary, #e6e8eb)'

      return h('div', {
        style: {
          position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(0, 0, 0, 0.45)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        },
        onMouseDown: props.onCancel,
      }, h('div', {
        style: {
          width: '320px', maxWidth: '86vw', padding: '14px', borderRadius: '10px',
          background: colors.layer, border: '1px solid ' + colors.border,
          boxShadow: '0 12px 32px rgba(0, 0, 0, 0.42)',
        },
        onMouseDown: (event) => event.stopPropagation(),
      },
        h('div', { style: { fontSize: '13px', fontWeight: 600, color: primary, marginBottom: '12px' } }, L.settingsTitle),
        SETTING_SLIDERS.map((row) => h('div', {
          key: row.key,
          style: { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '9px' },
        },
          h('span', { style: { width: '92px', flex: 'none', fontSize: '12px', color: secondary } }, L[row.label]),
          h('input', {
            type: 'range', min: row.min, max: row.max, step: 1, value: draft[row.key],
            onChange: (event) => set(row.key, Number(event.target.value)),
            style: { flex: '1 1 auto', minWidth: 0 },
          }),
          h('span', {
            style: { width: '26px', flex: 'none', textAlign: 'right', fontSize: '12px', fontFamily: 'var(--ds-font-family-code, monospace)', color: primary },
          }, String(draft[row.key])),
        )),
        h('label', {
          style: { display: 'flex', alignItems: 'center', gap: '8px', margin: '10px 0 2px', fontSize: '12px', color: secondary, cursor: 'pointer' },
        },
          h('input', {
            type: 'checkbox', checked: draft.statusBar === true,
            onChange: (event) => set('statusBar', event.target.checked),
          }),
          L.setStatusBar,
        ),
        h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginTop: '14px' } },
          h('button', { style: styles.button, onClick: () => props.onChange({ ...DEFAULT_SETTINGS }) }, L.resetDefaults),
          h('span', { style: { display: 'flex', gap: '8px' } },
            h('button', { style: styles.button, onClick: props.onCancel }, L.cancel),
            h('button', { style: styles.button, onClick: () => props.onSave(draft) }, L.save),
          ),
        ),
      ))
    }

    /** The gear the tree header shows at its far left. */
    function gearIcon() {
      return h('svg', {
        width: 14, height: 14, viewBox: '0 0 24 24', 'aria-hidden': 'true',
        style: { display: 'block' },
        fill: 'none', stroke: 'currentColor', strokeWidth: 2,
        strokeLinecap: 'round', strokeLinejoin: 'round',
      },
        h('circle', { cx: 12, cy: 12, r: 3 }),
        h('path', {
          d: 'M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-1.08-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09a1.65 1.65 0 0 0 1.51-1.08 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z',
        }),
      )
    }

    // ------------------------------------------------------- host status

    /** One sampling command; every field is optional so a minimal host still answers. */
    const STATUS_COMMAND = [
      'host=$(hostname 2>/dev/null)',
      'os=$(. /etc/os-release 2>/dev/null && echo "$PRETTY_NAME")',
      'kernel=$(uname -r 2>/dev/null)',
      'cpus=$(nproc 2>/dev/null || grep -c ^processor /proc/cpuinfo 2>/dev/null)',
      'load=$(cut -d" " -f1-3 /proc/loadavg 2>/dev/null)',
      'proc=$(cut -d" " -f4 /proc/loadavg 2>/dev/null)',
      'up=$(cut -d. -f1 /proc/uptime 2>/dev/null)',
      'mem=$(free -b 2>/dev/null | awk \'/^Mem:/{print $3" "$2}\')',
      'swap=$(free -b 2>/dev/null | awk \'/^Swap:/{print $3" "$2}\')',
      'disk=$(df -P / 2>/dev/null | awk \'NR==2{print $3" "$2}\')',
      'ip=$(hostname -I 2>/dev/null | awk \'{print $1}\')',
      'stat=$(awk \'/^cpu /{print $2+$3+$4, $5+$6+$7+$8}\' /proc/stat 2>/dev/null)',
      'net=$(awk \'NR>2{iface=$1;sub(":","",iface);if(iface=="lo")next;rx+=$2;tx+=$10}END{print rx+0, tx+0}\' /proc/net/dev 2>/dev/null)',
      'uid=$(id -u 2>/dev/null)',
      'gname=$(id -gn 2>/dev/null)',
      'groups=$(id -Gn 2>/dev/null)',
      'procs=$(ps -e --no-headers 2>/dev/null | wc -l)',
      'pusers=$(ps -e -o user= 2>/dev/null | sort | uniq -c | sort -rn | head -12 | awk \'{printf "%s:%s,", $2, $1}\')',
      'sess=$(who 2>/dev/null | wc -l)',
      'ips=$(who 2>/dev/null | awk \'{u=$1; ip=$NF; gsub(/[()]/,"",ip); if (ip ~ /^[0-9]+\\.[0-9]+\\.[0-9]+\\.[0-9]+$/) printf "%s:%s,", u, ip}\')',
      'echo "host=$host"; echo "os=$os"; echo "kernel=$kernel"; echo "cpus=$cpus"; echo "load=$load"; echo "proc=$proc"; echo "up=$up"; echo "mem=$mem"; echo "swap=$swap"; echo "disk=$disk"; echo "ip=$ip"; echo "stat=$stat"; echo "net=$net"; echo "uid=$uid"; echo "gname=$gname"; echo "groups=$groups"; echo "procs=$procs"; echo "pusers=$pusers"; echo "sess=$sess"; echo "ips=$ips"',
    ].join('; ')

    /** Parse the key=value lines the sampling command prints. */
    function parseStatus(text) {
      const out = {}
      for (const line of String(text || '').split('\n')) {
        const eq = line.indexOf('=')
        if (eq <= 0) continue
        out[line.slice(0, eq).trim()] = line.slice(eq + 1).trim()
      }
      const nums = (value) => String(value === undefined ? '' : value)
        .split(/\s+/)
        .map((piece) => Number(piece))
        .filter((number) => isFinite(number))
      const load = nums(out.load)
      const mem = nums(out.mem)
      const swap = nums(out.swap)
      const disk = nums(out.disk)
      const stat = nums(out.stat)
      const net = nums(out.net)
      const proc = String(out.proc || '').split('/')
      // `user:count,` pairs, already sorted by count on the host.
      const pairs = (value) => String(value === undefined ? '' : value)
        .split(',')
        .filter((chunk) => chunk.indexOf(':') > 0)
        .map((chunk) => {
          const at = chunk.indexOf(':')
          return [chunk.slice(0, at).trim(), chunk.slice(at + 1).trim()]
        })
      const procsByUser = pairs(out.pusers)
        .map(([user, count]) => ({ user, count: Number(count) || 0 }))
        .filter((row) => row.user !== '' && row.count > 0)
      // Several sessions of one account can arrive from different addresses.
      const ipsByUser = {}
      for (const [user, address] of pairs(out.ips)) {
        if (user === '') continue
        if (ipsByUser[user] === undefined) ipsByUser[user] = []
        if (ipsByUser[user].indexOf(address) < 0) ipsByUser[user].push(address)
      }
      return {
        host: out.host || '',
        os: out.os || '',
        kernel: out.kernel || '',
        cpus: Number(out.cpus) || 0,
        load1: load[0] || 0,
        load5: load[1] || 0,
        load15: load[2] || 0,
        procsRunning: Number(proc[0]) || 0,
        // `ps -e` counts processes; /proc/loadavg counts tasks including threads,
        // so the per-user breakdown only adds up against the `ps` figure.
        procsTotal: Number(out.procs) || Number(proc[1]) || 0,
        procsByUser,
        sessions: Number(out.sess) || 0,
        ipsByUser,
        uptime: Number(out.up) || 0,
        memUsed: mem[0] || 0,
        memTotal: mem[1] || 0,
        swapUsed: swap[0] || 0,
        swapTotal: swap[1] || 0,
        // `df -P` reports 1024-byte blocks, not bytes.
        diskUsed: (disk[0] || 0) * 1024,
        diskTotal: (disk[1] || 0) * 1024,
        diskPct: disk[1] > 0 ? Math.round(((disk[0] || 0) / disk[1]) * 100) : 0,
        ip: out.ip || '',
        statBusy: stat[0] || 0,
        statTotal: stat[1] || 0,
        netRx: net[0] || 0,
        netTx: net[1] || 0,
        uid: out.uid || '',
        gname: out.gname || '',
        groups: out.groups || '',
      }
    }

    /** A compact duration for the status line. */
    function formatUptime(seconds) {
      if (!seconds || seconds < 60) return '—'
      const days = Math.floor(seconds / 86400)
      const hours = Math.floor((seconds % 86400) / 3600)
      if (days > 0) return days + 'd ' + hours + 'h'
      const minutes = Math.floor((seconds % 3600) / 60)
      return hours > 0 ? hours + 'h ' + minutes + 'm' : minutes + 'm'
    }

    /** A byte count in binary units. */
    function formatBytes(bytes) {
      if (!bytes || bytes < 0) return '0 B'
      const units = ['B', 'KB', 'MB', 'GB', 'TB', 'PB']
      let value = bytes
      let unit = 0
      while (value >= 1024 && unit < units.length - 1) { value /= 1024; unit++ }
      return (value >= 100 ? Math.round(value) : value.toFixed(1)) + ' ' + units[unit]
    }

    /** A transfer rate, or an em dash before the first usable pair of samples. */
    function formatRate(bytesPerSecond) {
      if (bytesPerSecond === null || bytesPerSecond === undefined) return '—'
      return formatBytes(bytesPerSecond) + '/s'
    }

    /** Percent of a part inside a whole, rounded, or null when unknown. */
    function percentOf(part, whole) {
      if (!whole || whole <= 0) return null
      return Math.round((part / whole) * 1000) / 10
    }

    /** The small glyphs the status bar uses in place of labels. */
    const STATUS_ICONS = {
      server: (color, size) => h('svg', { width: size, height: size, viewBox: '0 0 16 16', 'aria-hidden': 'true', style: { display: 'block' } },
        h('rect', { x: 2.4, y: 3, width: 11.2, height: 4.2, rx: 1.1, fill: 'none', stroke: color, strokeWidth: 1.2 }),
        h('rect', { x: 2.4, y: 8.8, width: 11.2, height: 4.2, rx: 1.1, fill: 'none', stroke: color, strokeWidth: 1.2 }),
        h('circle', { cx: 4.6, cy: 5.1, r: 0.75, fill: color }),
        h('circle', { cx: 4.6, cy: 10.9, r: 0.75, fill: color })),
      cpu: (color, size) => h('svg', { width: size, height: size, viewBox: '0 0 16 16', 'aria-hidden': 'true', style: { display: 'block' } },
        h('rect', { x: 3.6, y: 3.6, width: 8.8, height: 8.8, rx: 1.4, fill: 'none', stroke: color, strokeWidth: 1.2 }),
        h('rect', { x: 6, y: 6, width: 4, height: 4, rx: 0.6, fill: color }),
        h('path', { d: 'M6 1.8v1.6M10 1.8v1.6M6 12.6v1.6M10 12.6v1.6M1.8 6h1.6M1.8 10h1.6M12.6 6h1.6M12.6 10h1.6', stroke: color, strokeWidth: 1.1, strokeLinecap: 'round' })),
      ram: (color, size) => h('svg', { width: size, height: size, viewBox: '0 0 16 16', 'aria-hidden': 'true', style: { display: 'block' } },
        h('rect', { x: 1.8, y: 4.6, width: 12.4, height: 6.8, rx: 1.2, fill: 'none', stroke: color, strokeWidth: 1.2 }),
        h('path', { d: 'M4.4 7v2.4M6.6 7v2.4M8.8 7v2.4M11 7v2.4', stroke: color, strokeWidth: 1.1, strokeLinecap: 'round' })),
      up: (color, size) => h('svg', { width: size, height: size, viewBox: '0 0 16 16', 'aria-hidden': 'true', style: { display: 'block' } },
        h('path', { d: 'M8 12.6V3.6M4.6 7L8 3.6 11.4 7', fill: 'none', stroke: color, strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round' })),
      down: (color, size) => h('svg', { width: size, height: size, viewBox: '0 0 16 16', 'aria-hidden': 'true', style: { display: 'block' } },
        h('path', { d: 'M8 3.4v9M4.6 9L8 12.4 11.4 9', fill: 'none', stroke: color, strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round' })),
      user: (color, size) => h('svg', { width: size, height: size, viewBox: '0 0 16 16', 'aria-hidden': 'true', style: { display: 'block' } },
        h('circle', { cx: 8, cy: 5.6, r: 2.5, fill: 'none', stroke: color, strokeWidth: 1.2 }),
        h('path', { d: 'M3.4 13.2c0-2.4 2.1-3.9 4.6-3.9s4.6 1.5 4.6 3.9', fill: 'none', stroke: color, strokeWidth: 1.2, strokeLinecap: 'round' })),
      procs: (color, size) => h('svg', { width: size, height: size, viewBox: '0 0 16 16', 'aria-hidden': 'true', style: { display: 'block' } },
        h('path', { d: 'M3.2 4.4h9.6M3.2 8h9.6M3.2 11.6h9.6', stroke: color, strokeWidth: 1.3, strokeLinecap: 'round' }),
        h('circle', { cx: 2, cy: 4.4, r: 0.7, fill: color }),
        h('circle', { cx: 2, cy: 8, r: 0.7, fill: color }),
        h('circle', { cx: 2, cy: 11.6, r: 0.7, fill: color })),
    }

    /**
     * The host strip under the terminal: one segment per measurement, each with
     * its own glyph and its own hover panel, the way MobaXterm lays it out.
     * @param props.alias - host alias to sample.
     * @param props.user - login user, for the user segment.
     * @param props.host - configured address, for the hover panel.
     */
    function HostStatus(props) {
      const [info, setInfo] = React.useState(undefined)
      const [failure, setFailure] = React.useState('')
      const [hover, setHover] = React.useState('')
      const [anchor, setAnchor] = React.useState(undefined)
      const previousRef = React.useRef(undefined)
      const netRef = React.useRef(undefined)

      React.useEffect(() => {
        if (props.alias === '') return undefined
        let alive = true
        let timer
        const sample = async () => {
          if (typeof document !== 'undefined' && document.hidden === true) return
          try {
            const startedAt = Date.now()
            const text = await execRemote(props.alias, STATUS_COMMAND)
            if (!alive) return
            const parsed = parseStatus(text)
            const previous = previousRef.current
            let cpu = null
            if (previous !== undefined && parsed.statTotal > previous.statTotal) {
              const busy = parsed.statBusy - previous.statBusy
              const total = parsed.statTotal - previous.statTotal
              if (total > 0) cpu = Math.max(0, Math.min(100, Math.round((busy / total) * 1000) / 10))
            }
            previousRef.current = { statBusy: parsed.statBusy, statTotal: parsed.statTotal }

            const net = netRef.current
            let txRate = null
            let rxRate = null
            if (net !== undefined && startedAt > net.at) {
              const seconds = (startedAt - net.at) / 1000
              const deltaTx = parsed.netTx - net.tx
              const deltaRx = parsed.netRx - net.rx
              // A reboot resets the counters; a negative delta is not a rate.
              txRate = deltaTx >= 0 ? deltaTx / seconds : 0
              rxRate = deltaRx >= 0 ? deltaRx / seconds : 0
            }
            netRef.current = { at: startedAt, tx: parsed.netTx, rx: parsed.netRx }

            setInfo({ ...parsed, cpu, txRate, rxRate })
            setFailure('')
          } catch (error) {
            if (!alive) return
            setFailure(error && error.message ? error.message : String(error))
          }
        }
        sample()
        timer = setInterval(sample, 5000)
        const onVisible = () => { if (document.hidden !== true) sample() }
        document.addEventListener('visibilitychange', onVisible)
        return () => {
          alive = false
          clearInterval(timer)
          document.removeEventListener('visibilitychange', onVisible)
        }
      }, [props.alias])

      const known = info !== undefined
      const memPct = known ? percentOf(info.memUsed, info.memTotal) : null
      const diskPct = known ? info.diskPct : null
      const cpuText = known && info.cpu !== null && info.cpu !== undefined ? info.cpu + '%' : '—'
      const ramText = memPct === null ? '—' : Math.round(memPct) + '%'
      const nameText = known && info.host !== '' ? info.host : (props.host === '' ? '—' : props.host)
      const userText = props.user === '' ? '—' : props.user
      const procsText = known && info.procsTotal > 0 ? String(info.procsTotal) : '—'

      /**
       * The process panel: totals first, then the busiest accounts with the
       * source addresses their login sessions arrived from.
       */
      const procsRows = (isKnown, data, total) => {
        if (!isKnown) return [['进程总数', total]]
        const rows = [
          ['进程总数', total],
          ['运行中（含线程）', String(data.procsRunning)],
          ['登录会话', String(data.sessions)],
        ]
        for (const entry of data.procsByUser.slice(0, 8)) {
          const addresses = data.ipsByUser[entry.user]
          rows.push([
            entry.user,
            String(entry.count) + (addresses === undefined ? '' : '  ·  (' + addresses.join(', ') + ')'),
          ])
        }
        const rest = data.procsByUser.slice(8)
        if (rest.length > 0) {
          let sum = 0
          for (const entry of rest) sum += entry.count
          rows.push(['其余 ' + rest.length + ' 个用户', sum + ' 个进程'])
        }
        return rows
      }

      const segments = [
        {
          key: 'name', icon: 'server', value: nameText, color: 'var(--dsw-alias-label-primary, #e6e8eb)',
          rows: [
            ['主机名', known ? info.host || '—' : '—'],
            ['地址', known && info.ip !== '' ? info.ip : props.host || '—'],
            ['系统', known ? info.os || '—' : '—'],
            ['内核', known ? info.kernel || '—' : '—'],
            ['在线', known ? formatUptime(info.uptime) : '—'],
          ],
        },
        {
          key: 'cpu', icon: 'cpu', value: cpuText, color: 'var(--dsw-alias-label-primary, #e6e8eb)',
          rows: [
            ['使用率', cpuText],
            ['核心数', known ? String(info.cpus || '—') : '—'],
            ['负载 1m', known ? String(info.load1) : '—'],
            ['负载 5m', known ? String(info.load5) : '—'],
            ['负载 15m', known ? String(info.load15) : '—'],
          ],
        },
        {
          key: 'ram', icon: 'ram', value: ramText, color: 'var(--dsw-alias-label-primary, #e6e8eb)',
          rows: [
            ['内存', known ? formatBytes(info.memUsed) + ' / ' + formatBytes(info.memTotal) : '—'],
            ['占用', ramText],
            ['Swap', known ? formatBytes(info.swapUsed) + ' / ' + formatBytes(info.swapTotal) : '—'],
            ['根分区', known ? formatBytes(info.diskUsed) + ' / ' + formatBytes(info.diskTotal) + ' (' + diskPct + '%)' : '—'],
          ],
        },
        {
          key: 'up', icon: 'up', value: known ? formatRate(info.txRate) : '—', color: 'var(--dsw-alias-label-secondary, #8b929c)',
          rows: [
            ['上传速率', known ? formatRate(info.txRate) : '—'],
            ['本次开机累计发送', known ? formatBytes(info.netTx) : '—'],
            ['统计范围', '除 lo 外的所有网卡'],
          ],
        },
        {
          key: 'down', icon: 'down', value: known ? formatRate(info.rxRate) : '—', color: 'var(--dsw-alias-label-secondary, #8b929c)',
          rows: [
            ['下载速率', known ? formatRate(info.rxRate) : '—'],
            ['本次开机累计接收', known ? formatBytes(info.netRx) : '—'],
            ['统计范围', '除 lo 外的所有网卡'],
          ],
        },
        {
          key: 'user', icon: 'user', value: userText, color: 'var(--dsw-alias-label-secondary, #8b929c)',
          rows: [
            ['账号', userText],
            ['UID', known ? info.uid || '—' : '—'],
            ['主组', known ? info.gname || '—' : '—'],
            ['所属组', known ? info.groups || '—' : '—'],
          ],
        },
        {
          key: 'procs', icon: 'procs', value: procsText, color: 'var(--dsw-alias-label-secondary, #8b929c)',
          rows: procsRows(known, info, procsText),
        },
      ]

      const dotColor = failure !== ''
        ? 'var(--dsw-alias-state-error-primary, #e5534b)'
        : (known ? 'var(--dsw-alias-state-success-primary, #3ba55d)' : 'var(--dsw-alias-label-tertiary, #6b7280)')

      /** Show one segment's panel, anchored so it always fits the viewport. */
      const showPanel = (event, key) => {
        const rect = event.currentTarget.getBoundingClientRect()
        const width = 260
        const left = Math.max(8, Math.min(rect.left, window.innerWidth - width - 8))
        const roomAbove = rect.top - 12
        const roomBelow = window.innerHeight - rect.bottom - 12
        const placeAbove = roomAbove >= 180 || roomAbove >= roomBelow
        setAnchor({
          key,
          left,
          width,
          placeAbove,
          offset: placeAbove ? window.innerHeight - rect.top + 6 : rect.bottom + 6,
          maxHeight: Math.max(120, Math.floor(placeAbove ? roomAbove : roomBelow)),
        })
        setHover(key)
      }

      /** The one hover panel, positioned fixed so no ancestor can clip it. */
      const renderPanel = () => {
        if (hover === '' || anchor === undefined || anchor.key !== hover) return null
        const segment = segments.find((candidate) => candidate.key === anchor.key)
        if (segment === undefined) return null
        return h('div', {
          style: {
            position: 'fixed', zIndex: 120, left: anchor.left + 'px', width: anchor.width + 'px',
            ...(anchor.placeAbove === true ? { bottom: anchor.offset + 'px' } : { top: anchor.offset + 'px' }),
            maxHeight: anchor.maxHeight + 'px', overflowY: 'auto',
            padding: '8px 10px', borderRadius: '8px',
            background: 'var(--dsw-alias-bg-layer-2, #16181d)', border: '1px solid ' + colors.border,
            boxShadow: '0 10px 28px rgba(0, 0, 0, 0.38)',
            display: 'grid', gridTemplateColumns: 'auto minmax(0, 1fr)', gap: '3px 12px',
            fontSize: '11px', color: 'var(--dsw-alias-label-secondary, #8b929c)', pointerEvents: 'none',
          },
        }, segment.rows.map(([key, value], index) => [
          h('span', { key: 'k' + index, style: { color: 'var(--dsw-alias-label-tertiary, #6b7280)', whiteSpace: 'nowrap' } }, key),
          h('span', {
            key: 'v' + index,
            style: { color: 'var(--dsw-alias-label-primary, #e6e8eb)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
          }, value),
        ]))
      }

      return h('div', {
        style: {
          flex: '0 0 auto', display: 'flex', alignItems: 'stretch',
          borderTop: '1px solid ' + colors.border, fontSize: (props.fontSize || 12) + 'px',
          color: 'var(--dsw-alias-label-secondary, #8b929c)',
          whiteSpace: 'nowrap', minWidth: 0, flexWrap: 'wrap',
          // No overflow here: `overflow-x: auto` would compute overflow-y to
          // auto as well and clip the hover panels rendered above each segment.
        },
      },
        h('span', {
          style: { display: 'flex', alignItems: 'center', padding: '0 7px', flex: 'none' },
          title: failure === '' ? '采样正常' : failure,
        }, h('span', { style: { width: '6px', height: '6px', borderRadius: '50%', background: dotColor } })),
        segments.map((segment) => h('div', {
          key: segment.key,
          style: { display: 'flex', alignItems: 'center', gap: '6px', padding: '4px 10px', flex: 'none', cursor: 'default' },
          onMouseEnter: (event) => showPanel(event, segment.key),
          onMouseLeave: () => { setHover(''); setAnchor(undefined) },
        },
          h('span', { style: { color: 'var(--dsw-alias-label-tertiary, #6b7280)', flex: 'none' } }, STATUS_ICONS[segment.icon]('currentColor', props.iconSize || 14)),
          h('span', { style: { color: segment.color, fontFamily: 'var(--ds-font-family-code, monospace)', fontSize: (props.fontSize || 12) + 'px' } }, segment.value),
        )),
        renderPanel(),
        failure === '' ? null : h('span', {
          style: { display: 'flex', alignItems: 'center', padding: '0 9px', color: 'var(--dsw-alias-state-error-primary, #e5534b)', overflow: 'hidden', textOverflow: 'ellipsis' },
          title: failure,
        }, failure),
      )
    }

    /**
     * A remote browser in two panes: a directory tree on top and the contents
     * of the selected directory below, with a draggable divider. Both panes
     * share the download, upload and context-menu machinery.
     * @param props.alias - host alias to list.
     * @param props.user - login user, shown in permission messages.
     * @param props.width - the column's pixel width.
     * @param props.onInsertPath - receives a clicked file's remote path.
     * @param props.onRunText - receives a shell command to type.
     */
    function FileTree(props) {
      const alias = props.alias
      const settings = props.settings || DEFAULT_SETTINGS
      const [expanded, setExpanded] = React.useState({})
      const [listing, setListing] = React.useState({})
      const [treeLoading, setTreeLoading] = React.useState({})
      const [error, setError] = React.useState('')
      const [selection, setSelection] = React.useState([])
      const [currentDir, setCurrentDir] = React.useState('/')
      const [detailDir, setDetailDir] = React.useState('/')
      const [detailEntries, setDetailEntries] = React.useState(undefined)
      const [detailLoading, setDetailLoading] = React.useState(false)
      const [detailError, setDetailError] = React.useState('')
      const [detailSelection, setDetailSelection] = React.useState([])
      const [detailTick, setDetailTick] = React.useState(0)
      const [bottomHeight, setBottomHeight] = React.useState(200)
      const [transfer, setTransfer] = React.useState(undefined)
      const [menu, setMenu] = React.useState(undefined)
      const [dialog, setDialog] = React.useState(undefined)
      const fileInputRef = React.useRef(null)
      const uploadTargetRef = React.useRef('/')
      const anchorRef = React.useRef('')
      const detailAnchorRef = React.useRef('')
      const visibleRef = React.useRef([])
      const detailRowsRef = React.useRef([])
      const bodyRef = React.useRef(null)
      const sizedRef = React.useRef(false)

      const load = React.useCallback(async (path) => {
        setError('')
        setTreeLoading((current) => ({ ...current, [path]: true }))
        try {
          const entries = (await listRemote(alias, path)).slice()
          entries.sort((a, b) => {
            const ad = a.type === 'dir' ? 0 : 1
            const bd = b.type === 'dir' ? 0 : 1
            if (ad !== bd) return ad - bd
            return String(a.name).localeCompare(String(b.name))
          })
          setListing((current) => ({ ...current, [path]: entries }))
        } catch (failure) {
          setListing((current) => ({ ...current, [path]: [] }))
          const message = failure && failure.message ? failure.message : String(failure)
          if (isPermissionError(message)) {
            setExpanded((current) => ({ ...current, [path]: false }))
            showPermissionNotice(path, message)
          } else {
            setError(L.loadFail + ': ' + message)
          }
        } finally {
          setTreeLoading((current) => ({ ...current, [path]: false }))
        }
      }, [alias])

      /** Explain a permission failure in a dialog, naming the path and account. */
      function showPermissionNotice(target, detail) {
        const who = typeof props.user === 'string' && props.user !== '' ? props.user : ''
        const head = who === '' ? L.permBodyNoUser : L.permBody.replace('{user}', who)
        setDialog({
          kind: 'notice',
          title: L.permTitle + '\n\n' + head + '\n' + L.permHint + '\n\n' + target + '\n' + String(detail),
          resolve: () => {},
        })
      }

      // The lower pane follows the directory the user picked.
      React.useEffect(() => {
        if (alias === '' || detailDir === '') return undefined
        let alive = true
        setDetailLoading(true)
        setDetailError('')
        setDetailEntries(undefined)
        listRemote(alias, detailDir).then((entries) => {
          if (!alive) return
          const sorted = entries.slice().sort((a, b) => {
            const ad = a.type === 'dir' ? 0 : 1
            const bd = b.type === 'dir' ? 0 : 1
            if (ad !== bd) return ad - bd
            return String(a.name).localeCompare(String(b.name))
          })
          setDetailEntries(sorted)
        }).catch((failure) => {
          if (!alive) return
          const message = failure && failure.message ? failure.message : String(failure)
          setDetailEntries([])
          if (isPermissionError(message)) showPermissionNotice(detailDir, message)
          else setDetailError(L.loadFail + ': ' + message)
        }).finally(() => {
          if (!alive) return
          setDetailLoading(false)
        })
        return () => { alive = false }
      }, [alias, detailDir, detailTick])

      // A new host starts from a clean state.
      React.useEffect(() => {
        setExpanded({ '/': true })
        setListing({})
        setTreeLoading({})
        setSelection([])
        setCurrentDir('/')
        setDetailDir('/')
        setDetailEntries(undefined)
        setDetailSelection([])
        setTransfer(undefined)
        setMenu(undefined)
        setError('')
        setDetailError('')
        anchorRef.current = ''
        detailAnchorRef.current = ''
        if (alias !== '') load('/')
      }, [alias, load])

      // The panes start at 6:4 of the column, measured once it has a height.
      React.useEffect(() => {
        const element = bodyRef.current
        if (element === null || typeof ResizeObserver !== 'function') return undefined
        const observer = new ResizeObserver(() => {
          if (sizedRef.current === true) return
          const height = element.clientHeight
          if (height <= 0) return
          sizedRef.current = true
          setBottomHeight(Math.max(90, Math.min(Math.round(height * 0.4), Math.round(height * 0.7))))
          observer.disconnect()
        })
        observer.observe(element)
        return () => observer.disconnect()
      }, [])

      const toggle = (path) => {
        if (expanded[path] === true) {
          setExpanded((current) => ({ ...current, [path]: false }))
          return
        }
        setExpanded((current) => ({ ...current, [path]: true }))
        if (listing[path] === undefined) load(path)
      }

      /** Drop one directory's cached listing and read it again. */
      const reloadDir = (dir) => {
        setListing((current) => {
          const next = { ...current }
          delete next[dir]
          return next
        })
        load(dir)
        if (dir === detailDir) setDetailTick((value) => value + 1)
      }

      /** Upload every picked file into the directory the menu targeted. */
      const handleUpload = async (fileList) => {
        const dir = uploadTargetRef.current
        const files = []
        for (const file of Array.from(fileList || [])) files.push(file)
        if (files.length === 0) return
        for (const file of files) {
          const name = file.name
          setTransfer({ label: L.uploading + ' ' + name, percent: 0, phase: 'streaming' })
          try {
            await uploadFile(file, alias, joinPath(dir, name), (progress) => {
              setTransfer({ label: L.uploading + ' ' + name, percent: Math.round(progress.percent || 0), phase: 'streaming' })
            })
            reloadDir(dir)
            setTransfer({ label: L.uploadDone + ' ' + name, percent: 100, phase: 'done' })
          } catch (failure) {
            setTransfer({ label: L.uploadFail + ': ' + (failure && failure.message ? failure.message : String(failure)), percent: 0, phase: 'error' })
          }
        }
      }

      /** Ask the OS picker for files, then upload them into `dir`. */
      const pickUpload = (dir) => {
        uploadTargetRef.current = dir
        if (fileInputRef.current !== null) fileInputRef.current.click()
      }

      /** Show a failure or the cancellation note in the transfer line. */
      const report = (failure) => {
        if (failure instanceof TransferCancelled) {
          setTransfer({ label: L.downloadCancel, percent: 0, phase: 'idle' })
          return
        }
        const message = failure && failure.message ? failure.message : String(failure)
        if (message === 'WALK_LIMIT') {
          setTransfer({ label: L.walkLimit, percent: 0, phase: 'error' })
          return
        }
        if (isPermissionError(message)) {
          setTransfer(undefined)
          showPermissionNotice(currentDir, message)
          return
        }
        setTransfer({ label: message, percent: 0, phase: 'error' })
      }

      /** Ask for one line of text (or a confirmation) in an in-app modal. */
      const ask = (kind, title, initial, danger) => new Promise((resolve) => {
        setDialog({ kind, title, initial, danger, resolve })
      })

      /** Settle the open dialog and close it. */
      const resolveDialog = (value) => {
        const current = dialog
        setDialog(undefined)
        if (current !== undefined) current.resolve(value)
      }

      // ------------------------------------------------------- selection

      /** Toggle or extend one pane's selection, honouring modifiers. */
      const selectIn = (row, event, rowsNow, current, apply, anchor) => {
        if (event.ctrlKey || event.metaKey) {
          apply(current.indexOf(row.path) >= 0 ? current.filter((path) => path !== row.path) : current.concat([row.path]))
          anchor.current = row.path
          return
        }
        if (event.shiftKey && anchor.current !== '') {
          const from = rowsNow.findIndex((candidate) => candidate.path === anchor.current)
          const to = rowsNow.findIndex((candidate) => candidate.path === row.path)
          if (from >= 0 && to >= 0) {
            const [start, end] = from <= to ? [from, to] : [to, from]
            apply(rowsNow.slice(start, end + 1).map((candidate) => candidate.path))
            return
          }
        }
        apply([row.path])
        anchor.current = row.path
      }

      /** A click in the upper tree: select, and show a directory below. */
      const selectRow = (row, event) => {
        setCurrentDir(row.type === 'dir' ? row.path : parentPath(row.path))
        selectIn(row, event, visibleRef.current, selection, setSelection, anchorRef)
        if (row.type === 'dir' && !event.ctrlKey && !event.metaKey && !event.shiftKey) {
          setDetailDir(row.path)
          setDetailSelection([])
        }
      }

      /** A click in the lower pane: select only. */
      const selectDetailRow = (row, event) => {
        setCurrentDir(row.type === 'dir' ? row.path : parentPath(row.path))
        selectIn(row, event, detailRowsRef.current, detailSelection, setDetailSelection, detailAnchorRef)
      }

      /** A double click in the lower pane navigates or types the path. */
      const activateDetailRow = (row) => {
        if (row.type === 'dir') {
          setDetailDir(row.path)
          setCurrentDir(row.path)
          setSelection([row.path])
          anchorRef.current = row.path
          setExpanded((current) => ({ ...current, [row.path]: true }))
          if (listing[row.path] === undefined) load(row.path)
          return
        }
        props.onInsertPath(row.path)
      }

      /** Selected rows that still exist in the rendered tree. */
      const selectedRows = () => {
        const byPath = new Map(visibleRef.current.map((row) => [row.path, row]))
        return selection.map((path) => byPath.get(path)).filter((row) => row !== undefined)
      }

      /** Selected rows in the lower pane. */
      const selectedDetailRows = () => {
        const byPath = new Map(detailRowsRef.current.map((row) => [row.path, row]))
        return detailSelection.map((path) => byPath.get(path)).filter((row) => row !== undefined)
      }

      /** Drop a selected row that sits inside another selected directory. */
      const normalizedRows = (rows) => {
        const sorted = rows.slice().sort((a, b) => a.path.length - b.path.length)
        const kept = []
        for (const row of sorted) {
          if (kept.some((parent) => row.path === parent.path || row.path.indexOf(parent.path + '/') === 0)) continue
          kept.push(row)
        }
        return kept
      }

      // ------------------------------------------------------- download

      /** Download one entry: a file as-is, a directory as a tar.gz. */
      const handleDownload = async (entry) => {
        const name = entry.name
        if (entry.type === 'dir' && entry.path === '/') {
          setTransfer({ label: L.rootDenied, percent: 0, phase: 'error' })
          return
        }
        const progress = (update) => {
          setTransfer({ label: L.downloading + ' ' + name, percent: Math.round(update.percent || 0), phase: 'streaming' })
        }
        setTransfer({ label: L.downloading + ' ' + name, percent: 0, phase: 'streaming' })
        try {
          if (entry.type === 'dir') {
            setTransfer({ label: L.packing + ' ' + name, percent: 0, phase: 'preparing' })
            const packed = await downloadDirectory(alias, entry.path, progress)
            setTransfer({ label: L.downloadDone + ' → ' + packed.filename, percent: 100, phase: 'done' })
          } else {
            const result = await withAsciiPath(alias, entry.path, (served) => downloadFile(alias, served, progress, entry.name))
            setTransfer({ label: L.downloadDone + ' → ' + result.filename, percent: 100, phase: 'done' })
          }
        } catch (failure) {
          report(failure)
        }
      }

      /** Build one ZIP in the browser from every selected file. */
      const downloadZip = async (rows) => {
        const roots = normalizedRows(rows).map((row) => ({ path: row.path, rel: row.name, type: row.type, size: row.size }))
        const name = roots.length === 1 && roots[0].type === 'dir'
          ? roots[0].rel + '.zip'
          : 'ssh-files-' + new Date().toISOString().replace(/[:.]/g, '-') + '.zip'
        setTransfer({ label: L.preparing, percent: 0, phase: 'preparing' })
        try {
          const walked = await collectRemoteFiles(alias, roots, (tick) => {
            setTransfer({ label: L.preparing + ' · ' + tick.files + ' ' + L.filesCount, percent: 0, phase: 'preparing' })
          })
          if (walked.files.length === 0) {
            setTransfer({ label: L.emptySelection, percent: 0, phase: 'error' })
            return
          }
          if (walked.totalBytes > ARCHIVE_LIMIT_BYTES) {
            setTransfer({ label: L.tooLarge, percent: 0, phase: 'error' })
            return
          }
          const zip = new ZipWriter()
          let done = 0
          for (let index = 0; index < walked.files.length; index++) {
            const file = walked.files[index]
            const percent = walked.totalBytes > 0 ? Math.round((done / walked.totalBytes) * 100) : 0
            setTransfer({
              label: L.pulling + ' ' + baseName(file.remote) + ' (' + (index + 1) + '/' + walked.files.length + ')',
              percent,
              phase: 'streaming',
            })
            const bytes = await withAsciiPath(alias, file.remote, (served) => fetchRemoteFile(alias, served))
            zip.add(file.rel, bytes)
            done += bytes.length
          }
          saveBlob(zip.finish(), name)
          setTransfer({ label: L.downloadDone + ' → ' + name, percent: 100, phase: 'done' })
        } catch (failure) {
          report(failure)
        }
      }

      /** Write every selected entry into a folder the user picks. */
      const downloadTree = async (rows) => {
        if (typeof window.showDirectoryPicker !== 'function') {
          setTransfer({ label: L.noDirectoryPicker, percent: 0, phase: 'error' })
          return
        }
        let root
        try {
          root = await window.showDirectoryPicker({ mode: 'readwrite' })
        } catch (failure) {
          if (isCancelled(failure)) {
            setTransfer({ label: L.downloadCancel, percent: 0, phase: 'idle' })
            return
          }
          report(failure)
          return
        }
        const picked = normalizedRows(rows)
        const roots = picked.map((row) => ({ path: row.path, rel: row.name, type: row.type, size: row.size }))
        setTransfer({ label: L.preparing, percent: 0, phase: 'preparing' })
        try {
          const walked = await collectRemoteFiles(alias, roots, (tick) => {
            setTransfer({ label: L.preparing + ' · ' + tick.files + ' ' + L.filesCount, percent: 0, phase: 'preparing' })
          })
          let done = 0
          for (let index = 0; index < walked.files.length; index++) {
            const file = walked.files[index]
            const percent = walked.totalBytes > 0 ? Math.round((done / walked.totalBytes) * 100) : 0
            setTransfer({
              label: L.pulling + ' ' + baseName(file.remote) + ' (' + (index + 1) + '/' + walked.files.length + ')',
              percent,
              phase: 'streaming',
            })
            const segments = file.rel.split('/')
            let handle = root
            for (const segment of segments.slice(0, -1)) handle = await handle.getDirectoryHandle(segment, { create: true })
            const target = await handle.getFileHandle(segments[segments.length - 1], { create: true })
            const writable = await target.createWritable()
            await withAsciiPath(alias, file.remote, async (served) => {
              const url = API.download + '?alias=' + encodeURIComponent(alias) + '&remotePath=' + encodeURIComponent(served)
              const response = await fetch(url, { credentials: 'same-origin' })
              if (!response.ok || response.body === null) throw new Error('HTTP ' + response.status)
              const reader = response.body.getReader()
              for (;;) {
                const chunk = await reader.read()
                if (chunk.done) break
                await writable.write(chunk.value)
                done += chunk.value.length
              }
            })
            await writable.close()
          }
          setTransfer({ label: L.downloadDone + ' → ' + root.name, percent: 100, phase: 'done' })
        } catch (failure) {
          report(failure)
        }
      }

      // --------------------------------------------------------- actions

      /** Run one context-menu action against the resolved rows. */
      const runAction = async (action, rows) => {
        setMenu(undefined)
        const single = rows.length === 1 ? rows[0] : undefined
        try {
          if (action === 'download') { await handleDownload(single); return }
          if (action === 'downloadZip') { await downloadZip(rows); return }
          if (action === 'downloadTree') { await downloadTree(rows); return }
          if (action === 'downloadTar') { await handleDownload(rows[0]); return }
          if (action === 'copyPath') {
            const text = rows.map((row) => row.path).join('\n')
            try { await navigator.clipboard.writeText(text) } catch { /* clipboard may be blocked */ }
            setTransfer({ label: L.copied + ' ' + rows.length + ' ' + L.items, percent: 100, phase: 'done' })
            return
          }
          if (action === 'remove') {
            const label = rows.length === 1 ? rows[0].path : rows.length + ' ' + L.items
            const approved = await ask('confirm', L.deleteConfirm + '\n\n' + label, '', true)
            if (approved !== true) return
            for (const row of rows) {
              setTransfer({ label: L.working + ' ' + row.name, percent: 0, phase: 'preparing' })
              await execRemote(alias, 'rm -rf -- ' + shQuote(row.path))
            }
            const dirs = new Set(rows.map((row) => parentPath(row.path)))
            for (const dir of dirs) reloadDir(dir)
            setSelection([])
            setDetailSelection([])
            setTransfer({ label: L.done, percent: 100, phase: 'done' })
            return
          }
          if (action === 'copyTo') {
            const destination = await ask('input', L.copyToPrompt, joinPath(currentDir, single.name))
            if (destination === null || destination === '') return
            setTransfer({ label: L.working + ' ' + single.name, percent: 0, phase: 'preparing' })
            await execRemote(alias, 'cp -a -- ' + shQuote(single.path) + ' ' + shQuote(destination))
            reloadDir(parentPath(destination))
            setTransfer({ label: L.done, percent: 100, phase: 'done' })
            return
          }
          if (action === 'rename') {
            const next = await ask('input', L.renamePrompt, single.name)
            if (next === null || next === '' || next === single.name) return
            setTransfer({ label: L.working + ' ' + single.name, percent: 0, phase: 'preparing' })
            await execRemote(alias, 'mv -- ' + shQuote(single.path) + ' ' + shQuote(joinPath(parentPath(single.path), next)))
            reloadDir(parentPath(single.path))
            setTransfer({ label: L.done, percent: 100, phase: 'done' })
            return
          }
          if (action === 'mkdir' || action === 'touch') {
            const dir = single === undefined ? currentDir : (single.type === 'dir' ? single.path : parentPath(single.path))
            const label = action === 'mkdir' ? L.mkdirPrompt : L.touchPrompt
            const child = await ask('input', label, '')
            if (child === null || child === '') return
            setTransfer({ label: L.working + ' ' + child, percent: 0, phase: 'preparing' })
            const full = joinPath(dir, child)
            await execRemote(alias, action === 'mkdir' ? 'mkdir -p -- ' + shQuote(full) : 'touch -- ' + shQuote(full))
            reloadDir(dir)
            setTransfer({ label: L.done, percent: 100, phase: 'done' })
            return
          }
          if (action === 'uploadHere') {
            pickUpload(single !== undefined && single.type === 'dir' ? single.path : currentDir)
            return
          }
          if (action === 'openInTerminal') {
            props.onRunText('cd ' + shQuote(single.path))
            return
          }
          if (action === 'refreshHere') {
            reloadDir(single !== undefined && single.type === 'dir' ? single.path : currentDir)
            return
          }
        } catch (failure) {
          report(failure)
        }
      }

      /** Open the context menu for a row set (empty = the tree background). */
      const openMenuAt = (event, rows) => {
        event.preventDefault()
        event.stopPropagation()
        setMenu({ x: event.clientX, y: event.clientY, rows })
      }

      /** A right click in the upper tree. */
      const openMenu = (event, row) => {
        event.preventDefault()
        event.stopPropagation()
        let rows = []
        if (row !== undefined) {
          if (selection.indexOf(row.path) >= 0) {
            rows = normalizedRows(selectedRows())
          } else {
            setSelection([row.path])
            anchorRef.current = row.path
            rows = [row]
          }
          setCurrentDir(row.type === 'dir' ? row.path : parentPath(row.path))
        }
        setMenu({ x: event.clientX, y: event.clientY, rows })
      }

      /** A right click in the lower pane. */
      const openDetailMenu = (event, row) => {
        event.preventDefault()
        event.stopPropagation()
        let rows = []
        if (row !== undefined) {
          if (detailSelection.indexOf(row.path) >= 0) {
            rows = normalizedRows(selectedDetailRows())
          } else {
            setDetailSelection([row.path])
            detailAnchorRef.current = row.path
            rows = [row]
          }
          setCurrentDir(row.type === 'dir' ? row.path : parentPath(row.path))
        }
        setMenu({ x: event.clientX, y: event.clientY, rows })
      }

      // Any press outside the menu, or Escape, dismisses it.
      React.useEffect(() => {
        if (menu === undefined) return undefined
        const close = () => setMenu(undefined)
        const onKey = (event) => { if (event.key === 'Escape') setMenu(undefined) }
        window.addEventListener('mousedown', close)
        window.addEventListener('keydown', onKey)
        return () => {
          window.removeEventListener('mousedown', close)
          window.removeEventListener('keydown', onKey)
        }
      }, [menu])

      /** The menu's rows for the current target. */
      const menuItems = () => {
        if (menu === undefined) return []
        const rows = menu.rows
        if (rows.length === 0) {
          const background = { path: currentDir, name: baseName(currentDir), type: 'dir' }
          return [
            { label: L.newFile, run: () => runAction('touch', [background]) },
            { label: L.newFolder, run: () => runAction('mkdir', [background]) },
            { label: L.uploadHere, run: () => runAction('uploadHere', [background]) },
            { label: L.refreshHere, run: () => runAction('refreshHere', [background]) },
          ]
        }
        const single = rows.length === 1 ? rows[0] : undefined
        const items = []
        if (single !== undefined && single.type === 'file') {
          items.push({ label: L.download, run: () => runAction('download', rows) })
        }
        items.push({ label: L.downloadZip, run: () => runAction('downloadZip', rows) })
        items.push({ label: L.downloadTree, run: () => runAction('downloadTree', rows) })
        if (single !== undefined && single.type === 'dir') {
          items.push({ label: L.downloadTar, run: () => runAction('downloadTar', rows) })
          items.push({ label: L.openInTerminal, run: () => runAction('openInTerminal', rows) })
          items.push({ label: L.newFile, run: () => runAction('touch', rows) })
          items.push({ label: L.newFolder, run: () => runAction('mkdir', rows) })
          items.push({ label: L.uploadHere, run: () => runAction('uploadHere', rows) })
        }
        items.push({ label: L.copyPath, run: () => runAction('copyPath', rows) })
        if (single !== undefined) {
          items.push({ label: L.copyTo, run: () => runAction('copyTo', rows) })
          items.push({ label: L.rename, run: () => runAction('rename', rows) })
        }
        items.push({ label: L.remove, run: () => runAction('remove', rows) })
        if (single !== undefined && single.type === 'dir') {
          items.push({ label: L.refreshHere, run: () => runAction('refreshHere', rows) })
        }
        return items
      }

      /** The floating menu, clamped inside the viewport. */
      const renderMenu = () => {
        const items = menuItems()
        if (menu === undefined || items.length === 0) return null
        const width = 230
        const height = items.length * 26 + 10
        const left = Math.max(4, Math.min(menu.x, window.innerWidth - width - 8))
        const top = Math.max(4, Math.min(menu.y, window.innerHeight - height - 8))
        return h('div', {
          style: {
            position: 'fixed', left: left + 'px', top: top + 'px', zIndex: 80,
            width: width + 'px', padding: '4px', borderRadius: '8px',
            border: '1px solid ' + colors.border, background: colors.layer,
            boxShadow: '0 10px 28px rgba(0, 0, 0, 0.38)',
          },
          onMouseDown: (event) => event.stopPropagation(),
          onContextMenu: (event) => { event.preventDefault(); event.stopPropagation() },
        }, items.map((item, index) => h('div', {
          key: index + ':' + item.label,
          style: {
            padding: '5px 10px', fontSize: '12px', borderRadius: '6px',
            cursor: 'pointer', color: colors.label, whiteSpace: 'nowrap',
            overflow: 'hidden', textOverflow: 'ellipsis',
          },
          onMouseEnter: (event) => { event.currentTarget.style.background = colors.hover },
          onMouseLeave: (event) => { event.currentTarget.style.background = 'transparent' },
          onClick: () => item.run(),
        }, item.label)))
      }

      /** The divider between the panes. */
      const startDividerDrag = (event) => {
        event.preventDefault()
        const startY = event.clientY
        const startHeight = bottomHeight
        const total = bodyRef.current === null ? 600 : bodyRef.current.clientHeight
        const move = (moveEvent) => {
          const next = startHeight + (startY - moveEvent.clientY)
          setBottomHeight(Math.max(90, Math.min(Math.round(total * 0.7), next)))
        }
        const stop = () => {
          window.removeEventListener('mousemove', move)
          window.removeEventListener('mouseup', stop)
        }
        window.addEventListener('mousemove', move)
        window.addEventListener('mouseup', stop)
      }

      // ---------------------------------------------------------- render

      const treeRows = []
      const walkRender = (path, depth) => {
        const entries = listing[path]
        if (!entries) return
        for (const entry of entries) {
          const full = joinPath(path, entry.name)
          const isDir = entry.type === 'dir'
          treeRows.push({ path: full, name: String(entry.name), type: isDir ? 'dir' : 'file', depth, size: entry.size })
          if (isDir && expanded[full] === true) walkRender(full, depth + 1)
        }
      }
      walkRender('/', 0)
      visibleRef.current = treeRows

      const detailRows = (detailEntries === undefined ? [] : detailEntries).map((entry) => ({
        path: joinPath(detailDir, entry.name),
        name: String(entry.name),
        type: entry.type === 'dir' ? 'dir' : 'file',
        depth: 0,
        size: entry.size,
      }))
      detailRowsRef.current = detailRows

      const selectedSet = new Set(selection)
      const detailSelectedSet = new Set(detailSelection)

      const transferLine = transfer === undefined
        ? null
        : h('div', { style: { flex: '0 0 auto' } },
          h(ProgressBar, {
            percent: transfer.percent || 0,
            indeterminate: transfer.phase === 'preparing',
            error: transfer.phase === 'error',
          }),
          h('div', {
            style: {
              padding: '2px 10px 4px', fontSize: '10px',
              color: transfer.phase === 'error' ? 'var(--dsw-alias-state-error-primary, #e5534b)' : colors.tertiary,
              overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
            },
            title: transfer.label,
          }, transfer.label + (transfer.percent > 0 && transfer.percent < 100 ? ' ' + transfer.percent + '%' : '')),
        )

      /** The disclosure chevron; the host rotates the same glyph. */
      const chevron = (open, loading) => {
        if (loading === true) {
          return h('span', { style: { color: 'var(--dsw-alias-label-tertiary, #6b7280)' } }, spinner(12))
        }
        return h('svg', {
          width: 12, height: 12, viewBox: '0 0 12 12', 'aria-hidden': 'true',
          style: { display: 'block', transform: open ? 'rotate(90deg)' : 'none', transition: 'transform .12s ease' },
        }, h('path', {
          d: 'M4.5 2.5 L8 6 L4.5 9.5',
          fill: 'none', stroke: 'currentColor', strokeWidth: 1.4,
          strokeLinecap: 'round', strokeLinejoin: 'round',
        }))
      }

      const rowStyle = (depth, active) => ({
        display: 'flex', alignItems: 'center', gap: '6px',
        padding: '2px 8px 2px ' + (8 + depth * 12) + 'px',
        borderRadius: '4px', cursor: 'pointer',
        background: active ? colors.hover : 'transparent',
        fontSize: '12px',
      })

      return h('div', {
        style: {
          display: 'flex', flexDirection: 'column', height: '100%', minWidth: 0,
          width: props.width + 'px', flex: '0 0 auto',
          borderRight: '1px solid ' + colors.border,
        },
        ref: bodyRef,
      },
        h('div', { style: styles.treeHead },
          h('button', {
            style: { ...styles.button, padding: '0 5px', fontSize: '11px', display: 'inline-flex', alignItems: 'center' },
            title: L.settingsTitle,
            onClick: () => { if (typeof props.onOpenSettings === 'function') props.onOpenSettings() },
          }, gearIcon()),
          h('span', { style: { overflow: 'hidden', textOverflow: 'ellipsis', flex: '1 1 auto' }, title: detailDir }, L.files),
          selection.length + detailSelection.length > 0
            ? h('span', { style: { color: colors.secondary } }, (selection.length + detailSelection.length) + ' ' + L.selected)
            : null,
          h('button', {
            style: { ...styles.button, padding: '0 6px', fontSize: '11px' },
            title: L.upload + ' → ' + currentDir,
            disabled: alias === '',
            onClick: () => pickUpload(currentDir),
          }, '⇪'),
          h('button', {
            style: { ...styles.button, padding: '0 6px', fontSize: '11px' },
            title: L.refresh,
            disabled: alias === '',
            onClick: () => { if (alias !== '') { reloadDir(currentDir); setDetailTick((value) => value + 1) } },
          }, '⟳'),
          h('input', {
            ref: fileInputRef,
            type: 'file',
            multiple: true,
            style: { display: 'none' },
            onChange: (event) => {
              const files = event.target.files
              event.target.value = ''
              handleUpload(files)
            },
          }),
        ),
        transferLine,
        error === '' ? null : h('div', { style: { padding: '6px 8px', fontSize: '11px', color: 'var(--dsw-alias-state-error-primary, #e5534b)' } }, error),

        // upper pane: the tree
        h('div', {
          style: { flex: '1 1 auto', minHeight: 0, overflowY: 'auto', padding: '6px 6px 8px' },
          onContextMenu: (event) => openMenu(event, undefined),
        },
          alias === '' ? null : (treeRows.length === 0 && listing['/'] !== undefined
            ? [h('div', { key: 'empty', style: { ...styles.row, color: colors.tertiary, paddingLeft: '18px' } }, L.empty)]
            : treeRows.map((row) => {
              const isDir = row.type === 'dir'
              const isOpen = expanded[row.path] === true
              const loading = treeLoading[row.path] === true || (isOpen && listing[row.path] === undefined)
              return h('div', {
                key: row.path,
                style: rowStyle(row.depth, selectedSet.has(row.path)),
                title: row.path,
                onClick: (event) => selectRow(row, event),
                onDoubleClick: () => {
                  if (isDir) toggle(row.path)
                  else props.onInsertPath(row.path)
                },
                onContextMenu: (event) => openMenu(event, row),
              },
                h('span', {
                  style: { width: '14px', flex: '0 0 auto', display: 'inline-flex', justifyContent: 'center', color: 'var(--dsw-alias-label-tertiary, #6b7280)', cursor: isDir ? 'pointer' : 'default' },
                  title: isDir ? (isOpen ? L.collapse : L.expand) : undefined,
                  onClick: (event) => {
                    if (!isDir) return
                    event.stopPropagation()
                    toggle(row.path)
                  },
                }, isDir ? chevron(isOpen, loading) : null),
                fileIcon(row, settings.treeIcon),
                h('span', { style: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: settings.treeFont + 'px' } }, row.name + (isDir ? '/' : '')),
                isDir ? null : h('span', {
                  style: { marginLeft: 'auto', paddingLeft: '8px', flex: 'none', fontSize: Math.max(9, settings.treeFont - 2) + 'px', fontFamily: 'var(--ds-font-family-code, monospace)', color: colors.tertiary },
                }, formatSize(row.size)),
                isDir ? null : h('button', {
                  style: { ...styles.button, padding: '0 4px', fontSize: '10px', marginLeft: '4px', lineHeight: 1.2 },
                  title: L.download + ' ' + row.name,
                  onClick: (event) => {
                    event.stopPropagation()
                    setSelection([row.path])
                    anchorRef.current = row.path
                    handleDownload(row)
                  },
                }, '⇩'),
              )
            })),
        ),

        // divider
        h('div', {
          style: { flex: '0 0 auto', height: '6px', cursor: 'row-resize', borderTop: '1px solid ' + colors.border, background: 'transparent' },
          onMouseDown: startDividerDrag,
          title: L.resizePanes,
        }),

        // lower pane: the selected directory
        h('div', {
          style: { flex: '0 0 auto', height: bottomHeight + 'px', display: 'flex', flexDirection: 'column', minHeight: 0 },
          onContextMenu: (event) => openDetailMenu(event, undefined),
        },
          h('div', {
            style: { display: 'flex', alignItems: 'center', gap: '6px', padding: '3px 10px', fontSize: '11px', color: colors.secondary, flex: '0 0 auto' },
          },
            detailLoading ? h('span', { style: { color: colors.tertiary } }, spinner(11)) : null,
            h('span', { style: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontFamily: 'var(--ds-font-family-code, monospace)' }, title: detailDir }, detailDir),
            h('span', { style: { marginLeft: 'auto', flex: 'none' } }, detailRows.length + ' ' + L.items),
            h('button', {
              style: { ...styles.button, padding: '0 5px', fontSize: '10px' },
              title: L.refresh,
              onClick: () => setDetailTick((value) => value + 1),
            }, '⟳'),
          ),
          detailError === '' ? null : h('div', { style: { padding: '0 10px 4px', fontSize: '10px', color: 'var(--dsw-alias-state-error-primary, #e5534b)' } }, detailError),
          h('div', { style: { flex: '1 1 auto', minHeight: 0, overflowY: 'auto', padding: '0 6px 6px' } },
            detailRows.map((row) => {
              const isDir = row.type === 'dir'
              return h('div', {
                key: row.path,
                style: rowStyle(0, detailSelectedSet.has(row.path)),
                title: row.path,
                onClick: (event) => selectDetailRow(row, event),
                onDoubleClick: () => activateDetailRow(row),
                onContextMenu: (event) => openDetailMenu(event, row),
              },
                h('span', { style: { width: '14px', flex: '0 0 auto' } }, null),
                fileIcon(row, settings.treeIcon),
                h('span', { style: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: settings.treeFont + 'px' } }, row.name + (isDir ? '/' : '')),
                isDir ? null : h('span', {
                  style: { marginLeft: 'auto', paddingLeft: '8px', flex: 'none', fontSize: Math.max(9, settings.treeFont - 2) + 'px', fontFamily: 'var(--ds-font-family-code, monospace)', color: colors.tertiary },
                }, formatSize(row.size)),
                isDir ? null : h('button', {
                  style: { ...styles.button, padding: '0 4px', fontSize: '10px', marginLeft: '4px', lineHeight: 1.2 },
                  title: L.download + ' ' + row.name,
                  onClick: (event) => {
                    event.stopPropagation()
                    setDetailSelection([row.path])
                    detailAnchorRef.current = row.path
                    handleDownload(row)
                  },
                }, '⇩'),
              )
            }),
            detailRows.length === 0 && detailLoading === false
              ? h('div', { style: { padding: '4px 8px', fontSize: '11px', color: colors.tertiary } }, L.empty)
              : null,
          ),
        ),
        renderMenu(),
        dialog === undefined ? null : h(Dialog, { ...dialog, onResolve: resolveDialog }),
      )
    }

    // ------------------------------------------------------------- pane

    /**
     * One tab: a remote file tree beside a PTY on the same host.
     * @param props.alias - resolved host alias for this tab (may be empty).
     * @param props.openPaneTab - opens another tab for a host.
     */
    function SshPane(props) {
      const [hosts, setHosts] = React.useState([])
      const [status, setStatus] = React.useState('idle')
      const [note, setNote] = React.useState('')
      const [epoch, setEpoch] = React.useState(0)
      const [treeWidth, setTreeWidth] = React.useState(230)
      const [alias, setAlias] = React.useState(typeof props.alias === 'string' ? props.alias : '')
      const [authAsk, setAuthAsk] = React.useState(undefined)
      const [settings, setSettings] = React.useState(loadSettings)
      const [settingsDraft, setSettingsDraft] = React.useState(undefined)
      const [settingsSnapshot, setSettingsSnapshot] = React.useState(undefined)
      // The terminal effect reads the latest sizes without restarting the PTY.
      const settingsRef = React.useRef(settings)
      settingsRef.current = settings
      const mountRef = React.useRef(null)
      const terminalRef = React.useRef(null)
      const fitRef = React.useRef(undefined)

      // Fetch the host inventory once; dsh-ssh owns it and this tab only reads.
      React.useEffect(() => {
        let alive = true
        fetch(API.hosts, { credentials: 'same-origin' })
          .then((response) => response.json())
          .then((payload) => {
            if (!alive) return
            const list = payload && Array.isArray(payload.hosts) ? payload.hosts : []
            setHosts(list)
            if (list.length === 0) {
              setNote(L.noHosts)
              return
            }
            setAlias((current) => {
              if (current !== '') return current
              const fallback = takePending()
              return typeof fallback === 'string' ? fallback : list[0].alias
            })
          })
          .catch((failure) => {
            if (!alive) return
            setNote(L.hostsFail + ': ' + (failure && failure.message ? failure.message : String(failure)))
          })
        return () => { alive = false }
      }, [])

      // One live terminal per (alias, epoch).
      React.useEffect(() => {
        if (alias === '') return undefined
        let disposed = false
        let observer
        let terminal
        let dataSub
        let resizeSub
        let socket
        setStatus('connecting')
        setNote('')

        const boot = async () => {
          const assets = await loadAssets()
          if (disposed) return
          const mount = mountRef.current
          if (mount === null) return

          terminal = new assets.Terminal({
            cursorBlink: true,
            fontSize: settingsRef.current.termFont || 12,
            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, "Courier New", monospace',
            theme: terminalTheme(),
            scrollback: 5000,
          })
          const fit = assets.FitAddon ? new assets.FitAddon() : undefined
          if (fit) terminal.loadAddon(fit)
          fitRef.current = fit
          terminal.open(mount)
          if (fit) { try { fit.fit() } catch { /* hidden pane: fit later */ } }
          if (disposed) { try { terminal.dispose() } catch { /* already gone */ } ; return }
          terminalRef.current = terminal

          socket = new WebSocket(terminalUrl(alias, terminal.cols, terminal.rows))

          const send = (frame) => {
            if (socket && socket.readyState === WebSocket.OPEN) socket.send(JSON.stringify(frame))
          }

          socket.onmessage = (event) => {
            if (disposed) return
            let frame
            try { frame = JSON.parse(event.data) } catch { return }
            if (frame === null || typeof frame !== 'object') return
            if (frame.type === 'ready') {
              setStatus('ready')
              setNote(String(frame.alias || alias))
            } else if (frame.type === 'output') {
              terminal.write(String(frame.data || ''))
            } else if (frame.type === 'exit') {
              setStatus('closed')
              setNote(frame.error ? String(frame.error) : 'exit ' + String(frame.code))
            } else if (frame.type === 'auth_prompt') {
              const prompts = Array.isArray(frame.prompts) ? frame.prompts : []
              const titles = prompts.map((prompt) => (prompt && prompt.prompt ? String(prompt.prompt) : 'code'))
              if (titles.length === 0) {
                send({ type: 'auth_response', responses: [] })
                return
              }
              setAuthAsk({ remaining: titles, answers: [], send })
            }
          }
          socket.onerror = () => {
            if (disposed) return
            setStatus('error')
            setNote(L.socketFail)
          }
          socket.onclose = () => {
            if (disposed) return
            setStatus((current) => (current === 'ready' ? 'closed' : current))
          }

          dataSub = terminal.onData((data) => send({ type: 'input', data }))
          resizeSub = terminal.onResize(({ cols, rows }) => send({ type: 'resize', cols, rows }))

          if (typeof ResizeObserver === 'function') {
            observer = new ResizeObserver(() => {
              if (disposed || !fit) return
              const element = mountRef.current
              if (element === null || element.clientWidth === 0 || element.clientHeight === 0) return
              try { fit.fit() } catch { /* transient layout */ }
            })
            observer.observe(mount)
          }
        }

        boot().catch((failure) => {
          if (disposed) return
          setStatus('error')
          setNote(failure && failure.message ? failure.message : String(failure))
        })

        return () => {
          disposed = true
          try { if (observer) observer.disconnect() } catch { /* ignore */ }
          try { if (dataSub) dataSub.dispose() } catch { /* ignore */ }
          try { if (resizeSub) resizeSub.dispose() } catch { /* ignore */ }
          if (socket) {
            // 'close' ends the remote shell; the host drops the PTY with it.
            try {
              if (socket.readyState === WebSocket.OPEN) socket.send(JSON.stringify({ type: 'close' }))
            } catch { /* ignore */ }
            try { socket.close() } catch { /* ignore */ }
          }
          try { if (terminal) terminal.dispose() } catch { /* ignore */ }
          terminalRef.current = null
        }
      }, [alias, epoch])

      // Keep the terminal's font size in step with the settings dialog.
      React.useEffect(() => {
        const terminal = terminalRef.current
        if (terminal === null || terminal === undefined) return
        try {
          if (terminal.options !== undefined) terminal.options.fontSize = settings.termFont
          if (fitRef.current !== undefined) fitRef.current.fit()
        } catch {
          // The terminal was disposed between the change and this effect.
        }
      }, [settings.termFont, alias, epoch])

      // Type a remote path into the live shell, where the cursor already is.
      const insertPath = React.useCallback((path) => {
        const terminal = terminalRef.current
        if (terminal !== null) terminal.paste(path)
      }, [])

      // Type a whole command and press Enter.
      const runText = React.useCallback((text) => {
        const terminal = terminalRef.current
        if (terminal === null) return
        try {
          terminal.input(text)
          terminal.input('\r')
        } catch { /* the shell may already be gone */ }
      }, [])

      /** Answer one keyboard-interactive prompt at a time, then reply. */
      const resolveAuth = (value) => {
        const current = authAsk
        setAuthAsk(undefined)
        if (current === undefined) return
        const answers = value === null ? current.answers : current.answers.concat([value])
        const remaining = value === null ? [] : current.remaining.slice(1)
        if (remaining.length === 0) {
          current.send({ type: 'auth_response', responses: answers })
          return
        }
        setAuthAsk({ ...current, answers, remaining })
      }

      const startDrag = (event) => {
        event.preventDefault()
        const startX = event.clientX
        const startWidth = treeWidth
        const move = (moveEvent) => {
          setTreeWidth(Math.max(140, Math.min(460, startWidth + moveEvent.clientX - startX)))
        }
        const stop = () => {
          window.removeEventListener('mousemove', move)
          window.removeEventListener('mouseup', stop)
        }
        window.addEventListener('mousemove', move)
        window.addEventListener('mouseup', stop)
      }

      const hostOptions = hosts.map((host) => h('option', { key: host.alias, value: host.alias }, host.alias))

      // The dialog previews live: the snapshot restores the old values on cancel.
      const openSettings = () => {
        setSettingsSnapshot({ ...settings })
        setSettingsDraft({ ...settings })
      }
      const closeSettings = () => {
        if (settingsSnapshot !== undefined) setSettings(settingsSnapshot)
        setSettingsSnapshot(undefined)
        setSettingsDraft(undefined)
      }

      const hostEntry = hosts.find((host) => host.alias === alias) || {}
      const hostUser = typeof hostEntry.user === 'string' ? hostEntry.user : ''
      const hostAddr = typeof hostEntry.host === 'string' && hostEntry.host !== '' ? hostEntry.host : alias

      return h('div', { style: styles.root },
        h('div', { style: styles.bar },
          h('span', { style: { color: colors.secondary } }, L.host),
          h('select', {
            style: styles.select,
            value: alias,
            disabled: hosts.length === 0,
            title: alias,
            onChange: (event) => {
              const next = event.target.value
              if (next === alias) return
              // Another host is a different tab, never a rebind of this one.
              props.openPaneTab(next)
            },
          }, hostOptions.length === 0 ? [h('option', { key: 'none', value: '' }, '—')] : hostOptions),
          h('button', {
            style: styles.button,
            title: L.newTab,
            onClick: () => props.openPaneTab(alias),
            disabled: alias === '',
          }, '+'),
          h('button', {
            style: styles.button,
            onClick: () => setEpoch((value) => value + 1),
            disabled: alias === '',
          }, L.reconnect),
          note === '' ? null : h('span', { style: styles.note, title: note }, note),
          h('span', { style: { ...styles.status, color: statusColor(status) } }, statusText(status)),
        ),
        h('div', { style: styles.body },
          h(FileTree, {
            alias,
            user: hostUser,
            width: treeWidth,
            settings,
            onOpenSettings: openSettings,
            onInsertPath: insertPath,
            onRunText: runText,
          }),
          h('div', { style: styles.divider, onMouseDown: startDrag }),
          h('div', { style: styles.termWrap },
            h('div', { ref: mountRef, style: styles.term }),
            settings.statusBar === false ? null : h(HostStatus, {
              alias,
              user: hostUser,
              host: hostAddr,
              iconSize: settings.statusIcon,
              fontSize: settings.statusFont,
            }),
          ),
        ),
        authAsk === undefined ? null : h(Dialog, {
          kind: 'input',
          title: authAsk.remaining[0],
          initial: '',
          onResolve: resolveAuth,
        }),
        settingsDraft === undefined ? null : h(SettingsDialog, {
          draft: settingsDraft,
          onChange: (next) => {
            setSettingsDraft(next)
            setSettings(next)
          },
          onCancel: closeSettings,
          onSave: (next) => {
            setSettings(next)
            saveSettings(next)
            setSettingsSnapshot(undefined)
            setSettingsDraft(undefined)
          },
        }),
      )
    }

    // ------------------------------------------------------ registration

    return {
      inject: ['slots'],
      /**
       * Declare the tab type, its body and its chip against the right sidebar's
       * public seats, all inside one effect so unload removes every piece.
       * @param ctx - client plugin context.
       */
      apply(ctx) {
        ctx.inject(['slots', 'sidebarRight', 'sidebarRightTabs'], (scoped) => {
          const tabs = scoped.get('sidebarRightTabs')
          const right = scoped.get('sidebarRight')
          if (tabs === undefined || typeof tabs.register !== 'function') return

          /** Open one more tab bound to a host. */
          const openPaneTab = (alias) => {
            if (right === undefined || typeof right.openTab !== 'function') return
            rememberPending(alias)
            try {
              right.openTab(TAB_KIND, { params: { alias, instance: String(Date.now()) } })
            } catch {
              // Older shells take the kind alone; the FIFO then supplies the alias.
              right.openTab(TAB_KIND)
            }
          }

          /** Read this tab's params, falling back to the newest pending alias. */
          const aliasOf = (props) => {
            const tab = props && props.tab
            const navigation = tab && tab.navigation
            const params = (navigation && navigation.params) || (tab && tab.params) || (props && props.params) || {}
            const alias = params && typeof params.alias === 'string' ? params.alias : ''
            if (alias !== '') return alias
            return takePending() || ''
          }

          /** The body: resolve the alias once per mount, then render the pane. */
          function PaneBody(props) {
            const [alias] = React.useState(() => aliasOf(props))
            return h(SshPane, { alias, openPaneTab })
          }

          /** The chip: show the host when the tab info carries it. */
          function PaneTitle(props) {
            const tab = props && props.tab
            const navigation = tab && tab.navigation
            const params = (navigation && navigation.params) || (tab && tab.params) || (props && props.params) || {}
            const alias = params && typeof params.alias === 'string' && params.alias !== '' ? params.alias : L.title
            return h('span', { style: { overflow: 'hidden', textOverflow: 'ellipsis' } }, alias)
          }

          scoped.effect(() => {
            const disposers = []
            disposers.push(tabs.register({
              id: TAB_ID,
              kind: TAB_KIND,
              priority: 'extension',
              keepMounted: true,
              multiple: true,
              title: () => L.title,
              guide: [{ id: 'ssh-pane', order: 60, title: () => L.guide }],
            }))
            disposers.push(scoped.slots.inject('sidebar.right.pane.tab', () => scoped.slots.register({
              name: 'sidebar.right.pane.tab',
              key: TAB_ID,
              inject: () => ({}),
            }, PaneBody)))
            disposers.push(scoped.slots.inject('sidebar.right.pane.tab.title', () => scoped.slots.register({
              name: 'sidebar.right.pane.tab.title',
              key: TAB_ID,
              inject: () => ({}),
            }, PaneTitle)))
            return () => {
              for (const dispose of disposers.splice(0).reverse()) {
                try { dispose() } catch { /* one bad disposer must not block the rest */ }
              }
            }
          })
        })
      },
    }
  },
})
