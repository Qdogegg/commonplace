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

6. 想在本机运行仓库检查，可执行 `pip install PyYAML`，再运行 `python tools/validate_vault.py`。即使不装 Python，push 或 PR 时 GitHub Actions 也会自动运行它。

使用本地 AI agent 的同学继续看 [协作者本地 Agent 安装手册](agent-setup.md)。

## 我该把东西写在哪里

| 内容 | 位置 |
| --- | --- |
| 你的个人草稿、原始想法、读书记录 | 自己的 `people/<成员>/`，例如 `people/tofu/` |
| 已经整理过的观点、假设 | `ideas/` |
| 论文卡片 | `literature/<citekey>/<中文题名>.md`（目录仍是 citekey） |
| 项目计划、判断、决策和共享实验入口 | `projects/thesis/` |
| 任务、排期、分工 | Carrot Home 的任务看板 / 团队时间线（日/周/月；数据在 `tasks/`） |
| 会议决定与行动项 | `meetings/` |

**个人文件夹是写入分区，不是私密保险箱。** 仓库是 public，个人文件夹里也不要写 API key、密码、未脱敏数据或不能公开的材料。个人草稿可自由；进入共享文件夹的内容需要证据和来源。

## 日常流程

1. 日常保持 Obsidian 打开在仓库的 `main` 分支。**Obsidian Git 已配置自动同步**：启动时拉取，每 10 分钟自动 pull，每 15 分钟自动 commit-and-sync 并把当前分支推送到 GitHub；不需要每次手写 git 命令。
2. 开始工作时，如果你习惯手动，也可以先执行 `git pull --ff-only`；Obsidian Git 的 Pull 也可以。修改前留意右下角/状态栏当前分支是 `main`。
3. 修改文件。个人笔记只写自己的 `people/<成员>/`；共享文档同一时间尽量只让一个主笔大改，避免冲突。
4. 需要立刻备份时，手动提交并推送：

   ```powershell
   git add .
   git commit -m "lit: 补充某篇论文的证据页码"
   git push
   ```

5. 重要的共享修改（例如多人要审阅的实验结论、论文段落、协作规则）仍建议手动开一个短分支并到 GitHub 开 PR：

   ```powershell
   git switch -c tofu/短主题
   # 修改、提交、推送后，在 GitHub 开 PR
   ```

   分支名用 `tofu/…`、`qiuli/…`、`q/…` 或 `ai/…` 都可以。审查完成后切回 `main` 再继续自动同步；否则你的自动备份会推到那个分支。

**自动同步的取舍：**自动 push 无法同时强制“每个提交先过 PR 审批”。因此 `main` 现在允许协作者直接推送，只禁止强推和删除；`Validate vault` 仍会在每次 push 后自动运行，失败时看 Actions 的红色叉并尽快修。共享文档仍请遵守一人主笔和相互审阅；不确定时先开 PR 或请 Q 看 diff。

**看状态：**窗口右下角状态栏的紫色标签显示当前分支（如「分支 main」）。旁边的同步状态标签会显示「已同步 HH:mm · 0 项变更」「N 项变更 · 待同步」，同步中显示「拉取中/提交中/推送中」，网络失败进入离线模式时变红提示「同步失败（离线）」，暂停时显示「已暂停」；悬停可看上次同步时间和自动同步间隔。它由团队自写的 `team-hub-helper` 插件和 `team-sync-badge` CSS 片段共同提供，两者都已随仓库启用。主页顶部还有「手动拉取」「提交并推送」「自动同步 · 已开启/已暂停」三个按钮，需要立即同步或临时暂停自动同步时直接点它们。

## 任务和排期

- 任务只维护在 Carrot Home 的 TaskNotes 看板里；排期和分工看主页的 **团队时间线**。顶部可以切换「日 / 周 / 月」：按 tofu / qiuli / Q 分组，每个任务一行，右边的横向色条从计划开始日画到截止日（无截止日只占当天）。日视图是 **00:00–24:00 小时轴**，按任务的开始/结束时间定位；周 / 月是日期轴，时间显示在任务名下方。不要再另建 Trello、GitHub Issues 等重复清单。
- 负责人、截止日期、优先级必须由人决定。推荐在日常入口新建：点主页顶部的 **「快速建任务」**，或任务看板的「＋」/「在当前范围新建」。极简弹窗里只必填两件事：**标题**和**负责人**（点 **tofu / qiuli / Q** 中的一位，之后记住上次选择）。也可以用 TaskNotes 完整新建窗口的「负责人」字段；所有入口读写同一个 `content_accounts` 字段。看板卡片会显示负责人和成员标签，并支持按「负责人」筛选。一个任务只设一位主负责人。
- 新任务默认已经填好：计划开始今天 **09:00**、项目「毕业设计」、状态待办、优先级普通、标签 `task`，正文自动带「完成标准 / 产出与证据 / 阻塞与下一步」模板。开始时间可直接改；需要结束时间、截止日期或优先级时，在极简弹窗的「更多选项」里改。没有填开始时间的任务会出现在日视图的「时间未定 / 全天」区。
- 「团队时间线」的色条从计划开始日延伸到截止日，越出当前视图的一端有 `›`，悬停色条可看完整起止时间；日视图按开始时间放在小时轴上（没填结束时间时按预计时长或默认 60 分钟显示），周 / 月按日期显示。今天所在列/当前小时高亮，点任务名或色条打开笔记；箭头按当前粒度切换日/周/月，「回到今天」归位；逾期和未排期单独列在下方。它只针对「毕业设计」一个项目，不需要也不提供项目切换。每周一用 15 分钟确认本周重点并排期；周五用 20 分钟更新状态、处理阻塞。会议决定用模板记录，行动项写进看板。

## 工具自动做什么，人还要决定什么

自动完成：Obsidian Git 自动 pull 与 commit-and-sync；GitHub Actions 在 push/PR 时校验 YAML、链接和参考文献；PR 时 CODEOWNERS 自动请求审阅者；Obsidian 看板、团队时间线与团队主页导航。

仍由人决定：研究问题、谁负责、优先级和截止日期、证据是否充分、结论是否成立。这些是研究判断，不应交给脚本猜。

## 遇到问题

- **PDF 只有几百字节**：没拉 LFS。执行 `git lfs install` 后 `git lfs pull`。
- **没有看板/团队时间线**：四个固定版本第三方插件或团队界面助手还没装好/启用；见上面第 5 步和 [_meta/plugins.md](../_meta/plugins.md)。
- **pull/push 报错**：先看 Obsidian 右下角 Git 状态或通知。需要网络代理时确认代理正在运行；本地冲突先不要强推，找 Q。
- **`Validate vault` 出现红色叉**：看 Actions 输出，修好后提交并推送；它不再阻止自动推送，需要自己留意结果。
- **编辑冲突**：先 `git pull --rebase`；共享文档同时在改时，保留对方改动并约定一个主笔，不要强推。
- **权限、成员、仓库设置**：找 Q（[@Qdogegg](https://github.com/Qdogegg)）。
