# 插件与版本记录

插件属于工具，不是知识事实源。插件二进制放在 `.obsidian/plugins/`，不纳入 Git；此文件记录可复现的版本。新成员可按下面版本手动安装，再启用对应社区插件。

| 插件 | 固定版本 | 用途 | 来源 |
| --- | --- | --- | --- |
| Carrot Home | 2.2.4 | Obsidian 首页；提供任务看板入口 | https://github.com/carrot-tree/carrot-home/releases/tag/2.2.4 |
| TaskNotes | **4.13.1（固定）** | 任务 Markdown + YAML 数据源；看板、日历、番茄钟 | https://github.com/callumalpass/tasknotes/releases/tag/4.13.1 |
| Git | 2.45.0 | 在 Obsidian 内提交与同步 Git（配置好远端后使用） | https://github.com/Vinzent03/obsidian-git/releases/tag/2.45.0 |

**兼容性注意：**

- Carrot Home 2.2.4 的说明明确写明其任务看板/番茄钟与 **TaskNotes 4.13.1** 验证，其他 TaskNotes 版本“需另行验证”。截至 2026-12-24，TaskNotes 最新稳定版为 5.2.0，其设置和内部接口有较大变化；在验证前不要把 TaskNotes 升级到 5.x。若误升级，用上表的 4.13.1 附件覆盖 `.obsidian/plugins/tasknotes/` 的 `main.js`、`manifest.json`、`styles.css` 并重载。
- Carrot Home 的“项目甘特图”卡片还需要独立插件 Carrot Gantt（通过 BRAT 安装 `carrot-tree/carrot-gantt`），本次未安装；首页该卡片会提示缺少依赖。任务看板不需要 Carrot Gantt。需要项目甘特图时再安装，不需要时可在首页布局编辑中移除该卡片。
- **运行验证（2026-12-24）：** 在 Obsidian 1.15.1 + Carrot Home 2.2.4 + TaskNotes 4.13.1 下，通过 Carrot Home 的“＋”成功新建临时任务（`tasks/2612241adz.md`，看板从 0 项变为 1 项，列“待办”）；随后删除该测试任务，看板回到 0 项。TaskNotes 自动补全了 `data.json` 的默认设置；生成的 `dateCreated` 为当前时间、`scheduled` 为当天、`tags` 为 `task`。
- Carrot Home 首次全新安装会生成 `Carrot Home 示例/` 的虚构示例；本库通过预置 `data.json` 跳过了示例注入。TaskNotes 的入门笔记和默认 `.base` 视图也已关闭自动生成。
- **字段冲突（实测）：** Carrot Home 2.2.4 的任务看板把任何带 `status` frontmatter 的笔记都显示成任务，即使它没有 TaskNotes 的 `task` 标签。因此手写笔记的生命周期字段统一用 `state`，`status` 只留给 `tasks/` 中的 TaskNotes 任务。
- TaskNotes 的更新检查已关闭，避免在 Carrot Home 尚未验证新版本时误升级。

**手动安装位置：** 把每个插件的 `main.js`、`manifest.json`、`styles.css` 放入 `.obsidian/plugins/<plugin-id>/`（Carrot Home 为 `carrot-home`，TaskNotes 为 `tasknotes`，Git 为 `obsidian-git`），然后在 Obsidian 的社区插件中启用。库内的 `community-plugins.json` 和插件 `data.json` 已保存启用列表与初始配置。

**Carrot Home 2.2.4 附件 SHA-256（与 GitHub Release 资产一致）：**

- `main.js`: `595c702aae065c116a9c0f6a68e3285b31647f380924d16fb40f2418a651b479`
- `manifest.json`: `74793279569720ea5f22bff7e3bef604efa1b714e5181a01ab532aa011739c9c`
- `styles.css`: `06ef27a27dbce1825294d2661a0c45233d6bed2c742b843e77e1fca08b12ea49`

**TaskNotes 4.13.1 附件 SHA-256：**

- `main.js`: `ac2fb973e920a3fe0de78a6e04024a8fc70f7b014b16e992c408ce41a583b4cb`
- `manifest.json`: `1bd0f6aaf70255ef452fda9461fa9aba60b405501d21213a7ae0c313aaf1fa5a`
- `styles.css`: `1337f122ce4c901fe9eb906bd7a6d1355a14554cd03a503c8619ea169411194f`

**Obsidian Git 2.45.0 附件 SHA-256：**

- `main.js`: `5254eb00e0340bc51040ec35d90bdbb56b0a838d32d107bd259ca9d6a89cefd7`
- `manifest.json`: `7b2ad18cbd77e197b983e643a1d85052ed831e672259805a65d646f35748e2e3`
- `styles.css`: `fba5d58915b034f9a16662c75ebea8ee1df1ba1d4441af0b022981d59827bb36`
