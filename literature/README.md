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
- 全库的引用元数据最终由 Zotero + Better BibTeX 导出到 [`references.bib`](../references.bib)。当前文件中的 33 条是导入时根据 Crossref/arXiv/PDF 或作者项目页 元数据建立的临时条目；接入 Zotero 后可用 Better BibTeX 导出替换，但必须保持 citekey 不变。citekey、目录名、卡片里的 `citekey` 三者保持一致。
- Zotero 只是阅读器与高亮工具；其数据库不提交到 Git。高亮可由 Zotero Integration 导出为素材，但事实与结论要写进论文卡片并标页码/图号。

- 仅存引用时设 `pdf_access: external`，须有 DOI 或 arXiv 编号和相应的原文链接。无上述编号的硕士论文须注明 `publication_type: mastersthesis`，并在 `source_url` 和正文中链接作者提供引用信息的页面。

## 当前已导入

> 表中题名是为方便中文阅读而翻译的**非官方译名**；英文原题保存在每张卡片的 `original_title`、正文的「英文原题」行和 `references.bib` 中，正式引用请使用原文题名。

文献库现有 **33 篇论文，其中 17 篇附归档文件，16 篇仅收录引用和原文入口**。2026-12-24 从旧库的 `01 Sources/Papers` 文件夹导入了 17 个有效 PDF（忽略 macOS 的 `._*` 资源文件和 `.gitkeep`），整理为 16 篇论文；其中 Tensegrity 论文的正文（accepted manuscript）和 supplementary information 合在同一目录。2026-12-25 又导入了 *A detachable crawling robotic hand*（Nature Communications，DOI `10.1038/s41467-025-67675-8`）。工作区根目录的 *Hierarchical control and learning of a foraging CyberOctopus* PDF 与库内 `shih2023-cyberoctopus/paper.pdf` 的 SHA-256 相同，因此没有重复导入。PDF 均与源文件逐一校验 SHA-256，引用信息来自 PDF/Crossref/arXiv 并在 `references.bib` 建立临时条目。初始 `state` 均为 `queued`。

概括为 AI 初稿，待人工复核。末列标注阅读版本的 PDF 页码。仅收录引用的条目链接到出版页或预印本，版本间页码可能不同。

| 论文卡片 | 中文题名 | 年份 · 出处 | 一句话概括 | 代表图与来源 |
| --- | --- | --- | --- | --- |
| [alsabouni2018-smart-metamaterial](alsabouni2018-smart-metamaterial/基于单纯形张拉整体模式的智能超材料.md) | 基于单纯形张拉整体模式的智能超材料 | 2018 · Materials | 调节张拉整体单元的预应力，可以改变超材料的整体刚度。 | [第 3 页](alsabouni2018-smart-metamaterial/paper.pdf#page=3) |
| [bhatia2021-evolution-gym](bhatia2021-evolution-gym/Evolution%20Gym：面向软体机器人进化的大规模基准.md) | Evolution Gym：面向软体机器人进化的大规模基准 | 2021 · NeurIPS | Evolution Gym 用同一组任务比较软体机器人的形态与控制策略。 | [第 3 页](bhatia2021-evolution-gym/paper.pdf#page=3) |
| [cianchetti2015-octopus](cianchetti2015-octopus/水下仿生运动与抓取：八臂软体章鱼机器人.md) | 水下仿生运动与抓取：八臂软体章鱼机器人 | 2015 · Bioinspiration & Biomimetics | 八条软臂分工协作，前臂抓取，其余腕臂主要负责水下行走。 | [第 4 页](https://doi.org/10.1088/1748-3190/10/3/035003) |
| [dewi2026-craft](dewi2026-craft/CRAFT：面向任务定制连续体机器人的%203D%20打印模块化设计库.md) | CRAFT：面向任务定制连续体机器人的 3D 打印模块化设计库 | 2026 · npj Robotics | CRAFT 用六种可互换的打印模块拼装适合不同任务的连续体机械臂。 | [第 3 页](dewi2026-craft/paper.pdf#page=3) |
| [farhadi2025-origami-crawlers](farhadi2025-origami-crawlers/折纸爬行器：利用单个折纸顶点沿复杂路径导航.md) | 折纸爬行器：利用单个折纸顶点沿复杂路径导航 | 2025 · Advanced Materials | 爬行器利用单个折纸顶点的折叠动作转向，沿复杂路径移动。 | [第 2 页](https://doi.org/10.1002/adma.202502293) |
| [feizi2026-few-shot-pinn](feizi2026-few-shot-pinn/面向同心管机器人形状重建的小样本物理信息神经网络.md) | 面向同心管机器人形状重建的小样本物理信息神经网络 | 2026 · arXiv | 研究者把杆力学方程嵌入神经网络，用少量观测重建同心管机器人的形状。 | [第 4 页](feizi2026-few-shot-pinn/paper.pdf#page=4) |
| [feng2025-where-bot](feng2025-where-bot/WHERE-Bot：可全向移动的无轮螺旋环外翻机器人.md) | WHERE-Bot：可全向移动的无轮螺旋环外翻机器人 | 2025 · IEEE RoboSoft | WHERE-Bot 让螺旋环向外翻转，在没有车轮的情况下向不同方向移动。 | [第 1 页](https://doi.org/10.1109/RoboSoft63089.2025.11020899) |
| [gao2026-detachable-hand](gao2026-detachable-hand/一种可拆卸的爬行机械手.md) | 一种可拆卸的爬行机械手 | 2026 · Nature Communications | 可翻转的手指既能抓取，也能让机械手脱离机械臂后自行爬行。 | [第 2 页](gao2026-detachable-hand/paper.pdf#page=2) |
| [guo2026-humanoiddojo](guo2026-humanoiddojo/HumanoidDojo：面向全身协调与长时任务的人形机器人移动操作综合基准.md) | HumanoidDojo：面向全身协调与长时任务的人形机器人移动操作综合基准 | 2026 · arXiv | HumanoidDojo 用连续多步任务检验人形机器人能否边移动边协调全身操作。 | [第 1 页](https://arxiv.org/abs/2612.11989) |
| [hornby2001-body-brain](hornby2001-body-brain/以%20L%20系统为生成编码的身体—大脑协同进化.md) | 以 L 系统为生成编码的身体—大脑协同进化 | 2001 · GECCO | 研究者用同一套生长规则共同演化机器人的身体和控制器。 | [第 3 页](hornby2001-body-brain/paper.pdf#page=3) |
| [huang2025-elephant-grasping](huang2025-elephant-grasping/螺旋抓取：通过刚柔机器人协同复现大象的动作.md) | 螺旋抓取：通过刚柔机器人协同复现大象的动作 | 2025 · npj Robotics | 刚性臂负责定位定向，柔性臂像象鼻一样弯曲扭转并包住物体。 | [第 2 页](https://doi.org/10.1038/s44182-025-00038-z) |
| [huang2025-fractal-gripper](huang2025-fractal-gripper/一种用于几何自适应操作的可切换模式分形夹爪.md) | 一种用于几何自适应操作的可切换模式分形夹爪 | 2025 · Scientific Reports | 分形夹爪利用多级杠杆切换抓取模式，让指端贴合不同轮廓。 | [第 4 页](huang2025-fractal-gripper/paper.pdf#page=4) |
| [huang2026-ar-grasping](huang2026-ar-grasping/刚柔机器人协同下的增强现实抓取物理人机交互.md) | 刚柔机器人协同下的增强现实抓取物理人机交互 | 2026 · 2026 IEEE 9th International Conference on Soft Robotics (RoboSoft) | 操作者在增强现实中预演软臂抓取，再让真实机械臂执行。 | [第 1 页](https://doi.org/10.1109/RoboSoft67810.2026.11522919) |
| [liu2026-self-rolling](liu2026-self-rolling/液晶弹性体拉索驱动的抗跌落与轨迹自适应滚动机器人.md) | 液晶弹性体拉索驱动的抗跌落与轨迹自适应滚动机器人 | 2026 · Device | 据阅读笔记，液晶弹性体拉索收缩会改变机器人的支撑姿态并驱动滚动（待核）。 | [待核原文](https://doi.org/10.1016/j.device.2026.101225) |
| [margolis2022-walk-these-ways](margolis2022-walk-these-ways/Walk%20These%20Ways：通过行为多样性调节机器人控制以提升泛化能力.md) | Walk These Ways：通过行为多样性调节机器人控制以提升泛化能力 | 2022 · CoRL | 一个四足运动策略可切换多种步态以适应不同地形。 | [第 1 页](margolis2022-walk-these-ways/paper.pdf#page=1) |
| [martins2026-spirob-pressure](martins2026-spirob-pressure/面向精细操作的%20SpiRob%20软夹爪形变与压力场表征.md) | 面向精细操作的 SpiRob 软夹爪形变与压力场表征 | 2026 · Engineering Proceedings | 研究者用内置测力元件的圆柱体估算 SpiRob 包绕抓取时各方向的接触压力。 | [第 7 页](https://doi.org/10.3390/engproc2026145009) |
| [morphogen2026](morphogen2026/MorphoGen：利用大语言模型演化机器人形态.md) | MorphoGen：利用大语言模型演化机器人形态 | 2026 · ICLR（在审，匿名） | MorphoGen 让语言模型反复改写机器人结构代码，搜索新形态。 | [第 5 页](morphogen2026/paper.pdf#page=5) |
| [mu2023-spiral-robots](mu2023-spiral-robots/螺旋形快速移动软体机器人.md) | 螺旋形快速移动软体机器人 | 2023 · Advanced Functional Materials | 改变压电驱动的共振频率，可让阿基米德螺旋机器人前进或后退。 | [第 3 页](https://doi.org/10.1002/adfm.202300516) |
| [park2025-folding-sheet](park2025-folding-sheet/现场可编程机器人折叠薄片.md) | 现场可编程机器人折叠薄片 | 2025 · Nature Communications | 同一张机器人薄片通过改变局部折叠顺序，切换爬行、步行等动作。 | [第 2 页](https://doi.org/10.1038/s41467-025-61838-3) |
| [qiu2025-robomorph](qiu2025-robomorph/RoboMorph：利用大语言模型演化机器人形态.md) | RoboMorph：利用大语言模型演化机器人形态 | 2025 · ICLR Workshop | RoboMorph 用语法描述模块连接，再用语言模型和进化算法改进构型。 | [第 5 页](qiu2025-robomorph/paper.pdf#page=5) |
| [rao2021-tendon-driven](rao2021-tendon-driven/如何为腱驱动连续体机器人建模并基准评估建模性能.md) | 如何为腱驱动连续体机器人建模并基准评估建模性能 | 2021 · Frontiers in Robotics and AI | 作者用相同算例比较多种腱驱动连续体机械臂模型的预测表现。 | [第 2 页](rao2021-tendon-driven/paper.pdf#page=2) |
| [rumi2026](rumi2026/传感器与执行器受限条件下低成本舵机四足机器人的仿真到实机策略迁移.md) | 传感器与执行器受限条件下低成本舵机四足机器人的仿真到实机策略迁移 | 2026 · IIT Jodhpur 硕士论文 | Rumi 用带载舵机辨识校准仿真模型，将四足行走与起身策略部署到树莓派。 | [项目页 · 全文待核](https://vishcomestrue.github.io/rumi-open-source-quadruped/#build) |
| [saikot2026-tensegrity](saikot2026-tensegrity/张拉整体连续体机器人实现面向协作行为的任务自适应形态.md) | 张拉整体连续体机器人实现面向协作行为的任务自适应形态（正文 + SI） | 2026 · Nature Machine Intelligence | 张拉整体模块通过爪式连接器组合成适合不同协作任务的形态。 | [第 3 页](saikot2026-tensegrity/paper.pdf#page=3) |
| [sanin-villa2026-predictive-gripper](sanin-villa2026-predictive-gripper/对数螺旋软夹爪的接触感知预测控制：面向控制的降阶数值研究.md) | 对数螺旋软夹爪的接触感知预测控制：面向控制的降阶数值研究 | 2026 · Robotics | 研究者在降阶数值模型中测试同时预测夹爪形状与接触力的控制器。 | [第 4 页](https://doi.org/10.3390/robotics15080153) |
| [shentu2026-rigid-body-simulators](shentu2026-rigid-body-simulators/刚体仿真器会梦见软体机器人吗？面向腱驱动连续体机器人的接触丰富操作学习.md) | 刚体仿真器会梦见软体机器人吗？面向腱驱动连续体机器人的接触丰富操作学习 | 2026 · arXiv | 研究者在 MuJoCo 中把连续软臂离散成刚体单元，用于学习接触操作。 | [第 1 页](shentu2026-rigid-body-simulators/paper.pdf#page=1) |
| [shih2023-cyberoctopus](shih2023-cyberoctopus/觅食%20CyberOctopus%20的分层控制与学习.md) | 觅食 CyberOctopus 的分层控制与学习 | 2023 · arXiv | 虚拟章鱼用高层决策分配觅食动作，再由各条软臂的局部反馈协调执行。 | [第 3 页](shih2023-cyberoctopus/paper.pdf#page=3) |
| [sobolev2023-trajectoids](sobolev2023-trajectoids/成形为沿期望路径滚动的实体轨迹体.md) | 成形为沿期望路径滚动的实体轨迹体 | 2023 · Nature | 从目标路径反推刚体外形，让物体靠自身形状沿指定路线滚动。 | [第 2 页](sobolev2023-trajectoids/paper.pdf#page=2) |
| [tirado2025-kirigami-skin](tirado2025-kirigami-skin/带剪纸表皮的多模态无肢爬行软机器人.md) | 带剪纸表皮的多模态无肢爬行软机器人 | 2025 · Cyborg and Bionic Systems | 无肢软机器人利用剪纸表皮与地面的定向摩擦切换爬行方式。 | [第 3 页](https://doi.org/10.34133/cbsystems.0301) |
| [tong2026-elastic-helices](tong2026-elastic-helices/通过几何调控弹性螺旋的失稳路径实现快速高效的机器人运动.md) | 通过几何调控弹性螺旋的失稳路径实现快速高效的机器人运动 | 2026 · Science Advances | 螺旋几何与加载方式共同决定弹性杆会连续屈曲还是突然跳变，后者可用于快速移动。 | [第 2 页](https://doi.org/10.1126/sciadv.aeh2779) |
| [wang2025-spirobs](wang2025-spirobs/SpiRobs：用于跨尺度多样化抓取的对数螺旋机器人.md) | SpiRobs：用于跨尺度多样化抓取的对数螺旋机器人 | 2025 · Device | SpiRobs 用拉索卷起按对数螺旋排列的分段软臂，包住不同尺寸的物体。 | [第 4 页](https://doi.org/10.1016/j.device.2024.100646) |
| [wu2025-untethered-microrobot](wu2025-untethered-microrobot/单执行器驱动的无缆软体微型机器人实现敏捷导航.md) | 单执行器驱动的无缆软体微型机器人实现敏捷导航 | 2025 · Nature Communications | 微型软机器人用单个执行器改变腿部行程，实现多方向无缆移动。 | [第 2 页](wu2025-untethered-microrobot/paper.pdf#page=2) |
| [zakka2025-mujoco-playground](zakka2025-mujoco-playground/MuJoCo%20训练场.md) | MuJoCo 训练场 | 2025 · arXiv | MuJoCo Playground 把多类机器人的仿真和策略训练放进同一套框架。 | [第 1 页](zakka2025-mujoco-playground/paper.pdf#page=1) |
| [zhu2026-locoman](zhu2026-locoman/LocoMan：人形机器人全身移动操作的大规模数据集与基准.md) | LocoMan：人形机器人全身移动操作的大规模数据集与基准 | 2026 · arXiv | LocoMan 用 121 项任务评测人形机器人如何协调下肢移动与上肢操作。 | [第 1 页](https://arxiv.org/abs/2612.01678) |

2026-12-27：16 篇初始为 `queued` 的论文卡片已逐篇对照本地 PDF 正文补入 AI 精读草稿，补齐「研究问题 / 方法 / 关键证据（页码与图号）/ 局限与不确定性」，并把 `state` 改为 `reading`。这些仍是 AI 草稿、待人工复核；「对我们项目的可检验启发」和「下一步」留空，由成员本人填写。`gao2026-detachable-hand` 另有从 `ai/team-home` 移植的草稿，本次未改。后续阅读时请更新 `state`，并把关键结论链接到项目笔记。
