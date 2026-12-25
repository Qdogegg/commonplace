# 毕业设计 · 研究仓库

本仓库是毕业设计期间研究内容的事实源。Obsidian 是人的阅读与写作界面，Zotero 是文献阅读器，AI agent 直接读写仓库；任何插件生成的视图都不是唯一副本。

## 从这里开始

- [当前项目](projects/thesis/README.md)
- [笔记与证据约定](_meta/conventions.md)
- [AI agent 协作规则](AGENTS.md)
- [任务看板说明](tasks/README.md)
- [LaTeX 论文稿](projects/thesis/paper/main.tex)
- [插件与版本记录](_meta/plugins.md)
- [官方 Obsidian Connectors 与 DSH](_meta/connectors.md)
- [仓库内 LaTeX 编译器说明](tools/tex/README.md)

## 工具分工

| 工具 | 职责 |
| --- | --- |
| Obsidian + 官方 Connectors | 读写 Markdown、显示任务看板与甘特图；官方 Agent Skills 已接入 DSH |
| Carrot Home 2.2.4 | Obsidian 首页；任务看板卡片读取 TaskNotes 的数据 |
| TaskNotes 4.13.1 | 把每个任务存成独立 Markdown 文件（YAML frontmatter），驱动看板和番茄钟 |
| Carrot Gantt 1.2.6 | 读取 TaskNotes 任务和项目笔记，在首页显示项目时间线 |
| Git | 版本、分支、协作与回退；已关联远端 `Qdogegg/commonplace` |
| Zotero | 读论文、做高亮；不是知识的事实源，导出 `references.bib` 和笔记到仓库 |
| LaTeX | 正式论文稿；由仓库 `tools/tex/` 内置的 Tectonic 0.17.0 编译，源文件与编译器一起版本化 |
| AI agent | 读写纯文本、生成草稿和代码；由人审阅 `git diff` 后接受 |

## 目录

```text
毕业设计/
├─ AGENTS.md                 # AI 协作规则
├─ README.md                 # 本文件
├─ references.bib            # 参考文献库（导入条目为临时元数据，之后由 Zotero 接管）
├─ literature/               # 17 篇已导入论文：每篇一个目录（paper.pdf + 同名论文卡片）
├─ ideas/                    # 原子化观点、假设
├─ projects/thesis/          # 毕业设计项目
│  ├─ README.md              # 问题、当前判断、决策与入口
│  ├─ paper/                 # LaTeX：main.tex、编译说明
│  ├─ code/                  # 代码
│  ├─ experiments/           # 实验记录
│  ├─ figures/               # 代码生成的图与图注
│  ├─ formulas/              # 公式推导与校验
│  └─ data/README.md         # 外部数据清单，不放原始数据
├─ tasks/                    # TaskNotes 任务文件（Carrot Home 看板的数据源）
├─ tools/tex/                # 仓库内便携 LaTeX 编译器与编译脚本
├─ .agents/skills/           # 官方 Obsidian Connector skills（项目级，供 DSH 等自动发现）
├─ meetings/                 # 会议纪要
├─ _meta/                    # 模板、约定、插件版本
├─ _inbox/                   # 临时收件箱
├─ _assets/                  # 其他小型附件
└─ 90_archive/               # 归档（含 Obsidian 自动生成的欢迎页）
```

## 日常工作流

1. 用 Obsidian 的“模板：插入模板”新建论文卡片、想法、实验或公式；模板位于 `_meta/templates/`。
2. 在 Carrot Home 的任务看板分配并推进任务；在项目甘特图中给任务排期、关联到项目。每完成一项，把结论写回对应笔记或实验记录。
3. 每篇外部论文：Zotero 阅读 → 在 `literature/<citekey>/` 保存 PDF 与同名 Markdown 卡片 → 把 citekey 写入 `references.bib`。
4. AI 的改动先在分支上进行，人检查 diff 与原始证据后再合并。合入前不要标 `verified`。
5. 每次提交小步、信息具体；每次论文投稿或重要汇报打标签，如 `submission-2026-12-24`。
6. 编译论文：在仓库根目录运行 `.\tools\tex\build-thesis.cmd`（加 `-Open` 可打开生成的 PDF）。

## 文件、PDF 与同步边界

- 规范格式是 Markdown + YAML + LaTeX + Mermaid + BibTeX + SVG/PDF；不同时维护 Word/PPT/Excel 副本。
- 大数据（原始数据、大图、模型权重、数据库）不进入 Git，只在 `projects/thesis/data/README.md` 记录位置、版本或 DOI、校验和与访问方式。
- 必须进仓库的二进制文件（论文 PDF、必要的位图、仓库内置的 TeX 编译器）走 Git LFS；远端 GitHub 已开启 LFS。
- 不要把 Zotero 数据库、插件缓存、API key、未脱敏数据放进仓库。
- 远端的 `origin` 已关联到公开仓库 **https://github.com/Qdogegg/commonplace**（`main` 分支）。仓库公开可见，**不要提交密钥、未公开数据、个人敏感信息或无权再分发的 PDF**；对外分享的论文 PDF 仅使用开放许可版本或自制预印本。

## LaTeX

仓库自带 **Tectonic 0.17.0（Windows x64）**，无需另装 TeX Live/MiKTeX。运行 `.\tools\tex\build-thesis.cmd`，输出在 `projects/thesis/paper/build/main.pdf`；首次编译联网下载开放宏包并缓存。完整说明、来源、哈希与跨平台注意事项见 [`tools/tex/README.md`](tools/tex/README.md)。Tectonic 可执行文件通过 Git LFS 保存。

## 任务看板与项目甘特图

- 任务：用 Carrot Home 的“任务看板”新建、拖拽、排期、完成；每个任务是一篇 `tasks/*.md`，带 TaskNotes 的 YAML frontmatter。
- 项目：`projects/thesis/README.md` 已设置 `title: 毕业设计`、`carrotProject: true`，并注册到 Carrot Gantt（配置保存在 `.obsidian/plugins/carrot-gantt/data.json`）。
- 排期：在 Carrot Gantt 的项目行点击“+ 任务”可直接新建并自动关联项目；也可在 TaskNotes 中把任务的 `projects` 指向该项目笔记。
- 分工：团队可在任务标题中带负责人（或正文首行写 `负责人：姓名`）；若以后需要负责人筛选，再加统一的 TaskNotes 自定义字段。
- 新增项目：在 Carrot Gantt 顶部“+ 项目 → 新建项目”或“添加已有项目”完成。
