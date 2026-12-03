# dsh-ssh-pane

**把 SSH 终端和远程文件树开到 DSH 右侧栏，一会话一标签，主区域继续留给对话。**

[DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness)（DSH）的插件：在右侧栏增加 SSH 终端标签页，复用 [`@linxin666/dsh-ssh`](https://www.npmjs.com/package/@linxin666/dsh-ssh) 的主机配置与连接池。每个标签绑定一台主机，左侧是那台主机的目录树（可上传、可下载），右侧是终端。

## 为什么需要它

`dsh-ssh` 只注册了两个界面座位：左侧导航的一行，和**中央区域的一整页**。点它会把正在看的会话顶掉，来回切换要两次点击。

这个插件补上第三个座位——右侧栏的标签页。于是「左边看对话、右边操作服务器」可以同时成立，而且终端进程在切换标签后仍然存活。

| | dsh-ssh 面板 | dsh-ssh-pane |
|---|---|---|
| 位置 | 中央区域整页 | 右侧栏标签页 |
| 会话 | 被顶掉 | 保留在中央 |
| 多主机 | 多标签 | **每台主机一个标签**，可并排 |
| 文件 | SFTP 传输（上传/下载/进度条） | 目录树 + 上传/下载（单文件，带进度） |
| 主机管理 / 密钥 / 隧道 | 有 | 无（去左侧 SSH 面板） |

## 安装

需要先装好 `dsh-ssh` 并至少配置一台主机，否则标签页打开后主机下拉框是空的。

从 npm 安装：

```sh
dsh plugin add dsh-ssh-pane
```

或从源码安装（本地链接）：

```sh
git clone https://github.com/rothu-ye/dsh-ssh-pane.git
dsh plugin --profile desktop add link:$(pwd)/dsh-ssh-pane
```

也可以直接在本机的插件市场里搜索 `dsh-ssh-pane`。社区目录的收录 PR（[awesome-dsh-plugin#20710](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/20710)）合并后即可在市场里搜到。

安装后**刷新页面**（Ctrl+R）：客户端 bundle 是新增的，只有 `pnpm run dev:web` 在跑时才会免刷新热更新。

## 用法

1. 展开右侧栏（会话标题栏右上角的展开按钮，或对应快捷键）
2. 在起始页或标签栏的 `+` 里选择 **SSH 终端**
3. 顶部下拉框选择主机，终端与该主机的目录树同时连上
4. **换主机 = 开新标签**：在下拉框里选另一台，会新开一个绑定它的标签，当前标签不受影响
5. 顶部 `+` 为同一台主机再开一个标签（各自独立 PTY）
6. **重连** 结束并重建当前标签的会话

### 文件树

- 从文件系统根目录 `/` 开始，**点目录展开、再点收起**；展开过的目录会缓存，收起不丢
- 文件显示体积；`⟳` 刷新当前目录
- **双击文件**把它的绝对路径直接敲进终端当前光标位置（省去手打长路径）
- 左侧宽度可拖拽调整（140–460 px）
- 切换主机时文件树重置

### 右键菜单

在任意文件、文件夹，或树的空白处右键：

| 目标 | 菜单项 |
|---|---|
| 文件 | 下载 · 复制路径 · 复制到… · 重命名 · 删除 |
| 文件夹 | 下载（打包 tar.gz） · 在终端中打开 · 新建文件 · 新建文件夹 · 上传到此处 · 复制路径 · 复制到… · 重命名 · 删除 · 刷新此目录 |
| 空白处（当前目录） | 新建文件 · 新建文件夹 · 上传到此处 · 刷新此目录 |

- 写操作（新建/复制/重命名/删除/打包）走 dsh-ssh 的 `exec`，以该主机登录用户的身份执行 shell 命令；路径参数全部做了单引号转义
- 删除有二次确认，不可撤销
- 「复制到…」和「重命名」用输入框要目标绝对路径/新名称
- 「在终端中打开」把 `cd '<路径>'` 连同回车直接送进该标签的终端

### 上传与下载

| 操作 | 行为 |
|---|---|
| **⇪ 上传** | 打开文件选择器（可多选），逐个上传到**当前目录**。当前目录 = 你最后点击的那个文件夹；点的是文件则取其父目录；没点过则是 `/`。上传完成后自动刷新该目录 |
| **⇩ 下载** | 每个文件行右侧的下载按钮，保存到本机。优先用 File System Access API 直接流式写盘，不可用时回退为 Blob 下载 |

- 传输进度显示在文件树顶部（`上传中 name 42%` / `已上传 name` / `失败原因`）
- 上传走 `POST /api/dsh-ssh/upload`（原始字节 + NDJSON 进度流），下载走 `GET /api/dsh-ssh/download`（二进制流 + `Content-Disposition` 文件名）
- 下载的落点是**运行浏览器的这台机器**，不是 DSH 宿主

> 目录下载会先在远端 `tar czf` 打包到 `/tmp`，下载完自动删除临时包；这是 dsh-ssh 只提供单文件下载接口的变通。断点续传不支持。
>
> 取消保存对话框会**中止传输**，不会回退成第二次下载。

## 实现

- **宿主半**（`index.js`）：只用精确路径路由提供 `assets/` 下的三个 xterm 资源，不注册工具、不改配置、不写文件。
- **浏览器半**（`client.js`）：
  - 标签类型走右侧栏公开座位——`ctx.sidebarRightTabs.register({ multiple: true, ... })` 声明类型，`slots.register({ name: 'sidebar.right.pane.tab', key })` 画内容，`sidebar.right.pane.tab.title` 画标签上的主机名。与 DSH 自带的文件、浏览器、终端页同一套机制，没有修改 DSH 内核。
  - 终端复用 dsh-ssh 的 `/api/dsh-ssh/terminal` WebSocket（`ready` / `output` / `exit` / `auth_prompt` 帧）。
  - 文件树复用 `/api/dsh-ssh/ls`（懒加载，逐目录请求）；上传走 `/api/dsh-ssh/upload`（原始字节 + NDJSON 进度），下载走 `/api/dsh-ssh/download`（二进制流）。
  - 配色取自页面主题变量 `--dsw-alias-*`，随明暗主题切换。

本插件**不保存任何凭据**。密码、密钥、主机配置全部留在 dsh-ssh 自己的存储里。

### 关于标签参数

`multiple: true` 的每个标签有独立内容地址。本插件在打开时通过 `openTab(kind, { params: { alias, instance } })` 传入主机名；若当前 DSH 版本不向下传递 `params`，则退化为"最近一次打开请求"的 FIFO 绑定（5 秒内有效），仍能保证一标签一主机。

## 已知限制

- 一个标签对应一台主机与一个 PTY。同一主机可以开多个标签，但同一标签内不能切换主机（换主机即开新标签）。
- 关闭标签会发送 `close` 帧并结束远端 shell。只想暂时不看，请切到别的标签而不是关掉。
- 文件树只做目录列举与单文件上传/下载，没有目录下载、断点续传、文件内容预览。
- 依赖 dsh-ssh 的终端与 SFTP 列举协议，dsh-ssh 大版本变动时可能需要同步更新。
- 页面由 Electron 以 `dsh-app://` 提供时，WebSocket 地址改由 `__DSH_TRANSPORT__.streamBaseUrl` 推导；普通 HTTP 页面直接用自身 origin。

## 第三方资源

`assets/` 下的三个文件复制自 MIT 协议的 **xterm.js** 项目，随包分发以避开浏览器端的模块解析限制：

| 文件 | 来源 |
|---|---|
| `assets/xterm.js` | `@xterm/xterm` 6.0.0（UMD 构建） |
| `assets/addon-fit.js` | `@xterm/addon-fit` 0.11.0 |
| `assets/xterm.css` | `@xterm/xterm` 6.0.0 |

许可证见 [`assets/XTERM-LICENSE.txt`](assets/XTERM-LICENSE.txt)。

## 版本

| 版本 | 变化 |
|---|---|
| 0.4.1 | 声明 DSH 兼容范围（`peerDependencies`）、新增一条命令的发布脚本 |
| 0.4.0 | 文件/文件夹右键菜单（下载、复制路径、复制到、重命名、删除、新建、上传到此处、在终端中打开）；修复取消下载后又弹一次的问题 |
| 0.3.0 | 文件树支持上传（多选、进度）与单文件下载 |
| 0.2.0 | 每个标签绑定一台主机（`multiple`）、左侧远程文件树、双击插入路径、标签显示主机名 |
| 0.1.0 | 单个 SSH 终端标签页 |

## 发版

工作区必须干净（脚本会检查），然后一条命令：

```sh
NPM_TOKEN=<可绕过 2FA 的令牌> node scripts/release.mjs patch    # 或 minor / major / 0.5.0
```

脚本依次做：bump 版本 → 语法检查 `client.js` / `index.js` → 打包并校验 tarball 必含文件 → 发布 → 轮询 registry 确认新版本可见。看不到新版本时会提示去 npmjs.com 批准 staged release。

`--dry` 只跑检查和打包，不发布、不改版本号。

发布完成后提交并打标签：

```sh
git add -A && git commit -m "chore: release 0.4.2"
git tag v0.4.2 && git push && git push --tags
```

DSH 升级后请回归：开标签、文件树、上传下载、右键菜单。客户端注册依赖 `sidebarRightTabs` 与 `slots` 两个服务名，改名会让注册静默失效。

## 许可

MIT
