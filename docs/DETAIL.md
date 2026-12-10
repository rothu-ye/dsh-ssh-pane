# SSH 右侧终端

把 dsh-ssh 的主机终端和远程文件树开到**右侧栏**里，中央区域继续留给会话。

dsh-ssh 自己只注册了两个座位：左侧导航的一行，和中央区域的一整页。点它会把会话顶掉。这个插件补上第三个座位——右侧栏的一个标签页，于是「左边看对话、右边操作服务器」可以同时成立。

## 布局

一个标签 = 一台主机：

```
┌──────────────────────────────────────────┐
│ 主机 [10.0.1.23 ▾]  +  重连      已连接   │  ← 工具栏
├───────────────┬──────────────────────────┤
│ ▾ /           │                          │
│   ▸ etc/      │  [yeyy@HR30 ~]$           │  ← 终端
│   ▸ home/     │                          │
│   ▸ var/      │                          │
├───────────────┴──────────────────────────┤
│ 双击文件把路径插入终端                      │
└──────────────────────────────────────────┘
```

左侧宽度可拖拽（140–460 px）。

## 多标签多主机

- 顶部下拉框换主机 → **新开一个绑定该主机的标签**，当前标签不变
- 顶部 `+` → 为同一台主机再开一个标签（独立 PTY）
- 标签标题显示该标签绑定的主机名
- 标签之间互不影响：各自一条 SSH 连接、一个 PTY、一份目录树缓存
- 切换标签不会断开终端（`keepMounted`），只有关闭标签才结束远端 shell

## 文件树

上下两栏，默认按 **6:4** 分配（用 ResizeObserver 在首次拿到高度时算 40%），分隔条可上下拖动，夹在 90px 与容器 70% 之间。

- **上栏**：目录树。单击目录 → 下栏显示其内容；双击目录或点箭头 → 在树内展开；单击文件只选中
- **下栏**：当前目录的内容。双击目录进入（上栏同步展开并选中），双击文件把绝对路径插入终端光标处
- 名称前有按扩展名分类的图标：folder / code / text / image / archive / media / pdf / exec / file，14px 内联 SVG，不请求外部资源
- 两栏各自维护选区，均支持 Ctrl/⌘ 切换、Shift 连选；标题栏显示两栏已选总数
- 目录加载时箭头位置显示旋转图标（`dsh-ssh-pane-spin`），下栏路径旁也有
- 展开过的目录缓存结果；`⟳` 重读当前目录并刷新下栏
- 选中项若互相包含（选中目录又选中其子文件），下载前归一化，避免重复传输

## 主机状态栏

终端**下方**一条分项状态带，每段一个图标 + 一个值，悬停该段才展开它的详情浮层。5 秒采样一次，`document.hidden` 时暂停。

| 段 | 值 | 悬停详情 |
|---|---|---|
| 服务器 | 主机名 | 主机名、地址、系统、内核、在线时长 |
| CPU | 使用率 | 使用率、核心数、load 1/5/15 |
| RAM | 内存占用 | 内存已用/总量、百分比、Swap、根分区 |
| ↑ | 上传速率 | 速率、累计发送、统计范围 |
| ↓ | 下载速率 | 速率、累计接收、统计范围 |
| 用户 | 登录账号 | 账号、UID、主组、所属组 |
| 进程 | 进程总数 | 总数、运行中（含线程）、登录会话数，按用户排名的进程数（前 8 名，附 `who` 给出的来源 IP），以及其余用户的汇总 |

- 采样命令一次 `exec` 输出 `key=value` 行：`hostname`、`/etc/os-release`、`uname -r`、`nproc`、`/proc/loadavg`（负载与 running/total）、`/proc/uptime`、`free -b`、`df -P /`、`hostname -I`、`/proc/stat`、`/proc/net/dev`（排除 lo 的收发字节）、`id -u/-gn/-Gn`
- CPU% = 两次 `/proc/stat` 的 busy/total 差值比；首帧无前值 → `—`
- 网络速率 = 两次 `/proc/net/dev` 收发字节差 ÷ 实际间隔秒数；计数器回绕或重启导致的负差按 0 处理
- 断线/采样失败时左侧圆点变红并在右侧显示原因
## 显示设置

文件树标题栏最左侧的齿轮打开设置弹窗：

| 设置项 | 默认 | 范围 | 消费方 |
|---|---|---|---|
| `treeIcon` 文件树图标 | 14 | 10–24 | `fileIcon(entry, size)` |
| `treeFont` 文件树字体 | 12 | 10–18 | 行名与体积（体积取 `treeFont - 2`，最小 9） |
| `termFont` 终端字体 | 12 | 10–24 | xterm `options.fontSize`，随后 `fit()`，不重建 PTY |
| `statusIcon` 状态栏图标 | 14 | 10–24 | `STATUS_ICONS[icon](color, size)` |
| `statusFont` 状态栏字体 | 12 | 10–18 | 状态栏容器 `font-size` |
| `statusBar` 是否显示 | 开 | — | 关闭后不渲染 `HostStatus`，终端占满高度 |

- 设置存在 `localStorage['dsh-ssh-pane:settings']`，读取时逐字段校验，损坏或缺失回落默认值
- 「恢复默认」把草稿重置为 `DEFAULT_SETTINGS`；「保存」才写入并持久化，「取消」丢弃草稿
- 弹窗是应用内自绘（Electron 没有 `window.prompt`/`confirm`），遮罩点击与取消等价

## 权限不足的提示

`ls` 返回 `{"error":"Permission denied"}`、`rm`/`mv`/`tar` 的 stderr 含 `Permission denied`、或下载被拒时，插件不把它塞进角落里的一行红字，而是弹出一个说明框：

```
权限不足

当前登录账号 yeyy 没有权限访问这个路径。
可以改用有权限的账号，或在右侧终端里用 sudo 操作。

/root
Permission denied
```

- 判定规则：消息匹配 `permission denied|EACCES|access denied|operation not permitted`
- 打开失败的目录会自动收起，避免树里留一个空节点
- 其它错误仍然走内联提示（不打断操作）

## 上传与下载

- **⇪** 打开文件选择器（可多选），逐个上传到**当前目录**。当前目录 = 最后点击的文件夹；点的是文件则取其父目录；没点过就是 `/`。
- **⇩** 出现在每个文件行右侧，把单个文件下载到运行浏览器的本机。
- 多选或目录有三种下载方式：

| 方式 | 实现 | 结构 | 上限 |
|---|---|---|---|
| 下载为 ZIP | 递归 `ls` → 逐个 `/download` → 浏览器端 ZipWriter（store，无压缩） | 保真 | 300 MB / 20000 条目 |
| 下载到文件夹 | `showDirectoryPicker()` → 逐文件流式写入真实目录 | 保真，无需解压 | 无（流式） |
| 远端打包 tar.gz | 服务器 `tar czf` 到 `/tmp` → 下载 → `rm -f` | 压缩包，解压后保真 | 受远端磁盘限制 |

- 进度条在文件树顶部：`正在统计`（不确定滚动）→ 逐文件 `正在拉取 name (3/17)` + 真实百分比。
- 协议：`POST /api/dsh-ssh/upload?alias=&remotePath=`（原始字节 + NDJSON 进度流）；`GET /api/dsh-ssh/download?alias=&remotePath=`（二进制流 + `Content-Disposition`）。
- **两段式限制**：dsh-ssh 先把整份文件 SFTP 拉到宿主临时文件，再流给浏览器。单文件在拉取阶段没有字节进度（停在 0%），多文件按已完成字节算整体进度。
- **非 ASCII 文件名**：`Content-Disposition` 只接受 Latin-1，非 ASCII 名会让 Node 抛错并返回 400。插件检测到这类名字时先远端 `cp -a` 成 `/tmp/.dsh-pane-<rand>`，下载后 `rm -f`。

## 右键菜单

文件、文件夹、树的空白处都可右键，菜单内容随目标变化，且作用于整个选区：

| 目标 | 菜单项 |
|---|---|
| 文件 | 下载 · 下载为 ZIP · 下载到文件夹… · 复制路径 · 复制到… · 重命名 · 删除 |
| 文件夹 | 下载为 ZIP · 下载到文件夹… · 远端打包 tar.gz · 在终端中打开 · 新建文件 · 新建文件夹 · 上传到此处 · 复制路径 · 复制到… · 重命名 · 删除 · 刷新此目录 |
| 空白处 | 新建文件 · 新建文件夹 · 上传到此处 · 刷新此目录 |
| 多选 | 下载为 ZIP · 下载到文件夹… · 复制路径 · 删除 |

- dsh-ssh 没有 mkdir/rm/mv 接口，写操作通过它的 `exec`：`mkdir -p --`、`touch --`、`cp -a --`、`mv --`、`rm -rf --`、`tar czf`。所有路径经单引号转义（`'` → `'\''`）。
- 批量删除逐个执行 `rm -rf`，一次确认。
- 取消保存对话框会 `cancel()` 响应流并中止传输，不回退到 Blob 二次下载。
- 重命名只在单选时出现；删除前 `confirm`，文案包含完整路径（多选时为"N 项"）。

## 主机与凭据

主机列表、连接池、密码/密钥全部来自 dsh-ssh。本插件不保存任何凭据，也不新增任何配置项；宿主半只为 `assets/` 下三个 xterm 文件注册了静态路由。

## 已知限制

- 一个标签绑定一台主机，标签内不能切换主机（换主机等于开新标签）。
- 关闭标签会发送 `close` 帧结束远端 shell；只想暂时不看请切标签。
- 文件树支持目录列举与单文件上传/下载，不支持目录下载、断点续传、文件内容预览。
- 标签参数依赖 `openTab(kind, { params })` 向下传递；不支持时退化为最近一次打开请求的 FIFO 绑定（5 秒有效）。
- 页面由 Electron 以 `dsh-app://` 交付时，WebSocket 地址改由 `__DSH_TRANSPORT__.streamBaseUrl` 推导；普通 http 页面直接用自身 origin。

## 实现说明

- 浏览器半通过 `sidebarRightTabs.register({ id, kind, multiple: true, keepMounted: true, guide })` 声明标签类型，用 `slots.register({ name: 'sidebar.right.pane.tab', key })` 画内容、`sidebar.right.pane.tab.title` 画标签名——和 DSH 自带的文件、浏览器、终端页走同一套公开座位。
- 终端协议复用 dsh-ssh 的 `/api/dsh-ssh/terminal` WebSocket（`ready` / `output` / `exit` / `auth_prompt`）。
- 目录列举复用 `/api/dsh-ssh/ls?alias=&path=`，返回 `{ entries: [{ name, type, size, mtimeMs }] }`。
- 宿主半以精确路径提供 `assets/` 下的 xterm UMD 构建、fit 插件和样式表（复制自 `@xterm/*`，MIT）。
- 终端配色取自 `--dsw-alias-*` 主题变量。
