# 毕业设计 · 研究仓库

本仓库是毕业设计期间研究内容的事实源。Obsidian 是人的阅读与写作界面，Zotero 是文献阅读器，AI agent 直接读写仓库；任何插件生成的视图都不是唯一副本。

## 从这里开始

- [当前项目](projects/thesis/README.md)
- [团队简要说明书](docs/team-guide.md)
- [协作者本地 Agent 安装手册](docs/agent-setup.md)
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
| Obsidian + 官方 Connectors | 读写 Markdown、显示任务看板与团队时间线；官方 Agent Skills 已接入 DSH |
| Carrot Home 2.2.4 | Obsidian 首页；任务看板卡片读取 TaskNotes 的数据 |
| TaskNotes 4.13.1 | 把每个任务存成独立 Markdown 文件（YAML frontmatter），驱动看板和番茄钟 |
| 团队界面助手 0.7.0（自写） | 团队主页的极简新建任务（可填时间）、团队时间线（日视图小时轴）、手动 Git 同步按钮和动态同步状态 |
| Carrot Gantt 1.2.6 | 历史项目甘特图插件；已从团队主页移除，保留安装以备以后做里程碑规划 |
| Git | 版本、分支、协作与回退；已关联远端 `Qdogegg/commonplace` |
| Zotero | 读论文、做高亮；不是知识的事实源，导出 `references.bib` 和笔记到仓库 |
| LaTeX | 正式论文稿；由仓库 `tools/tex/` 内置的 Tectonic 0.17.0 编译，源文件与编译器一起版本化 |
| AI agent | 读写纯文本、生成草稿和代码；由人审阅 `git diff` 后接受 |
| GitHub 自动化 | PR 时 CODEOWNERS 自动请求审阅者、Actions 自动校验笔记与链接；`main` 禁止强推和删除 |

## 目录

```text
毕业设计/
├─ AGENTS.md                 # AI 协作规则
├─ README.md                 # 本文件
├─ references.bib            # 参考文献库（导入条目为临时元数据，之后由 Zotero 接管）
├─ people/                    # 每位成员独立的个人笔记区（tofu/、qiuli/、q/）
├─ 导航/                      # 主页卡片的短入口页：清楚的中文标题 + 对应 README 链接
├─ shared/README.md           # 公共区入口：项目、文献、任务、文档导航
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
├─ tools/dsh/obsidian-note/  # 团队自用 DSH Obsidian 笔记卡插件（Q 编写）
├─ tools/validate_vault.py   # 自动校验 frontmatter、链接、citekey 与 references.bib
├─ docs/                     # 团队简要说明书、协作者本地 Agent 安装手册
├─ .github/                  # CODEOWNERS 自动审阅 + GitHub Actions 自动验证
├─ .agents/skills/           # 官方 Obsidian Connector skills（项目级，供 DSH 等自动发现）
├─ meetings/                 # 会议纪要
├─ _meta/                    # 模板、约定、插件版本
├─ _inbox/                   # 临时收件箱
└─ _assets/                  # 其他小型附件
```

## 日常工作流

1. 个人草稿写在自己的 `people/<成员>/`；团队共享的论文卡片、想法、实验或公式用 Obsidian 的“模板：插入模板”新建（模板位于 `_meta/templates/`）。
2. 用主页顶部的「快速建任务」写任务；在任务看板分配并推进，在「团队时间线」的日 / 周 / 月视图里看每个人要做什么。每完成一项，把结论写回对应笔记或实验记录。
3. 每篇外部论文：Zotero 阅读 → 在 `literature/<citekey>/` 保存 PDF 与以中文题名命名的 Markdown 卡片 → 把 citekey 写入 `references.bib`。
4. 日常在 `main` 上工作：Obsidian Git 每 10 分钟自动拉取、每 15 分钟自动提交并推送当前分支。重要的共享内容仍可手动用短分支开 PR（CODEOWNERS 会自动请求审阅）；AI 的改动走独立分支，合入前不要标 `verified`。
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

## 任务看板与团队时间线

- 任务：主页顶部的「快速建任务」，以及任务看板里的「＋」和空状态「在当前范围新建」，都会打开同一个极简弹窗：写标题 → 点负责人（tofu / qiuli / Q）→「创建任务」。默认计划今天并自动关联「毕业设计」项目；「更多选项」里可改截止日期和优先级。每个任务是一篇 `tasks/*.md`，带 TaskNotes 的 YAML frontmatter。
- 新任务默认：计划开始预填今天 **09:00**（开始时间、结束时间都可改），正文自动套用 [`_meta/templates/task.md`](_meta/templates/task.md)（「完成标准 / 产出与证据 / 阻塞与下一步」），项目默认指向 `projects/thesis/README.md`，状态待办、标签 task。可在看板里继续拖拽、排期、完成。
- 项目：`projects/thesis/README.md` 是唯一的项目笔记，新任务默认关联它。旧的 `carrotProject` 字段和 Carrot Gantt 项目注册保留作历史兼容，但 Carrot Gantt 已不显示在团队主页。
- 团队时间线：主页第四块是单项目瀑布式时间线，顶部可切换 **日 / 周 / 月**。按 **tofu / qiuli / Q** 分成三组，每个任务一行；右侧横向色条从计划开始日延伸至截止日（无截止日只占当天），超出当前视野的一端用 `›` 标记。**日视图是 00:00–24:00 小时轴**：填了开始时间的任务按实际时段定位，结束时间取截止时间；没填结束时间时按预计时长或默认 60 分钟显示，没填开始时间的任务列在「时间未定 / 全天」区。周 / 月使用日期轴，时间显示在任务名下方。今天所在列/当前小时高亮。箭头按当前粒度翻页，「回到今天」归位；点任务名或色条打开笔记；右上「＋ 新任务」打开极简弹窗；逾期未处理、未排期任务单独列在下方。它只读 `tasks/`，不显示项目选择器，也没有“添加项目”。
- 分工：在极简弹窗的「负责人」按钮里点 **tofu / qiuli / Q** 中的一位（会记住上次选择，底层写入 `content_accounts: [tofu]` 等）；也可以使用 TaskNotes 完整新建窗口的「负责人」字段。所有入口读写同一个 `content_accounts` 字段；看板卡片会显示负责人，并可用「负责人」筛选。一个任务只设一个主负责人。审阅路由、自动校验和 Git 版本记录分别由 CODEOWNERS、GitHub Actions 和 Obsidian Git 处理。
- 单项目约定：本团队只做「毕业设计」一个项目，不在主页添加或切换项目；如果以后真的开启第二个项目，再重新设计这一块。

## 团队主页

- Carrot Home 首页标题为「毕业设计 · 团队工作台」，顶部进入 **成员工作区（tofu / qiuli / Q）** 和 **公共区**（公共区入口、项目总览、文献库、团队手册、Agent 手册）。每张卡片先打开 `导航/` 中同名的短入口页，再由入口页链接到对应的 README/手册，避免点开后只看到一个笼统的 `README` 标签。
- 主页只保留真正常用的三块：成员与公共区导航、任务看板、团队时间线；时钟、通用日历、书签、最近笔记已从首页移除。
- 主页配置随仓库同步：`.obsidian/plugins/carrot-home/data.json` 保存卡片和布局，`.obsidian/plugins/carrot-home/top-area.json` 保存精简后的顶部状态。不要用旧版默认设置覆盖它们。
- 窗口右下角的状态栏有两个明显小标签：紫色「分支 main」和动态同步状态（如「自动同步 · 已同步 10:15 · 0 项变更」「自动同步 · 3 项变更 · 待同步」）。同步中会显示「拉取中/提交中/推送中」，网络失败进入离线模式时变红并显示「同步失败（离线）」，暂停时显示「已暂停」。同步状态由团队自写的 [`team-hub-helper`](.obsidian/plugins/team-hub-helper/main.js) 渲染，样式来自 `.obsidian/snippets/team-sync-badge.css`。
- 主页顶部有三个手动 Git 按钮：「手动拉取」「提交并推送」「自动同步 · 已开启/已暂停」。前两个立即调用 Obsidian Git 的 Pull / Commit-and-sync；第三个切换自动拉取和自动提交推送。同步进行中或 Git 尚未就绪时按钮自动禁用；需要立即同步或临时暂停自动同步时用它们。

## 团队协作自动化

- **个人区**：`people/tofu/`、`people/qiuli/`、`people/q/` 各自独立，减少多人改同一文件的冲突；它们是写入分区，不是隐私隔离，仓库仍是 public。
- **自动同步**：Obsidian Git 每 10 分钟 pull，每 15 分钟 commit-and-sync 当前分支；Obsidian 启动时也会 pull。配置在 `.obsidian/plugins/obsidian-git/data.json`。
- **审阅路由**：`.github/CODEOWNERS` 在开 PR 时根据修改目录自动请求审阅者。为了让三个人的自动 push 不被审批卡住，`main` 已允许直接推送，只保留禁止强推/删除的保护；重要的共享修改仍建议短分支 + PR。
- **自动校验**：每次 push / PR 运行 `.github/workflows/validate-vault.yml`，调用 `tools/validate_vault.py` 检查 frontmatter、`state` / `status` 隔离、相对链接、论文 citekey 与 `references.bib`。
- **本地运行**：`pip install PyYAML` 后执行 `python tools/validate_vault.py`。团队工具和流程说明见 [docs/team-guide.md](docs/team-guide.md)。
- **仍需人工判断**：技能与仓库自动化只负责机械规则，不能替你决定“谁做什么、做到什么程度、结论是否成立”；这些仍由三个人在 TaskNotes、会议和研究记录中决定。
