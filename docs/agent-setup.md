# 协作者本地 Agent 安装手册（DSH）

适用范围：在 Windows 10/11 x64 上克隆本仓库并使用 **DeepSeek Harness（DSH）桌面端** 做本地 AI 助手。整个过程不需要共享 Q 的账号、API key 或 profile；每个人使用自己的 GitHub 与模型凭据。

## 1. 先准备仓库和 Obsidian

按 [团队简要说明书](team-guide.md) 完成：

- 安装 Git for Windows（含 Git LFS），`git lfs install`；
- clone `https://github.com/Qdogegg/commonplace.git` 并 `git lfs pull`；
- 安装 Obsidian、四个固定版本插件和随仓库的团队界面助手，确认能打开任务看板/团队时间线（日/周/月）。

在 PowerShell 中先用下面命令确认基本环境：

```powershell
git --version
git lfs version
python --version
obsidian version
```

`obsidian` 命令目前是可选的：如果还不方便配置，可以直接往下做；DSH 仍能直接读写仓库文件。

## 2. 安装并配置 Obsidian CLI（可选）

如果希望 agent 使用 `obsidian-cli` 等官方 skill：

1. 从 [Obsidian 官网](https://obsidian.md/)安装较新的桌面版，打开本仓库。
2. 在 Obsidian 设置里打开**命令行界面（CLI）**，点击“注册”把 `obsidian` 命令注册到 PATH。
3. 关闭并重开 PowerShell，然后用实际仓库名验证：

   ```powershell
   obsidian version
   obsidian vaults verbose
   ```

   克隆目录如果叫 `commonplace`，后面调用时一般用 `vault="commonplace"`；如果本地重命名成了 `毕业设计`，用新的目录名。旧版本可能出现 “installer is out of date” 提示，更新安装器即可。

## 3. 安装 DSH 桌面端

1. 从官方下载页 [deepseek.com/download](https://www.deepseek.com/download/) 下载 **DeepSeek Harness Windows 桌面端**并安装。桌面安装包自带运行环境，不需要单独安装 Node.js。
2. 启动 DSH，在模型设置里配置自己的 DeepSeek API key 或其他模型提供商。**API key 只保存在 DSH 自己的配置/凭据存储里，不要写进这个公开仓库，也不要粘贴到笔记里。**
3. 在 DSH 中添加/选择工作区：本地 clone 的仓库根目录（含 `README.md`、`AGENTS.md`、`.agents/skills/` 的那一层）。
4. 新开一个会话，先发一条只读检查：

   > 请先阅读 README.md、AGENTS.md、docs/team-guide.md 和 _meta/conventions.md，然后概括：这个仓库的目录职责、写作硬规则、哪些文件不能由 AI 修改、提交前要做哪些验证。先不要修改任何文件。

   DSH 在仓库工作区里会自动参考 `AGENTS.md`；开头显式让 agent 阅读，可以防止遗漏。确认它没有把论文摘要、页码或实验数据编造成事实。

## 4. 让 agent 使用官方 Obsidian skills

仓库的 `.agents/skills/` 已包含一套官方 `obsidianmd/obsidian-skills`（v1.2.4，本项目级副本）：`obsidian-markdown`、`obsidian-bases`、`json-canvas`、`obsidian-cli`、`obsidian-headless`、`defuddle`、`knap`。DSH 以仓库根目录为工作区时会自动发现项目级 skills。

如果你的客户端没有发现：

```powershell
New-Item -ItemType Directory -Force "$HOME\.dsh\skills" | Out-Null
Copy-Item -Recurse -Force ".agents\skills\*" "$HOME\.dsh\skills\"
```

然后重开一个会话。某些 skill 需要额外工具时（例如 Obsidian CLI 或 Defuddle CLI），再按该 skill 的说明安装。

## 5. 安装团队自带的 DSH 笔记卡插件

Q 还写了一个团队自用的 **Obsidian 笔记卡** DSH 插件（v0.2.0），源码已随仓库放在 [tools/dsh/obsidian-note/](../tools/dsh/obsidian-note/README.md)。它让 DSH 聊天里的 `obsidian` 路径代码块渲染成笔记卡：显示摘要、悬停预览，点击即可在 Obsidian 打开当前 vault 的笔记。

安装：

1. 先 `git pull`，确认 `tools/dsh/obsidian-note/` 中有 `package.json`。
2. 打开 **DSH 桌面端 → 插件（Plugins）**，选择添加/安装本地插件（界面可能写作 **Add plugin** 或“从本地目录添加”）。
3. 选择整个 **`tools/dsh/obsidian-note`** 文件夹并确认安装；启用 **Obsidian 笔记卡 / Obsidian note cards**。
4. 开一个新会话验证：让 agent 修改/读取一篇 Markdown 笔记，并在回复里用：

   ````markdown
   ```obsidian
   shared/README.md
   ```
   ````

   会话工作目录在仓库内时，插件会自动在系统提示词里提醒 agent 使用这种卡片。路径必须相对当前工作区，且在 Obsidian vault 内、指向 `.md` 笔记。

## 6. 第一次让 agent 修改文件前

先建一个独立分支，避免 AI 直接改 `main`：

```powershell
git switch -c ai/短主题
```

安全约定：

- agent 的规则来源是 `AGENTS.md`：不编造文献/页码/实验，不覆盖既有结论，不改 PDF、原始数据和插件二进制，不提交密钥。
- 个人笔记只写自己的 `people/<成员>/`；其他人的个人目录不要自动重写，只读或提建议。
- DSH 输出先当草稿；人工看 `git diff` 和原始证据后再接受。未核验不要改成 verified/已确认。
- 任务由 Carrot Home/TaskNotes 管理；不要让 agent 用正则重写 `tasks/` 里的状态字段。任务的负责人存在 `content_accounts`（`tofu`、`qiuli`、`Q`），Carrot Home 和 TaskNotes 现在统一显示为「负责人」；不要用普通笔记的 `owner` 字段覆盖它。
- 研究结论、实验分析写进仓库；聊天记录不是事实源。

让 agent 做完改动后，运行自动校验：

```powershell
python -m pip install PyYAML
python tools/validate_vault.py
```

预期输出 `0 error(s)`。然后自己看 diff，提交并推送分支；在 GitHub 开 PR，等队友审阅后再合并。日常 `main` 上的个人记录由 Obsidian Git 自动同步（每 10 分钟 pull、每 15 分钟 commit-and-sync）；AI 的较大改动仍按本手册放在独立分支，不要直接向 `main` 强推。

## 7. 安装验收清单

- [ ] `git lfs pull` 后 `literature/*/paper.pdf` 能打开；
- [ ] Obsidian 能看到 Carrot Home、任务看板、团队时间线（按负责人分组的横向色条），并能切换日 / 周 / 月；日视图有 00:00–24:00 小时轴；
- [ ] `obsidian version` 可用（可选；不可用不影响直接读写文件）；
- [ ] DSH 能选择本仓库为工作区，且只读检查回答引用了 `AGENTS.md` 规则；
- [ ] 会话中能看到或加载 `.agents/skills`；没有时已复制到 `%USERPROFILE%\.dsh\skills\`；
- [ ] DSH 插件页已启用「Obsidian 笔记卡」，聊天里能显示并打开 `shared/README.md` 的笔记卡；
- [ ] Obsidian Git 已启用：每 10 分钟自动拉取、每 15 分钟自动 commit-and-sync；启动时拉取；
- [ ] `python tools/validate_vault.py` 输出 `0 error(s)`；
- [ ] 会让 AI 先 `git switch -c ai/<topic>`、看 diff 再提 PR；不会把 API key 写进仓库。

## 8. 常见问题

| 现象 | 处理 |
| --- | --- |
| PDF 打不开或只有几百字节 | `git lfs install`，然后 `git lfs pull` |
| 插件/看板/团队时间线缺失 | 安装固定版本的四个第三方插件，并确认社区插件 `team-hub-helper` 已启用；不要升级 TaskNotes 到 5.x |
| `obsidian` 命令找不到 | 在 Obsidian 设置里启用 CLI 并注册，重开终端；或先跳过 CLI，让 DSH 直接读写文件 |
| DSH 没发现 skills | 重开工作区；或执行上面第 4 步复制到用户级 skills 目录 |
| DSH 没有显示 Obsidian 笔记卡 | 在插件页确认本地插件 `tools/dsh/obsidian-note` 已安装并启用，开新会话；路径必须是当前 vault 内相对路径的 `.md` 文件 |
| `validate_vault.py` 报 `No module named yaml` | `python -m pip install PyYAML` |
| Agent 想直接改其他成员目录或 `main` | 停止，改在自己的分支；只读别人目录。让它在自己的 `ai/<topic>` 分支上提 PR |
| 模型/工具要求把 API key 填进仓库 | 不要。只在 DSH 自己的设置或环境变量的本地配置里填写；仓库已 `.gitignore` 忽略常见密钥文件，但不能代替谨慎 |

DSH 仍在快速迭代；如果界面文字和本手册不同，以当前官方版本为准。安装或权限有疑问先找 Q；不要把整个 DSH profile 或凭据目录压缩进仓库。
