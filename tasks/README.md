# 任务

本目录是 TaskNotes 任务文件的默认存放位置，也是 Carrot Home 首页任务看板的数据源。每个任务是一个 Markdown 文件，状态、优先级、计划日期、截止日期等保存在 YAML frontmatter 中。

- 新建、拖拽、改状态、排期：在 **Carrot Home → 任务看板** 或 TaskNotes 原生界面操作。
- 状态固定为 `open`（待办）、`in-progress`（进行中）、`done`（已完成）、`none`（未分类）。优先级为 `high`、`normal`、`low`、`none`。
- 新任务默认保存在这里，文件名按 TaskNotes 的 Zettel 规则生成（ASCII，标题写入 frontmatter 的 `title`），不要手动批量改名。
- 这些文件也是纯文本，AI 可以读取；修改时保留 TaskNotes 字段，避免破坏状态与排期。不要在本目录放普通笔记的模板。
- 任务说明可以写与项目、想法或实验的链接；完成任务后在对应研究笔记里固化结论。

任务不是项目事实源：项目当前结论与决策在 [`projects/thesis/README.md`](../projects/thesis/README.md)；已完成的任务可以归档，但不要删除有价值的上下文。
