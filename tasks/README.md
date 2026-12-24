# 任务

本目录是 TaskNotes 任务文件的默认存放位置，也是 Carrot Home 首页任务看板的数据源。每个任务是一个 Markdown 文件，状态、优先级、计划日期、截止日期等保存在 YAML frontmatter 中。

- 新建、拖拽、改状态：在 **Carrot Home → 任务看板** 或 TaskNotes 原生界面操作；排期与项目视图在 **Carrot Gantt**（首页“项目甘特图”卡片）中操作。
- 状态固定为 `open`（待办）、`in-progress`（进行中）、`done`（已完成）、`none`（未分类）。优先级为 `high`、`normal`、`low`、`none`。
- 新任务默认保存在这里，文件名按 TaskNotes 的 Zettel 规则生成（ASCII，标题写入 frontmatter 的 `title`），不要手动批量改名。
- 这些文件也是纯文本，AI 可以读取；修改时保留 TaskNotes 字段，避免破坏状态与排期。不要在本目录放普通笔记的模板。
- 任务说明可以写与项目、想法或实验的链接；完成任务后在对应研究笔记里固化结论。

任务不是项目事实源：项目当前结论与决策在 [`projects/thesis/README.md`](../projects/thesis/README.md)；已完成的任务可以归档，但不要删除有价值的上下文。

- 甘特图读取同一批 TaskNotes 任务。当前已注册的项目是 [`projects/thesis/README.md`](../projects/thesis/README.md)（`carrotProject: true`、`title: 毕业设计`）。在甘特图项目行点“+ 任务”会自动把 `projects` 指向它；也可在 TaskNotes 中编辑任务的 `projects` 字段。
- 团队分工：可以在任务标题前写负责人（例如 `[张三] 搭建实验台`）或在正文首行写 `负责人：姓名`；目前不额外发明任务字段，保持 TaskNotes 原生 schema。
