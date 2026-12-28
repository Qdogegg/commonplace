---
title: 毕业设计
type: project
state: active
project: thesis
owner: q
created: 2026-12-24
updated: 2026-12-28
carrotProject: true
---

# 毕业设计

## 研究问题

- TODO：用一两句话写下毕业设计要回答的核心问题。

## 当前判断与证据

- TODO：目前最可信的结论是什么？证据链接到论文卡片（`sources`）或实验记录。

- [Rumi 搭建与仿真迁移](rumi.md)（阅读草稿）：如何用带载关节辨识区分驱动误差和机构误差？

## 开放问题与风险

- TODO：哪些假设还没验证？哪些结果可能推翻当前判断？

## 决策记录

- 2026-12-24：采用仓库优先的 Markdown + YAML + LaTeX 工作流；任务由 Carrot Home + TaskNotes 管理，本项目同时注册为 Carrot Gantt 项目（`title: 毕业设计`、`carrotProject: true`）。
- 2026-12-25：建立 `people/tofu/`、`people/qiuli/`、`people/q/` 个人笔记区；tofu 的毕设笔记迁入 `people/tofu/`。用 CODEOWNERS、main 分支保护和 GitHub Actions 自动请求审阅并校验，减少人工约定。
- 2026-12-26：Carrot Home 改为“团队工作台”：顶部直达 tofu / qiuli / Q 的工作区和公共区，下方只保留任务看板与项目甘特图。启用 Obsidian Git 定时自动同步；为允许自动 push，`main` 放开 PR 强制审批（仍禁止强推/删除），校验继续在 push 后运行。
- 2026-12-27：团队主页取消项目甘特图，换成按“周一–周日 × 三个人”排的「团队周计划」。本团队只做「毕业设计」一个项目，周计划固定读取 `tasks/`，不再显示项目选择器或添加项目入口；快速建任务默认关联本项目。
- 2026-12-27：团队周计划尝试扩展为日历格（日/周/月）后，按反馈改为「团队时间线」：按负责人分组的瀑布式横向色条，色条从计划开始日延伸到截止日；保留日 / 周 / 月日期轴切换。仍只读 `tasks/`、只服务「毕业设计」一个项目。
- 2026-12-27：从 `ai/team-home` 移植 `gao2026` 论文卡片的 AI 精读草稿，并把主页顶部的「手动拉取 / 提交并推送 / 自动同步开关」按钮适配进当前 `team-hub-helper`；没有合并分支里的临时插件和冲突改动。
- 2026-12-27：团队时间线支持时间：日视图改为 00:00–24:00 小时轴，快速弹窗增加开始/结束时间（默认今天 09:00），TaskNotes 的 `scheduled` / `due` 可带 `HH:mm`。没有开始时间的旧任务列入「时间未定 / 全天」，不改写任务数据。
- 2026-12-27：把五条现有任务的开始时间统一补为默认 09:00。另逐篇对照 16 篇 `queued` 文献的 PDF 正文，补全 AI 精读草稿（研究问题、方法、关键证据及页码/图号、局限），状态改为 `reading`；「对我们项目的可检验启发」「下一步」留空由成员本人填写，草稿仍待人工复核。

## 下一步

- 在 Carrot Home 任务看板中维护当前任务，在团队时间线的日 / 周 / 月视图里查看分工。这里只保留方向性的下一步，不复制完整任务列表。

## 入口

- [论文稿 main.tex](paper/main.tex) · [LaTeX 编译说明](paper/README.md)
- [代码目录](code/) · [实验记录](experiments/) · [图](figures/) · [公式](formulas/)
- [数据清单](data/README.md)
- [tofu 的个人笔记](../../people/tofu/README.md) · [团队简要说明书](../../docs/team-guide.md)
- [全库约定](../../_meta/conventions.md)
