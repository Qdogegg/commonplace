# 插件与版本记录

插件属于工具，不是知识事实源。第三方插件二进制放在 `.obsidian/plugins/`，不纳入 Git；此文件记录可复现的版本，新成员可按下面版本手动安装，再启用对应社区插件。团队自写的 `team-hub-helper` 源码（`.obsidian/plugins/team-hub-helper/`）例外，随仓库跟踪并自动启用。

| 插件 | 固定版本 | 用途 | 来源 |
| --- | --- | --- | --- |
| Carrot Home | 2.2.4 | Obsidian 首页；提供任务看板入口 | https://github.com/carrot-tree/carrot-home/releases/tag/2.2.4 |
| TaskNotes | **4.13.1（固定）** | 任务 Markdown + YAML 数据源；看板、日历、番茄钟 | https://github.com/callumalpass/tasknotes/releases/tag/4.13.1 |
| Carrot Gantt | 1.2.6 | 历史项目甘特图插件；2026-12-27 起不再在团队主页展示 | https://github.com/carrot-tree/carrot-gantt/releases/tag/1.2.6 |
| Git | 2.45.0 | 在 Obsidian 内提交与同步 Git（配置好远端后使用） | https://github.com/Vinzent03/obsidian-git/releases/tag/2.45.0 |
| 团队界面助手 | 0.7.0（自写，随仓库） | 极简快速新建任务（可填起止时间）；团队时间线（日视图小时轴）；手动 Git 同步按钮；负责人文案统一和动态同步状态 | `.obsidian/plugins/team-hub-helper/` |

**兼容性注意：**

- Carrot Home 2.2.4 的说明明确写明其任务看板/番茄钟与 **TaskNotes 4.13.1** 验证，其他 TaskNotes 版本“需另行验证”。截至 2026-12-24，TaskNotes 最新稳定版为 5.2.0，其设置和内部接口有较大变化；在验证前不要把 TaskNotes 升级到 5.x。若误升级，用上表的 4.13.1 附件覆盖 `.obsidian/plugins/tasknotes/` 的 `main.js`、`manifest.json`、`styles.css` 并重载。
- Carrot Gantt 1.2.6 仍安装并保留项目注册（`.obsidian/plugins/carrot-gantt/data.json` 指向 `projects/thesis/README.md`），但 **2026-12-27 起团队主页不再展示项目甘特图**，改用团队自写的 `team-week-view`（显示名「团队时间线」）：单项目、按负责人分组的横向瀑布色条，可切换日 / 周 / 月视图。以后若要做跨月里程碑可再启用甘特图，不需要把它放回日常主页。
- **运行验证（2026-12-24）：** 在 Obsidian 1.15.1 + Carrot Home 2.2.4 + TaskNotes 4.13.1 + Carrot Gantt 1.2.6 下，通过 Carrot Home 的“＋”成功新建临时任务（看板从 0 项变为 1 项，列“待办”）；随后删除该测试任务，看板回到 0 项。TaskNotes 自动补全了 `data.json` 的默认设置；生成的 `dateCreated` 为当前时间、`scheduled` 为当天、`tags` 为 `task`。
- **甘特图验证（2026-12-24）：** 首页“项目甘特图”卡片由 Carrot Gantt 正常渲染；打开完整甘特图 → “+ 项目 → 添加已有项目”选择 `projects/thesis/README.md` 后成为名为“毕业设计”的项目（1/1 项、0/0 任务）。在项目行点“+ 任务”创建临时任务 `smoke-test-gantt`，自动生成 `projects` 链接，甘特图显示 12-24 的任务条并更新为 0/1；删除测试任务后回到 0/0、看板 0 项。项目的 `title` 改为“毕业设计”后，实时界面和项目名均正确显示；`data.json` 中项目记录也已同步为正确标题。
- Carrot Home 首次全新安装会生成 `Carrot Home 示例/` 的虚构示例；本库通过预置 `data.json` 跳过了示例注入。TaskNotes 的入门笔记和默认 `.base` 视图也已关闭自动生成。
- **字段冲突（实测）：** Carrot Home 2.2.4 的任务看板把任何带 `status` frontmatter 的笔记都显示成任务，即使它没有 TaskNotes 的 `task` 标签。因此手写笔记的生命周期字段统一用 `state`，`status` 只留给 `tasks/` 中的 TaskNotes 任务。
- TaskNotes 的更新检查已关闭，避免在 Carrot Home 尚未验证新版本时误升级。

**手动安装位置：** 把每个插件的 `main.js`、`manifest.json`、`styles.css` 放入 `.obsidian/plugins/<plugin-id>/`（Carrot Home 为 `carrot-home`，TaskNotes 为 `tasknotes`，Carrot Gantt 为 `carrot-gantt`，Git 为 `obsidian-git`），然后在 Obsidian 的社区插件中启用。库内的 `community-plugins.json` 和插件 `data.json` 已保存启用列表与初始配置。

**Carrot Home 2.2.4 附件 SHA-256（与 GitHub Release 资产一致）：**

- `main.js`: `595c702aae065c116a9c0f6a68e3285b31647f380924d16fb40f2418a651b479`
- `manifest.json`: `74793279569720ea5f22bff7e3bef604efa1b714e5181a01ab532aa011739c9c`
- `styles.css`: `06ef27a27dbce1825294d2661a0c45233d6bed2c742b843e77e1fca08b12ea49`

**TaskNotes 4.13.1 附件 SHA-256：**

- `main.js`: `ac2fb973e920a3fe0de78a6e04024a8fc70f7b014b16e992c408ce41a583b4cb`
- `manifest.json`: `1bd0f6aaf70255ef452fda9461fa9aba60b405501d21213a7ae0c313aaf1fa5a`
- `styles.css`: `1337f122ce4c901fe9eb906bd7a6d1355a14554cd03a503c8619ea169411194f`

**Carrot Gantt 1.2.6 附件 SHA-256：**

- `main.js`: `33bd8e35d490d6ea841c58d9a5695889f6e72d68c33c6b60f0d78bc335964a2c`
- `manifest.json`: `539ba43846edf87dccf2d42a6329b43e14e393fef023f286fc559edc20e3c43a`
- `styles.css`: `1ca71633779734799e787f0c25272fd869656db5494cb1814a925f993114098a`

**Obsidian Git 2.45.0 附件 SHA-256：**

- `main.js`: `5254eb00e0340bc51040ec35d90bdbb56b0a838d32d107bd259ca9d6a89cefd7`
- `manifest.json`: `7b2ad18cbd77e197b983e643a1d85052ed831e672259805a65d646f35748e2e3`
- `styles.css`: `fba5d58915b034f9a16662c75ebea8ee1df1ba1d4441af0b022981d59827bb36`

## 自动同步与团队首页配置

- `.obsidian/plugins/obsidian-git/data.json` 已启用自动同步：启动时 pull、每 10 分钟 pull、每 15 分钟 commit-and-sync 当前分支（`autoSaveInterval: 15`, `autoPullInterval: 10`, `autoPullOnBoot: true`）。它随仓库分享给所有成员。
- 状态栏可读性：`.obsidian/snippets/team-sync-badge.css` 把原生的分支标签做成紫色胶囊；团队自写插件 `team-hub-helper` 在状态栏渲染动态同步标签。干净时显示「自动同步 · 已同步 HH:mm · 0 项变更」，有改动时显示「N 项变更 · 待同步」，同步中显示拉取/提交/推送，离线/网络失败变红显示「同步失败（离线）」，暂停显示灰色「已暂停」；悬停看上次同步时间和 10/15 分钟自动同步策略。`.obsidian/appearance.json` 已启用 snippet，`community-plugins.json` 已启用 helper。原生同步项在插件加载后被替换，原生分支标签仍可点击切换分支。
- 任务创建默认值保存在 `.obsidian/plugins/tasknotes/data.json` 的 `taskCreationDefaults`：计划开始为今天 09:00（`defaultScheduledDate: today`, `defaultScheduledTime: 09:00`）、正文模板为 `_meta/templates/task.md`、默认项目为 `[[projects/thesis/README]]`。快速弹窗和 TaskNotes 完整新建窗口都会沿用这些默认值；模板含「完成标准 / 产出与证据 / 阻塞与下一步」三段。
- 快速建任务（0.7.0）：`team-hub-helper` 注册 `team-hub-helper:quick-create-task` 命令，并把主页顶部按钮改为「快速建任务」；任务看板原有的「＋」和空状态「在当前范围新建」被捕获后也改用同一个极简弹窗。弹窗要求标题和负责人，默认今天 09:00、项目「毕业设计」、状态待办、优先级普通、标签 `task`，自动套用正文模板；「计划开始」里日期旁有开始时间，「更多选项」可改截止日期、结束时间和优先级。负责人用一次点击的 tofu / qiuli / Q 按钮，并只在当前设备记住上次选择（`localStorage`，不写入仓库）。写入时开始/结束分别合成 TaskNotes 的 `scheduled: YYYY-MM-DDTHH:mm` 与 `due: YYYY-MM-DDTHH:mm`；留空时间则只写日期。
- 团队时间线（0.7.0）：`team-hub-helper` 注册 `team-week-view`，嵌在 Carrot Home 的第四张卡片里。只读 `tasks/*.md` 的 TaskNotes 元数据：按 tofu / qiuli / Q 分组、每个任务一行，右侧横向色条从计划开始日延伸至截止日（无截止日只占当天，越出当前视图的一端显示 `›`）。顶部切换日 / 周 / 月时间尺度：周为周一–周日，月为整月日期轴；**日为 00:00–24:00 小时轴**，填了开始时间（`scheduled` 的 `HH:mm`）的任务按实际时段定位，结束时间取同日 `due` 的时间，否则按 `timeEstimate`（分钟，最多 12 小时）或默认 60 分钟；没填开始时间的任务列在「时间未定 / 全天」区。周/月任务名下方显示日期时间。今天所在列/当前小时高亮；箭头按当前粒度翻页、「回到今天」、点任务名或色条打开、右上「＋ 新任务」调用极简弹窗。任务增删改自动刷新，模式记在当前设备。逾期/未排期单独提示；没有项目选择器、没有多项目甘特图；`carrot-gantt` 仍安装但不再挂在主页。
- 手动 Git 按钮（0.6.0，从 `origin/ai/team-home` 的 `1d37653` 移植）：在 Carrot Home 标题上方渲染「手动拉取」「提交并推送」「自动同步 · 已开启/已暂停」三个按钮；分别调用 `obsidian-git:pull`、`obsidian-git:push`（Commit-and-sync）和 `obsidian-git:pause-automatic-routines`。同步中或 Git 未就绪时禁用；自动同步按钮根据 `localStorage.getPausedAutomatics()` 显示状态与 `aria-pressed`，样式在 `team-sync-badge.css` 的 `.team-git-actions`。
- 论文卡片移植：`914d126` 由 `a589c16` cherry-pick（原作者 tofuliuo，提交信息改为 `docs(literature): port gao2026 AI reading draft from ai/team-home`），把 `gao2026` 卡片从 `queued` 更新为 `reading` 并补入 AI 精读草稿；内容仍待人工复核。没有合并 `ai/team-home`，也没有带入其中临时的 `thesis-home` 插件或 `未命名.base`。
- 术语统一：`team-hub-helper` 只在 Carrot Home 视图及其弹窗内把可见的「账号」替换成「负责人」（含「账号归属」「指定账号」「账号：全部」等）；底层字段仍是 `content_accounts`，不改数据。TaskNotes 原本就叫「负责人」。
- 因为自动 push 不能同时强制 PR 审批，`main` 的分支保护只保留禁止强推和删除；`.github/CODEOWNERS` 仍在手动 PR 时自动请求审阅，GitHub Actions 仍在每次 push/PR 时做自动校验。
- `.obsidian/plugins/carrot-home/data.json` 是团队主页布局；当前四块为成员工作区、公共区、任务看板和 `team-week-view`（标题「团队时间线」）。`.obsidian/plugins/carrot-home/top-area.json` 刻意跟踪。不要用旧版默认设置覆盖。

## 团队自写的 DSH 插件

`tools/dsh/obsidian-note/`（Obsidian 笔记卡，v0.2.0，作者 Q）是 DSH 的 host + client 组合插件，随仓库分享。它不属于 Obsidian 社区插件，也不要从同名 npm 包安装；安装与用法见该目录的 [README.md](../tools/dsh/obsidian-note/README.md)。
