# 任务

本目录是 TaskNotes 任务文件的默认存放位置，也是 Carrot Home 首页任务看板的数据源。每个任务是一个 Markdown 文件，状态、优先级、计划日期、截止日期等保存在 YAML frontmatter 中。

- **推荐的新增方式：**点主页顶部的 **「快速建任务」**，或任务看板的「＋」/空状态「在当前范围新建」，会打开同一个极简弹窗。只需写标题 + 点负责人（tofu / qiuli / Q，自动记住上次选择）；计划开始默认今天，按 Enter 或点「创建任务」即可。也可以继续从 TaskNotes 完整界面管理。
- 状态固定为 `open`（待办）、`in-progress`（进行中）、`done`（已完成）、`none`（未分类）。优先级为 `high`、`normal`、`low`、`none`。
- 新任务默认保存在这里，文件名按 TaskNotes 的 Zettel 规则生成（ASCII，标题写入 frontmatter 的 `title`），不要手动批量改名。
- **新任务默认填写**：计划开始预填今天；`projects` 自动指向 [`projects/thesis/README.md`](../projects/thesis/README.md)；状态待办、优先级普通、标签 `task`；正文自动套用 [`_meta/templates/task.md`](../_meta/templates/task.md) 的三段模板（完成标准 / 产出与证据 / 阻塞与下一步）。只有截止日期和优先级需要改时，点弹窗的「更多选项」。
- 这些文件也是纯文本，AI 可以读取；修改时保留 TaskNotes 字段，避免破坏状态与排期。不要在本目录放普通笔记的模板。
- 任务说明可以写与项目、想法或实验的链接；完成任务后在对应研究笔记里固化结论。

任务不是项目事实源：项目当前结论与决策在 [`projects/thesis/README.md`](../projects/thesis/README.md)；已完成的任务可以归档，但不要删除有价值的上下文。

- 甘特图读取同一批 TaskNotes 任务。当前已注册的项目是 [`projects/thesis/README.md`](../projects/thesis/README.md)（`carrotProject: true`、`title: 毕业设计`）。在甘特图项目行点“+ 任务”会自动把 `projects` 指向它；也可在 TaskNotes 中编辑任务的 `projects` 字段。
- **负责人**：极简弹窗里直接点 **tofu / qiuli / Q** 中的一位，底层会写入 `content_accounts: [tofu]` 或 `content_accounts: [Q]`；这也是看板卡片底部显示的成员标签和「负责人」筛选的依据。弹窗会记住上次选择，一个任务只选一位主负责人。
- 也可以从 TaskNotes 的**完整新建/编辑窗口**，在「负责人」字段输入 `tofu`、`qiuli` 或 `Q`；所有入口读写同一个 `content_accounts` 字段，不需要重复填。
- 不要再在标题前加 `[tofu]` 或正文首行写负责人；这两个字段已由插件自动读写。看板任务卡会显示「负责人：…」与成员标签。
