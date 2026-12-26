# 团队简要说明书

面向 tofu、qiuli 和 Q。目标很简单：**用同一个仓库、同一个任务源、同一套自动检查，三个人每天都能顺利同步，不靠记忆一堆口头约定。**

## 第一次加入：只做一次

1. 把你的 GitHub 用户名发给 Q。仓库是公开的，任何人都能克隆阅读；接受 Q 发出的 collaborator 邀请后才有写权限。
2. 安装 [Git for Windows](https://git-scm.com/download/win)（含 Git LFS）和 [Obsidian](https://obsidian.md/)。
3. 在 PowerShell 里执行：

   ```powershell
   git lfs install
   git clone https://github.com/Qdogegg/commonplace.git
   cd commonplace
   git lfs pull
   ```

   如果你的 GitHub 用 SSH，也克隆 `git@github.com:Qdogegg/commonplace.git` 即可。`git lfs pull` 后，`literature/` 下的 PDF 和 `tools/tex/tectonic.exe` 才是真正的二进制文件，而不是几百字节的文本指针。

4. 打开 Obsidian → “打开文件夹作为仓库” → 选择 clone 下来的文件夹。若提示是否信任仓库，选择信任并启用社区插件。
5. 第一次打开时，四个社区插件需要安装一次。仓库不提交插件二进制；让 Q 发送当前 `.obsidian/plugins/` 的压缩包，解压到仓库根目录即可（只含固定版本的 `main.js`、`styles.css` 等文件，不会改动你的笔记）。也可以按 [插件版本记录](../_meta/plugins.md) 手动安装。
   - **不要把 TaskNotes 升到 5.x**；仓库固定 4.13.1。
   - 插件启用列表和初始配置已经随仓库提供；`carrot-home`、`tasknotes`、`carrot-gantt`、`obsidian-git` 都要启用。

6. 想在本机运行仓库检查，可执行 `pip install PyYAML`，再运行 `python tools/validate_vault.py`。即使不装 Python，推送 PR 时 GitHub Actions 也会自动运行它。

使用本地 AI agent 的同学继续看 [协作者本地 Agent 安装手册](agent-setup.md)。

## 我该把东西写在哪里

| 内容 | 位置 |
| --- | --- |
| 你的个人草稿、原始想法、读书记录 | 自己的 `people/<成员>/`，例如 `people/tofu/` |
| 已经整理过的观点、假设 | `ideas/` |
| 论文卡片 | `literature/<citekey>/<citekey>.md` |
| 项目计划、判断、决策和共享实验入口 | `projects/thesis/` |
| 任务、排期 | Obsidian 的 Carrot Home / Carrot Gantt（数据在 `tasks/`） |
| 会议决定与行动项 | `meetings/` |

**个人文件夹是写入分区，不是私密保险箱。** 仓库是 public，个人文件夹里也不要写 API key、密码、未脱敏数据或不能公开的材料。个人草稿可自由；进入共享文件夹的内容需要证据和来源。

## 日常流程

1. 开始前先同步：`git pull --ff-only`（或在 Obsidian Git 里 Pull）。
2. 做小改动可以新建一个短分支：

   ```powershell
   git switch -c tofu/短主题
   ```

   分支名用 `tofu/…`、`qiuli/…`、`q/…` 或 `ai/…` 都可以，系统不靠分支名做权限。
3. 修改文件。个人笔记只写自己的目录；共享文档一篇一次只让一个主笔大改，避免冲突。
4. 提交并推送：

   ```powershell
   git add .
   git commit -m "lit: 补充某篇论文的证据页码"
   git push -u origin HEAD
   ```

5. 在 GitHub 打开 Pull Request。系统会自动：
   - 根据修改目录请求 CODEOWNERS 审阅；
   - 运行 `Validate vault` 工作流，检查 frontmatter、相对链接、论文 citekey 与 `references.bib`；
   - 要求至少一位队友批准且不允许强推 `main`。

   审阅通过后再合并。Q 是管理员，必要时可处理仓库设置或恢复分支，但日常共享改动同样走 PR。

6. 不熟悉 Git 分支时，最小做法是：**先 pull，再请 Q 一起看 diff，或把自己分支的链接交给队友审阅**。不要直接把未检查的改动推到 `main`。

## 任务和排期

- 任务只维护在 Carrot Home 的 TaskNotes 看板里；排期看 Carrot Gantt。不要再另建 Trello、GitHub Issues 等重复清单。
- 负责人、截止日期、优先级必须由人决定。用 Carrot Home 的“＋”创建任务时，把「账号归属」选为「指定账号」，然后在「账号」中勾选 **tofu / qiuli / Q** 中的一位。也可以用 TaskNotes 完整新建窗口的「负责人」字段输入 `tofu` / `qiuli` / `Q`；两者读写同一个 `content_accounts` 字段。看板卡片会显示负责人和成员标签，并支持按「账号」筛选。一个任务只设一位主负责人。
- 每周一用 15 分钟确认本周重点并排期；周五用 20 分钟更新状态、处理阻塞。会议决定用模板记录，行动项写进看板。

## 工具自动做什么，人还要决定什么

自动完成：GitHub 自动请求审阅者、分支保护、YAML/链接/参考文献校验、Git 版本历史、Obsidian 看板和甘特图显示。

仍由人决定：研究问题、谁负责、优先级和截止日期、证据是否充分、结论是否成立。这些是研究判断，不应交给脚本猜。

## 遇到问题

- **PDF 只有几百字节**：没拉 LFS。执行 `git lfs install` 后 `git lfs pull`。
- **没有看板/甘特图**：四个固定版本插件还没装好；见上面第 5 步。
- **PR 出现红色叉**：看 Actions 的 `Validate vault` 输出，修复后重新提交。
- **编辑冲突**：先 `git pull --rebase`；共享文档同时在改时，保留对方改动并约定一个主笔，不要强推。
- **权限、成员、仓库设置**：找 Q（[@Qdogegg](https://github.com/Qdogegg)）。
