# 文献库

每篇论文一个目录，目录名使用稳定的 Zotero Better BibTeX citekey：

```text
literature/
└─ zhang2025-catalyst/
   ├─ paper.pdf
   └─ zhang2025-catalyst.md
```

- `paper.pdf` 是阅读与核对用的归档文件，走 Git LFS。当前仓库为**公开仓库**：只保存允许公开再分发的版本（开放许可、作者自制预印本或已获授权），否则只在课题组受控存储中保存阅读件，仓库内只留引用卡片；遵守出版方许可与学校规定。
- `zhang2025-catalyst.md` 是仓库中的知识卡片，模板见 [`_meta/templates/paper.md`](../_meta/templates/paper.md)。AI 默认读取卡片，需要核对时再读 PDF 指定页。
- 全库的引用元数据最终由 Zotero + Better BibTeX 导出到 [`references.bib`](../references.bib)。当前文件中的 17 条是导入时根据 Crossref/arXiv/PDF 元数据建立的临时条目；接入 Zotero 后可用 Better BibTeX 导出替换，但必须保持 citekey 不变。citekey、目录名、卡片里的 `citekey` 三者保持一致。
- Zotero 只是阅读器与高亮工具；其数据库不提交到 Git。高亮可由 Zotero Integration 导出为素材，但事实与结论要写进论文卡片并标页码/图号。

## 当前已导入

文献库现有 **17 篇论文、17 个 citekey 目录、18 个 PDF**。2026-12-24 从旧库的 `01 Sources/Papers` 文件夹导入了 17 个有效 PDF（忽略 macOS 的 `._*` 资源文件和 `.gitkeep`），整理为 16 篇论文；其中 Tensegrity 论文的正文（accepted manuscript）和 supplementary information 合在同一目录。2026-12-25 又导入了 *A detachable crawling robotic hand*（Nature Communications，DOI `10.1038/s41467-025-67675-8`）。工作区根目录的 *Hierarchical control and learning of a foraging CyberOctopus* PDF 与库内 `shih2023-cyberoctopus/paper.pdf` 的 SHA-256 相同，因此没有重复导入。PDF 均与源文件逐一校验 SHA-256，引用信息来自 PDF/Crossref/arXiv 并在 `references.bib` 建立临时条目。初始 `state` 均为 `queued`。

| Citekey / 论文卡片 | 标题 | 年份 · 出处 |
| --- | --- | --- |
| [alsabouni2018-smart-metamaterial](alsabouni2018-smart-metamaterial/alsabouni2018-smart-metamaterial.md) | Smart Metamaterial Based on the Simplex Tensegrity Pattern | 2018 · Materials |
| [bhatia2021-evolution-gym](bhatia2021-evolution-gym/bhatia2021-evolution-gym.md) | Evolution Gym: A Large-Scale Benchmark for Evolving Soft Robots | 2021 · NeurIPS |
| [dewi2026-craft](dewi2026-craft/dewi2026-craft.md) | CRAFT: a 3D-printed modular design library for task-specific continuum robots | 2026 · npj Robotics |
| [feizi2026-few-shot-pinn](feizi2026-few-shot-pinn/feizi2026-few-shot-pinn.md) | Few-Shot Physics-Informed Neural Network for Shape Reconstruction of Concentric-Tube Robots | 2026 · arXiv |
| [gao2026-detachable-hand](gao2026-detachable-hand/gao2026-detachable-hand.md) | A detachable crawling robotic hand | 2026 · Nature Communications |
| [hornby2001-body-brain](hornby2001-body-brain/hornby2001-body-brain.md) | Body-Brain Co-evolution Using L-systems as a Generative Encoding | 2001 · GECCO |
| [huang2025-fractal-gripper](huang2025-fractal-gripper/huang2025-fractal-gripper.md) | A fractal gripper with switchable mode for geometry adaptive manipulation | 2025 · Scientific Reports |
| [margolis2022-walk-these-ways](margolis2022-walk-these-ways/margolis2022-walk-these-ways.md) | Walk These Ways: Tuning Robot Control for Generalization with Multiplicity of Behavior | 2022 · CoRL |
| [morphogen2026](morphogen2026/morphogen2026.md) | MorphoGen: Evolving Robot Morphologies with Large Language Models | 2026 · ICLR（在审，匿名） |
| [qiu2025-robomorph](qiu2025-robomorph/qiu2025-robomorph.md) | RoboMorph: Evolving Robot Morphology using Large Language Models | 2025 · ICLR Workshop |
| [rao2021-tendon-driven](rao2021-tendon-driven/rao2021-tendon-driven.md) | How to Model Tendon-Driven Continuum Robots and Benchmark Modelling Performance | 2021 · Frontiers in Robotics and AI |
| [saikot2026-tensegrity](saikot2026-tensegrity/saikot2026-tensegrity.md) | Tensegrity continuum robots enable task-adaptive morphologies for cooperative behaviours（正文 + SI） | 2026 · Nature Machine Intelligence |
| [shentu2026-rigid-body-simulators](shentu2026-rigid-body-simulators/shentu2026-rigid-body-simulators.md) | Do Rigid-Body Simulators Dream of Soft Robots? Learning Contact-Rich Manipulation for Tendon-Driven Continuum Robots | 2026 · arXiv |
| [shih2023-cyberoctopus](shih2023-cyberoctopus/shih2023-cyberoctopus.md) | Hierarchical control and learning of a foraging CyberOctopus | 2023 · arXiv |
| [sobolev2023-trajectoids](sobolev2023-trajectoids/sobolev2023-trajectoids.md) | Solid-body trajectoids shaped to roll along desired pathways | 2023 · Nature |
| [wu2025-untethered-microrobot](wu2025-untethered-microrobot/wu2025-untethered-microrobot.md) | Untethered soft microrobot driven by a single actuator for agile navigations | 2025 · Nature Communications |
| [zakka2025-mujoco-playground](zakka2025-mujoco-playground/zakka2025-mujoco-playground.md) | MuJoCo Playground | 2025 · arXiv |

导入卡片的「一句话贡献」是按摘要整理的初稿，尚未逐条核对正文；`state: queued` 表示仓库内尚未完成精读和证据核验。后续阅读时请更新 `state`、补全方法/证据/局限，并在需要时把关键结论链接到项目笔记。
