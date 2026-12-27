# 研究笔记约定

## 1. 事实源与证据

- 仓库里的 Markdown 是唯一事实源；Obsidian 视图、Carrot Home 看板、Zotero 高亮、AI 对话都不是唯一副本。
- 写清三类内容：**观测（observation）**、**推断（inference）**、**假设（hypothesis）**。不能把推断或假设写成已验证结论。
- 关键判断必须有证据：论文用 `citekey` + 页码/图号；实验用 `projects/thesis/experiments/` 中的记录链接；数据用 `data/README.md` 中的数据集 ID。没有证据写 `TODO` 或开放问题。
- AI 生成的内容先当草稿；人工核对后，才可以把状态改为已验证或接受。推翻旧结论时保留旧记录并注明被谁替代。

## 2. 规范格式

| 内容 | 规范格式 | 存放位置 |
| --- | --- | --- |
| 论文卡片、观点、实验、公式、图注、会议纪要 | Markdown + YAML frontmatter | 对应目录 |
| 公式、推导 | Markdown 中的 LaTeX 数学 | 笔记正文或 `projects/thesis/formulas/` |
| 流程图/概念关系 | Markdown 中的 Mermaid 代码块 | 笔记正文 |
| 正式论文稿 | LaTeX `.tex` + BibTeX `.bib` | `projects/thesis/paper/` |
| 参考文献元数据 | `.bib`（Zotero + Better BibTeX 导出） | `references.bib` |
| 结果图、图标 | 代码生成的 SVG/PDF；小图标 SVG | `projects/thesis/figures/` |
| 小型表格 | Markdown 表格；必要时 CSV/JSON/YAML | 相关项目目录 |
| 原始数据、大图、模型权重 | 外部存储，不在 Git | 只写清单：`projects/thesis/data/README.md` |
| 外部论文 PDF | PDF 阅读件 | `literature/<citekey>/paper.pdf`，走 Git LFS |

统一使用 UTF-8 和 LF 换行。日期统一 `YYYY-MM-DD`。目录和普通手写文件名建议小写 ASCII 短横线（`zhang2025-catalyst.md`），中文标题放正文标题和 `aliases`。**论文卡片是例外**：`citekey` 目录保持 ASCII，卡片文件名直接用其 `title` 的中文译名（`<中文题名>.md`，Obsidian 文件列表一眼可辨）；英文原题保存在 `original_title`。不要把表格或公式保存成截图。

正文链接使用**标准相对 Markdown 链接**，不要用 `[[双链]]`。TaskNotes 自己写入项目字段的链接由插件管理，不受此条影响。附件默认放 `_assets/`；论文 PDF 和其卡片放同一个 `<citekey>/` 目录。

每个成员还有一个个人写入区：`people/<成员>/`（当前为 `people/tofu/`、`people/qiuli/`、`people/q/`）。个人草稿归成员本人维护，其他人和 AI 默认只读；它只是写入分区，**不是隐私隔离**（仓库为 public）。个人区的带 frontmatter 笔记必须令 `owner` 等于文件夹名，并且仍用 `state` 而不是 `status`。共享文件与个人区之间的提升由成员通过 PR 完成。

## 3. Frontmatter（手写笔记）

尽量只用以下字段，保持机器可读和稳定：

| 字段 | 含义 |
| --- | --- |
| `id` | 稳定 ID，例如 `idea-2026-001`；创建后不改 |
| `type` | `paper`、`idea`、`experiment`、`formula`、`figure`、`meeting`、`project`、`note` |
| `state` | 当前阶段，取值见下（**不要用 `status`**，见下方说明） |
| `project` | 项目目录名，如 `thesis` |
| `owner` | 负责人（稳定用户名）：`tofu`、`qiuli`、`q`；个人区必须与所在文件夹一致，不要填 AI |
| `created` / `updated` | ISO 日期 |
| `sources` | citekey 或内部记录链接的列表 |
| `citekey` | 仅论文卡片：与 Zotero Better BibTeX 一致的 citekey |
| `title` | 笔记标题（推荐）；论文卡片必须填写完整标题 |
| `original_title` | 仅论文卡片：原文标题；当 `title` 使用中文译名时保留英文原题，便于引用检索 |
| `authors` | 仅论文卡片：作者列表 |
| `year` | 仅论文卡片：发表年份（整数） |
| `venue` | 仅论文卡片：期刊或会议名称；预印本写 `arXiv preprint` |
| `doi` / `arxiv` | 仅论文卡片：有则填写，没有则省略 |

可用阶段：

- `paper`: `queued` → `reading` → `read` → `archived`
- `idea`: `proposed` → `testing` → `supported` / `rejected` → `archived`
- `experiment`: `planned` → `running` → `done` / `failed` / `blocked`
- `formula`: `draft` → `checked` → `superseded`
- `figure`: `draft` → `reviewed` → `final`
- `meeting`: `final`
- `project`: `planned` / `active` / `paused` / `done` / `archived`
- `note`: `draft` → `active` → `archived`

**重要：手写笔记不要使用 `status` 字段，改用 `state`。** Carrot Home 2.2.4 的任务看板会把任何带 `status` frontmatter 的笔记当作任务；这是实际集成测试发现的字段冲突。也不要在普通笔记里使用 TaskNotes 的任务字段（`priority`、`due`、`scheduled`、`timeEstimate`、`recurrence` 等），除非它确实是任务。

**例外：** `tasks/` 中的任务文件由 TaskNotes 管理，使用它的字段（`title`、`status`、`priority`、`due`、`scheduled`、`tags`、`dateCreated` 等），不要套用上面的手写笔记字段。看板和插件可能写入额外字段，保留即可。普通笔记的 `state` 不会出现在任务看板中。

任务负责人使用 TaskNotes 自定义字段「负责人」，其底层键是 `content_accounts`（列表）；Carrot Home 的「负责人」选择器读写同一个字段（团队界面助手插件把 Carrot Home 界面里的“账号”统一显示为“负责人”）。当前成员 ID 只有 `tofu`、`qiuli`、`Q`，每个任务通常只放一个主负责人。它和手写笔记的 `owner` 不是同一个字段；不要给任务手写 `owner` 或旧的 `[姓名]` 标题前缀。

## 4. 论文卡片

每篇论文一个目录：`literature/<citekey>/<中文题名>.md` 和 `paper.pdf`（若可得）。citekey 固定不变，同时写进论文卡片和 Zotero；Markdown 文件名与卡片 `title` 保持一致。卡片应包含：一句话贡献、研究问题、方法、关键证据及页码/图号、局限、与我们项目的可检验联系、下一步。

论文卡片的显示标题 `title` 和正文 H1 使用题目的中文译名（为非官方译名，仅便于快速识别）；英文原题保存在 `original_title`、正文「英文原题」行和 `references.bib`。目录名和 citekey 保持 ASCII 不变，以免破坏引用和链接；卡片 Markdown 文件名等于 `title`。

**PDF 是证据归档，Markdown 卡片是 AI 默认读取的知识接口。** AI 需要核实时再读取 PDF 指定页；不得只凭摘要或模型记忆补文献详情。

截至 2026-12-25，文献库有 17 篇论文的初始卡片（18 个 PDF，其中一篇含正文与补充材料）。导入卡片的 `state` 统一为 `queued`，一句话贡献是根据摘要自动整理的草稿，尚未逐条核对正文；读完后再更新 `state` 并补全证据页码。

## 5. 公式、图表与代码的可复现要求

- 公式：表达式、符号定义、假设、推导、代码实现与数值校验至少各一行；符号沿用项目记号表，发现不一致先记录冲突。
- 图：每张图有图注和结论、生成脚本路径、生成它的代码 commit、数据版本和审阅状态。图由代码生成，不手工改数据图。
- 实验：目的、变量、数据版本、代码 commit、运行命令、观测结果、解释、结论与下一步。失败也记录。
- 代码：放在 `projects/thesis/code/` 或独立仓库；记录环境锁定文件与一键复现命令，绝不提交数据、模型权重、虚拟环境和密钥。
- 大数据：把数据集 ID、位置/DOI、版本或日期、校验和、访问方式写入 `projects/thesis/data/README.md`。仓库里不保存原始数据本身。

## 6. AI 协作

AI 默认只读 Markdown 卡片和项目索引，不把所有 PDF 一次性读入上下文；涉及数字、引用、公式时须给出处。AI 的改动走分支，人审阅证据和 diff 后再合并。`AGENTS.md` 是给 AI 的硬约束。其他成员的个人目录（`people/<成员>/`）默认只读，除非本人明确授权。

任务由 `tasks/` 下的 TaskNotes 文件驱动，可在 Carrot Home 首页任务看板查看、拖拽状态、设置优先级和截止日期。任务也是普通 Markdown + YAML，AI 可以读取；需要修改时保留 TaskNotes 字段并优先通过其 UI 完成。

提交前（或至少发起 PR 时）运行 `python tools/validate_vault.py`；GitHub Actions 也自动运行同一脚本，检查 frontmatter 类型与状态、普通笔记的保留字段、相对链接、论文 citekey 与 `references.bib`。本地需先安装 PyYAML（`pip install PyYAML`）。
