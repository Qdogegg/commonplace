# 文献库

每篇论文一个目录，目录名使用稳定的 Zotero Better BibTeX citekey；卡片文件名使用题目的中文译名（可直接在 Obsidian 文件列表里区分），citekey 不变：

```text
literature/
└─ zhang2025-catalyst/
   ├─ paper.pdf
   └─ 示例论文的中文题名.md
```

- `paper.pdf` 是阅读与核对用的归档文件，走 Git LFS。当前仓库为**公开仓库**：只保存允许公开再分发的版本（开放许可、作者自制预印本或已获授权），否则只在课题组受控存储中保存阅读件，仓库内只留引用卡片；遵守出版方许可与学校规定。
- 中文译名 Markdown 文件是仓库中的知识卡片，模板见 [`_meta/templates/paper.md`](../_meta/templates/paper.md)。AI 默认读取卡片，需要核对时再读 PDF 指定页。
- 全库的引用元数据最终由 Zotero + Better BibTeX 导出到 [`references.bib`](../references.bib)。当前文件中的 17 条是导入时根据 Crossref/arXiv/PDF 元数据建立的临时条目；接入 Zotero 后可用 Better BibTeX 导出替换，但必须保持 citekey 不变。citekey、目录名、卡片里的 `citekey` 三者保持一致。
- Zotero 只是阅读器与高亮工具；其数据库不提交到 Git。高亮可由 Zotero Integration 导出为素材，但事实与结论要写进论文卡片并标页码/图号。

## 当前已导入

> 表中题名是为方便中文阅读而翻译的**非官方译名**；英文原题保存在每张卡片的 `original_title`、正文的「英文原题」行和 `references.bib` 中，正式引用请使用原文题名。

文献库现有 **17 篇论文、17 个 citekey 目录、18 个 PDF**。2026-12-24 从旧库的 `01 Sources/Papers` 文件夹导入了 17 个有效 PDF（忽略 macOS 的 `._*` 资源文件和 `.gitkeep`），整理为 16 篇论文；其中 Tensegrity 论文的正文（accepted manuscript）和 supplementary information 合在同一目录。2026-12-25 又导入了 *A detachable crawling robotic hand*（Nature Communications，DOI `10.1038/s41467-025-67675-8`）。工作区根目录的 *Hierarchical control and learning of a foraging CyberOctopus* PDF 与库内 `shih2023-cyberoctopus/paper.pdf` 的 SHA-256 相同，因此没有重复导入。PDF 均与源文件逐一校验 SHA-256，引用信息来自 PDF/Crossref/arXiv 并在 `references.bib` 建立临时条目。初始 `state` 均为 `queued`。

| Citekey / 论文卡片 | 中文题名 | 年份 · 出处 |
| --- | --- | --- |
| [alsabouni2018-smart-metamaterial](alsabouni2018-smart-metamaterial/基于单纯形张拉整体模式的智能超材料.md) | 基于单纯形张拉整体模式的智能超材料 | 2018 · Materials |
| [bhatia2021-evolution-gym](bhatia2021-evolution-gym/Evolution%20Gym：面向软体机器人进化的大规模基准.md) | Evolution Gym：面向软体机器人进化的大规模基准 | 2021 · NeurIPS |
| [dewi2026-craft](dewi2026-craft/CRAFT：面向任务定制连续体机器人的%203D%20打印模块化设计库.md) | CRAFT：面向任务定制连续体机器人的 3D 打印模块化设计库 | 2026 · npj Robotics |
| [feizi2026-few-shot-pinn](feizi2026-few-shot-pinn/面向同心管机器人形状重建的小样本物理信息神经网络.md) | 面向同心管机器人形状重建的小样本物理信息神经网络 | 2026 · arXiv |
| [gao2026-detachable-hand](gao2026-detachable-hand/一种可拆卸的爬行机械手.md) | 一种可拆卸的爬行机械手 | 2026 · Nature Communications |
| [hornby2001-body-brain](hornby2001-body-brain/以%20L%20系统为生成编码的身体—大脑协同进化.md) | 以 L 系统为生成编码的身体—大脑协同进化 | 2001 · GECCO |
| [huang2025-fractal-gripper](huang2025-fractal-gripper/一种用于几何自适应操作的可切换模式分形夹爪.md) | 一种用于几何自适应操作的可切换模式分形夹爪 | 2025 · Scientific Reports |
| [margolis2022-walk-these-ways](margolis2022-walk-these-ways/Walk%20These%20Ways：通过行为多样性调节机器人控制以提升泛化能力.md) | Walk These Ways：通过行为多样性调节机器人控制以提升泛化能力 | 2022 · CoRL |
| [morphogen2026](morphogen2026/MorphoGen：利用大语言模型演化机器人形态.md) | MorphoGen：利用大语言模型演化机器人形态 | 2026 · ICLR（在审，匿名） |
| [qiu2025-robomorph](qiu2025-robomorph/RoboMorph：利用大语言模型演化机器人形态.md) | RoboMorph：利用大语言模型演化机器人形态 | 2025 · ICLR Workshop |
| [rao2021-tendon-driven](rao2021-tendon-driven/如何为腱驱动连续体机器人建模并基准评估建模性能.md) | 如何为腱驱动连续体机器人建模并基准评估建模性能 | 2021 · Frontiers in Robotics and AI |
| [saikot2026-tensegrity](saikot2026-tensegrity/张拉整体连续体机器人实现面向协作行为的任务自适应形态.md) | 张拉整体连续体机器人实现面向协作行为的任务自适应形态（正文 + SI） | 2026 · Nature Machine Intelligence |
| [shentu2026-rigid-body-simulators](shentu2026-rigid-body-simulators/刚体仿真器会梦见软体机器人吗？面向腱驱动连续体机器人的接触丰富操作学习.md) | 刚体仿真器会梦见软体机器人吗？面向腱驱动连续体机器人的接触丰富操作学习 | 2026 · arXiv |
| [shih2023-cyberoctopus](shih2023-cyberoctopus/觅食%20CyberOctopus%20的分层控制与学习.md) | 觅食 CyberOctopus 的分层控制与学习 | 2023 · arXiv |
| [sobolev2023-trajectoids](sobolev2023-trajectoids/成形为沿期望路径滚动的实体轨迹体.md) | 成形为沿期望路径滚动的实体轨迹体 | 2023 · Nature |
| [wu2025-untethered-microrobot](wu2025-untethered-microrobot/单执行器驱动的无缆软体微型机器人实现敏捷导航.md) | 单执行器驱动的无缆软体微型机器人实现敏捷导航 | 2025 · Nature Communications |
| [zakka2025-mujoco-playground](zakka2025-mujoco-playground/MuJoCo%20训练场.md) | MuJoCo 训练场 | 2025 · arXiv |

2026-12-27：16 篇初始为 `queued` 的论文卡片已逐篇对照本地 PDF 正文补入 AI 精读草稿，补齐「研究问题 / 方法 / 关键证据（页码与图号）/ 局限与不确定性」，并把 `state` 改为 `reading`。这些仍是 AI 草稿、待人工复核；「对我们项目的可检验启发」和「下一步」留空，由成员本人填写。`gao2026-detachable-hand` 另有从 `ai/team-home` 移植的草稿，本次未改。后续阅读时请更新 `state`，并把关键结论链接到项目笔记。
