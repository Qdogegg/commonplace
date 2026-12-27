# 任务

本目录是 TaskNotes 任务文件的默认存放位置，也是 Carrot Home 首页任务看板的数据源。每个任务是一个 Markdown 文件，状态、优先级、计划日期、截止日期等保存在 YAML frontmatter 中。

- 新建、拖拽、改状态：在 **Carrot Home → 任务看板** 或 TaskNotes 原生界面操作；排期与项目视图在 **Carrot Gantt**（首页“项目甘特图”卡片）中操作。
- 状态固定为 `open`（待办）、`in-progress`（进行中）、`done`（已完成）、`none`（未分类）。优先级为 `high`、`normal`、`low`、`none`。
- 新任务默认保存在这里，文件名按 TaskNotes 的 Zettel 规则生成（ASCII，标题写入 frontmatter 的 `title`），不要手动批量改名。
- **新任务默认填写**：计划开始预填今天；正文自动套用 [`_meta/templates/task.md`](../_meta/templates/task.md) 的三段模板（完成标准 / 产出与证据 / 阻塞与下一步）。TaskNotes 的完整新建窗口还会默认把 `projects` 指向 [`projects/thesis/README.md`](../projects/thesis/README.md)；Carrot Home 的快速弹窗目前不读取这个默认项目，需要时在弹窗中手动勾选。
- 这些文件也是纯文本，AI 可以读取；修改时保留 TaskNotes 字段，避免破坏状态与排期。不要在本目录放普通笔记的模板。
- 任务说明可以写与项目、想法或实验的链接；完成任务后在对应研究笔记里固化结论。

任务不是项目事实源：项目当前结论与决策在 [`projects/thesis/README.md`](../projects/thesis/README.md)；已完成的任务可以归档，但不要删除有价值的上下文。

- 甘特图读取同一批 TaskNotes 任务。当前已注册的项目是 [`projects/thesis/README.md`](../projects/thesis/README.md)（`carrotProject: true`、`title: 毕业设计`）。在甘特图项目行点“+ 任务”会自动把 `projects` 指向它；也可在 TaskNotes 中编辑任务的 `projects` 字段。
- **负责人**：用 Carrot Home 的“＋”新建任务时，在弹窗中把「负责人归属」选为「指定负责人」，然后在「负责人」里直接勾选 **tofu / qiuli / Q** 中的一位，最后点「创建任务」。底层会写入 `content_accounts: [tofu]` 或 `content_accounts: [Q]`；这也是看板卡片底部显示的成员标签和「负责人」筛选的依据。一个任务只选一位主负责人。
- 也可以从 TaskNotes 的**完整新建/编辑窗口**，在「负责人」字段输入 `tofu`、`qiuli` 或 `Q`。它和 Carrot Home 的「负责人」是同一个 `content_accounts` 字段，不需要两个都填。
- 不要再在标题前加 `[tofu]` 或正文首行写负责人；这两个字段已由插件自动读写。看板任务卡会显示「负责人：…」与成员标签。
