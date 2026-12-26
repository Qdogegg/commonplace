# Obsidian 笔记卡（DSH 插件）

作者：Q · 版本：0.2.0

在 DeepSeek Harness（DSH）的聊天里，把 Obsidian 笔记路径显示成可预览、可一键打开的卡片。适合团队在本地 agent 对话中快速预览论文卡片、项目主页和会议记录。

插件原始目录已经在仓库的 `tools/dsh/obsidian-note/`，无需另找下载地址。

## 安装到自己的 DSH

1. 先拉取本仓库，确认这个目录存在：`tools/dsh/obsidian-note/`（含 `package.json`、`index.js`、`client.js`）。
2. 打开 **DSH 桌面端 → 插件（Plugins）**，选择添加/安装本地插件（不同版本按钮文字可能略有不同，常写作 **Add plugin** 或 **从本地目录添加**）。
3. 选择本仓库的 **`tools/dsh/obsidian-note`** 文件夹（不是里面的某一个文件），确认安装并在插件列表启用 **Obsidian 笔记卡 / Obsidian note cards**。
4. 开一个新的会话。插件对同一 DSH profile 下的所有 workspace、所有会话生效。

桌面端会把插件安装到 DSH 自己的 profile；不要手工把整个 DSH profile 或凭据目录复制进 Git 仓库。若你的 DSH 版本安装方式不同，以它的插件页面提示为准。

这是**本仓库的团队插件**，不是 Obsidian 社区插件，也不是 npm 上的公开包 `@local/obsidian-note` 的同名下载；请从本仓库这个目录安装。

## 怎么让 agent 用笔记卡

在 DSH 里让本地 agent 修改一个 Obsidian Markdown 笔记后，它可以用 `obsidian` 代码块给出相对当前会话工作目录的路径，例如：

````markdown
```obsidian
people/tofu/README.md
```
````

当会话工作目录位于本仓库或其他 Obsidian vault 内时，插件会在系统提示词中自动提醒 agent 使用这种卡片。也可以直接告诉它：

> 最后用 obsidian 代码块给出你刚改的那篇笔记的相对路径，我要在 DSH 里点开预览。

卡片会显示标题、目录、标签/修改时间和摘要。悬停/聚焦可看预览浮窗；点击卡片或「在 Obsidian 打开」会让桌面端 Obsidian 打开对应笔记。它只读取笔记、显示路径，不会改笔记，也不会创建文件。

## 使用边界

- 仅支持当前工作区或 Obsidian vault 内的 **Markdown（`.md`）** 笔记；越界、不存在、非 Markdown 的路径会被拒绝。
- Excalidraw、图片、PDF 和 Canvas 不显示成笔记卡。
- 预览是纯文本；公式和图片不会在浮窗里渲染。
- 需要本机装有 Obsidian，并且该 vault 已注册或带 `.obsidian` 目录，点击才能打开。
- 详细实现与限制见同目录的 [docs/DETAIL.md](docs/DETAIL.md)。

## 给维护者

- 源码文件：`index.js`（DSH host 端）、`client.js`（聊天界面卡片）、`cordis.patch.yml`（插件注册）、`locale/`、`icon.svg`、`docs/`。
- 这是 0.2.0 的完整快照；修改后建议把版本号增一并在本目录更新说明，然后在自己的 DSH 中重新加载/重装验证。
