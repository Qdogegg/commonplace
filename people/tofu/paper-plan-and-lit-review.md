---
id: 838c8791-656e-4d5e-ab7f-beda30510574
title: 论文
type: note
state: active
owner: tofu
project: thesis
created: 2026-11-30
updated: 2026-12-25
tags:
- 机器人设计
- 形态优化
- 强化学习
- 仿真与sim-to-real
- 软体机器人
- 末端执行器
- 生成式编码
- 模块化设计
- 连续体机器人
- 单驱动与欠驱动
- 微纳机器人
- 压电驱动
- 仿生机器人
- 滚动运动
- 几何与拓扑
- 张拉整体
- 力学超材料
- 模块化重构
- 接触操作
- 分层控制
- 多臂协调
- 物理信息神经网络
- 形状重建
start_date: 2026-12-01
sources:
- bhatia2021-evolution-gym
- margolis2022-walk-these-ways
- qiu2025-robomorph
- morphogen2026
- zakka2025-mujoco-playground
- huang2025-fractal-gripper
- dewi2026-craft
- rao2021-tendon-driven
- hornby2001-body-brain
- wu2025-untethered-microrobot
- sobolev2023-trajectoids
- saikot2026-tensegrity
- alsabouni2018-smart-metamaterial
- shentu2026-rigid-body-simulators
- shih2023-cyberoctopus
- feizi2026-few-shot-pinn
---


## 目标与成功标准

该原型能够在仿真环境中实现多种任务，且符合物理世界要求，有望实现学生真机实验室制作。

## 当前进展
- [x] 文献+项目写作1.0
- [x] 讨论、调整与后续开发
- [x] 找到了工作原点（预紧+重力作用下的实际静止状态）
- [ ] 能指挥变形
- [ ] 整机自由，地面接触，支持机器人滚动
- [ ] 触手协同变形驱动滚动


## 文献清单与阅读要点（AI 整理）

> 以下为十七篇文献的定位、方法与结论摘要，均据原文整理，页码指 PDF 页码。按“评测基准 → 控制泛化 → LLM 形态搜索 → 仿真基础设施 → 硬件执行”排列；第 7 篇是模块化硬件库，第 8 篇是腱驱动连续体机器人的建模基准，第 9 篇是单驱动器无缆微机器人（欠驱动硬件路线与模态选型方法），第 10 篇是“给定路径反求实体外形”的被动滚动体（轨迹即形态的几何极端），第 11 篇是更早的生成式编码源头，单列在最后，与拆分出去的「分形机器人研究构想」直接衔接。第 12–14 篇回到张拉整体（tensegrity）本体：TeCoBot 给出可堆叠、可对接的连续体硬件，后两篇用连续体模型讨论模块自应力/索杆刚度比与等效模量、泊松比之间的关系；第 15 篇把腱驱动连续体机器人放进 MuJoCo，补上接触丰富的仿真到实机通路。第 16–17 篇补控制与建模两端：CyberOctopus 用“高层 RL + 低层 NN-ES + 局部反射”控制多条 Cosserat 软臂并做觅食学习，Cosserat PINN 把 Cosserat 杆方程嵌入神经网络、用少量观测重建同心管机器人的全状态形状。与文件原顺序不同。

### 1. Evolution Gym：软体机器人协同设计的评测基准

Bhatia, Jackson, Tian, Xu, Matusik（MIT CSAIL）· NeurIPS 2021 · [原文 PDF](../../literature/bhatia2021-evolution-gym/paper.pdf) · [§3 形态与任务](../../literature/bhatia2021-evolution-gym/paper.pdf#page=3) · [§5 结果](../../literature/bhatia2021-evolution-gym/paper.pdf#page=7)

- **做了什么**：首个面向软体机器人“形态 + 控制”联合优化的大规模基准，用来填补协同设计（co-design）缺少统一评测的空白。
- **怎么做的**：机器人由 soft / rigid / 水平 actuator / 垂直 actuator 体素组成（材料矩阵 + 连接表，单机器人不足 100 个体素）；2D 质量-弹簧物理引擎（C++，辛 RK-4 积分、罚函数摩擦接触），Python 接口仿 OpenAI Gym；30+ 个任务，文中展示 10 个并分 easy / medium / hard，覆盖平地行走、绳桥、上台阶、攀墙、越坑，以及搬运、投掷、推梁、接物、举升。
- **结果**：外层用 GA / 批量贝叶斯优化 / CPPN-NEAT 进化结构，内层统一用 PPO 训练控制；GA 总体最好，BO 因高维类别输入叠加 RL 噪声而最差；进化出的机器人常呈类生物形态，简单任务上超过手工设计；最难任务（如 Beam Slider）所有基线均失败。
- **与本项目的关系**：可借用“体素化形态空间 + 任务套件 + 双层优化”的评测框架和难度分级；但它是 2D 软体仿真、不涉及真机，“学生实验室可制造”这一约束需要我们自己补。

#### 我在原文 p.1–2 的批注（AI 整理）

> 共 7 处标注：p.1 下划线 3 处、p.2 高亮 4 处。下面按“动机 → 表示 → 仿真 → 优化”重排；英文为标注处原文（已按句子补全），中文为 AI 转述与解读，若与你的原意有出入请直接改。定位：[p.1](../../literature/bhatia2021-evolution-gym/paper.pdf#page=1)、[p.2](../../literature/bhatia2021-evolution-gym/paper.pdf#page=2)

- **p.1 · 为什么做**（2 处划线）：“while optimal control is well studied …, less attention is placed on finding the optimal robot design. This is mainly because co-optimizing design and control in robotics is characterized as a challenging problem, and more importantly, a comprehensive evaluation benchmark for co-optimization does not exist.”
  - 中文要点：控制优化研究充分，形态设计相对被忽视；协同优化本身困难，且当时缺少统一评测基准——这正是 Evolution Gym 的立项理由。
- **p.1 · 现有方法的上限**（划线）：“all tested algorithms fail to find robots that succeed in our hardest environments.”
  - 中文要点：连论文自己的基线也攻不破最难的环境，说明高维形态空间仍缺有效搜索方法。对本项目：不必以 SOTA 为目标，先做出可复现的“结构-控制”闭环更有价值。
- **p.2 · 形态表示**（高亮）：“The body of each robot in Evolution Gym is composed of various types of primitive building blocks (e.g., soft voxels, rigid voxels, actuator voxels), and the control of the robot includes action signals applied on the actuator voxels.”
  - 中文要点：形态与控制共享同一套离散体素表示，actuator 既是结构也是动作接口。对本项目：可把“材料矩阵 + 连接表”当作基因型，动作维度由 actuator 数量决定，天然支持变长形态。
- **p.2 · 仿真引擎**（高亮）：“a mass-spring dynamics system … with penalty-based frictional contact … Such a light-weight simulator allows the co-design algorithms to significantly reduce the simulation cost.”
  - 中文要点：用轻量质量-弹簧模型换速度，让“外层进化 × 内层 RL”的昂贵循环变得可行。对本项目：仿真选型应先保证评估吞吐，再谈保真度。
- **p.2 · 双层优化**（2 处高亮）：“design optimization methods are served in the outer loop to evolve the physical structures … reinforcement learning algorithms are applied in the inner loop to optimize a controller.”
  - 中文要点：外层进化结构、内层为给定结构训练控制器，二者交替构成 co-design 的标准骨架。对本项目：可作为 pipeline 第一版（如 GA 外层 + PPO 内层），后续再把外层换成 LLM 变异、内层换成 MoB 式控制。

### 2. Walk These Ways：用行为多样性换取泛化

Margolis & Agrawal（MIT Improbable AI Lab）· CoRL 2022 · [原文 PDF](../../literature/margolis2022-walk-these-ways/paper.pdf) · [§3 方法](../../literature/margolis2022-walk-these-ways/paper.pdf#page=4) · [§4 结果](../../literature/margolis2022-walk-these-ways/paper.pdf#page=6)

- **做了什么**：提出 Multiplicity of Behavior（MoB）——训练一个条件策略 π(a|o, c, b)，同一任务下用 8 维行为参数 b 表达不同走法；遇到分布外环境时由人实时调 b，而不必重新设计奖励、重训策略。
- **怎么做的**：任务命令 c 为前向 / 侧向速度与偏航角速度；b 包括四足相位偏移（pronk / trot / bound / pace 及其连续插值）、步频、体高、俯仰、站距、抬脚高度；策略输入 30 步的观测、命令、行为参数、动作与节拍历史；Isaac Gym + PPO，只在平地训练，配合域随机化与系统辨识（约 20 ms 延迟、执行器网络）。
- **结果**：真机 Go1 上可切换步态；人实时调参通过楼梯、厚灌木、22 cm 限高（机身 13 cm）、抗踢；平台地形上 pacing / trotting 的生存时间超过无步态基线；还能优化能耗、搬运投放、60 cm 跳跃与 90 bpm 舞蹈。
- **与本项目的关系**：若原型是“一套硬件、多种任务”，可把“任务命令 + 风格旋钮”作为控制层接口；其 sim-to-real 做法（延迟建模、PD 跟踪、域随机化范围）可直接复用。局限是需要人工调参，且分布内冲刺性能有所下降。

### 3. RoboMorph：用 LLM 按语法生成形态

Qiu, Pałucki, Ciebiera, Fijałkowski, Cygan, Kuciński（华沙大学等）· ICLR 2025 Workshop on Foundation Models in the Wild · [原文 PDF](../../literature/qiu2025-robomorph/paper.pdf) · [§3 方法](../../literature/qiu2025-robomorph/paper.pdf#page=3) · [§4 实验](../../literature/qiu2025-robomorph/paper.pdf#page=6)

- **做了什么**：把形态表示为符合 robot grammar（Zhao et al., 2020）的文本，让 GPT-4o 生成设计，再编译为 MuJoCo XML、训练 RL 控制器、按适应度进化；作者称这是首个把 LLM、进化算法、机器人语法与 RL 控制结合的工作。
- **怎么做的**：系统提示给出语法与构建规则，用户提示要求逐步推理；few-shot 示例取历史最优设计及其推理（best-shot prompting），每代 32 个设计、保留 top-k 回填下一轮提示；MJX 中用 **Brax** SAC 训练 100 万步，适应度取 128 次 rollout 的平均前向速度。
- **结果**：8 seeds × 50 代（约 1600 个设计/seed，约 200 GPU 小时/seed），覆盖 ridged / flat / frozen / beams 四种地形；进化出的形态与地形相符（平地短肢 + 轮、冰面六足低重心、横梁下更矮），在 flat / frozen 上优于 RoboGrammar 的最优设计，ridged 持平。
- **与本项目的关系**：最“可复制”的 LLM 形态设计起点（语法 + 编译 + RL 适应度闭环）；但语法本身限制搜索空间，且每个候选都要 RL 评估，算力门槛高，学生项目宜先做小规模筛选。

### 4. MorphoGen：让 LLM 直接改写 XML

Anonymous（ICLR 2026 在审）· [原文 PDF](../../literature/morphogen2026/paper.pdf) · [§4 方法](../../literature/morphogen2026/paper.pdf#page=4) · [§5 实验](../../literature/morphogen2026/paper.pdf#page=6)

- **做了什么**：把形态设计重构为“代码生成”——以完整 MuJoCo XML 为基因型，由 LLM 做语义化变异与交叉，不再依赖图抽象或预定义的修改动作。
- **怎么做的**：critic LLM 对个体给出文本批评，coding LLM 据此生成子代；用专家 XML 做“结构预训练”以初始化精英个体；适应度分 FC（仅 0.3M 步微调）与 FTC（训练至收敛）两种控制器评估。
- **结果**：在 MuJoCo 的 Hopper、Ant、Swimmer、Gap Crosser 四个环境上对比 NGE / ESS / RGS / T2A / SARD / RoboMorph / RoboMoRe（backbone 为 Qwen3）；FTC 下平均比 SOTA 强化学习基线高 57.5%、多数环境第一，FC 下至少领先 29.5%；生成结构更简洁、关节更少，并自发出现蜘蛛 / 马 / 章鱼状形态；消融显示去掉 critic 平均降 50.5%、去掉精英初始化降 65.7%（Gap 从 5652.7 跌至 866.4）。
- **与本项目的关系**：证明“直接改 XML”可行，且 critic 与精英初始化缺一不可；但自由度越高越难保证可制造性（关节数、驱动方式、装配），需要额外约束或后处理。

### 5. MuJoCo Playground：训练与 sim-to-real 的开源栈

Zakka, Tabanpour, Liao, Haiderbhai, Holt 等（UC Berkeley / Google DeepMind / Toronto / Cambridge）· arXiv 2502.08844, 2025 · [原文 PDF](../../literature/zakka2025-mujoco-playground/paper.pdf) · [§II 环境](../../literature/zakka2025-mujoco-playground/paper.pdf#page=2) · [§IV 结果](../../literature/zakka2025-mujoco-playground/paper.pdf#page=3)

- **做了什么**：基于 MJX（JAX / GPU 版 MuJoCo）与 Madrona 批量渲染的开源机器人学习框架，`pip install playground` 后单 GPU 分钟级训练，目标是把“仿真 → 真机”的迭代压缩到可交互的程度。
- **内容**：DM Control Suite 移植；locomotion 覆盖 Go1、Spot、Barkour、Berkeley Humanoid、H1 / G1、T1、OP3；manipulation 覆盖 LEAP 手、Franka、Aloha；支持状态与像素两种输入，视觉策略可直接端到端训练、无需教师蒸馏。
- **结果**：Go1 的 joystick / handstand / footstand / fall recovery 四策略零样本迁移；三个人形平台零样本行走转向；LEAP 手内方块重定向 10 次试验中位连续旋转 3.5 次；Franka 非抓取旋转 35 次试验成功率中位 100%；像素抓取 12/12 成功（单 4090 训练 10 分钟）。训练吞吐上 Cartpole 约 40.3 万步/秒、Franka 约 3.7 万步/秒。
- **与本项目的关系**：若在 MuJoCo 中做原型验证，这是现成的训练 / 渲染 / 部署栈；但它面向刚性机器人，软体或可变形态支持有限，形态搜索需自己接到 MJX 上。已知局限：JIT 编译慢（1–3 分钟）、接触计算成本随“可能接触数”而非“实际接触数”增长。

Table VI 定义了奖励函数

### 6. 分形夹爪：可切换模式的自适应抓取

Jiaxin Huang, Jian Shen, Yilin Zheng, Yanbo Guo, Zhigong Song（江南大学等）· Scientific Reports 15:14657, 2025 · [原文 PDF](../../literature/huang2025-fractal-gripper/paper.pdf) · [§Methods 结构设计](../../literature/huang2025-fractal-gripper/paper.pdf#page=3) · [§物理抓取测试](../../literature/huang2025-fractal-gripper/paper.pdf#page=15)

- **做了什么**：把 1913 年的 “Fractal Vise” 专利改造成三指分形夹爪——每根手指是 n=2 的二叉分形结构（每指 7 个关节），抓取由单电机 + 丝杠驱动（1 自由度），并可在“抓握（grasping，包络软物）”与“夹持（gripping，对硬物施加对向力）”两种模式间切换。
- **怎么做的**：分形单元互为杠杆、逐级传力；T 型槽 + 弹簧实现自恢复（self-recovery）；丝杠自锁保证断电不松脱；指尖贴 PDMS 柔性层防刮伤；整机 FDM / PLA 打印后螺钉装配，445 g，235.7 × 151.8 × 215.2 mm；理论部分用 Jacobian、势能 Hessian 与 Hertz 接触模型论证平衡抓取的局部柔顺稳定性，实验用 12 通道薄膜压力传感器测指尖力分布。
- **结果**：同样的水瓶抓取，分形指尖的局部压力明显低于同几何的平面指尖（A1：2.13 N vs 4.94 N；A5：0.71 vs 3.54；A9：0.69 vs 3.52），说明接触力被重新分配；可稳定抓取鸡蛋、海螺、葡萄、不同尺寸玩偶等，最小 0.2 g（狗尾草）、最大抓取体积 134.76 cm³、悬挂水瓶负载 865 g（再重即滑移）。
- **与本项目的关系**：这是一条“低成本、桌面 3D 打印、单自由度驱动”的硬件路线，与“学生实验室可制造”高度契合；其被动自适应 + 自恢复 + 自锁的思路，也可反过来约束仿真里的形态与驱动设计。局限：目前是开环遥控，尚未装到机械臂上、也没有触觉闭环，PLA 样机负载上限有限。
无线遥控的开环控制，分别控制驱动模块和模式切换模块，而加入触觉传感器实现闭环抓取仍属于未来工作---这篇论文的局限性，其实正好构成我们的研究切入点

### 7. CRAFT：面向任务定制的模块化连续体机器人库

Puspita Triana Dewi, Chloe Pogue, Chengnan Shentu, Andrea Gotelli, Jessica Burgner-Kahrs（University of Toronto）· npj Robotics 4:45, 2026 · [原文 PDF](../../literature/dewi2026-craft/paper.pdf) · [§Results](../../literature/dewi2026-craft/paper.pdf#page=2) · [§制造与装配](../../literature/dewi2026-craft/paper.pdf#page=9)

- **做了什么**：提出 CRAFT（Continuum Robots with Assorted Flexure-based modules for Task-specific requirements）——一套 3D 打印、柔性铰链式的模块库，用堆叠与替换模块在几分钟内改变腱驱动连续体机器人的刚度与形态，替代“每个任务重设计一台”。
- **怎么做的**：6 种可互换模块（低 / 中 / 高刚度、方向刚度、单向弯曲刚度、可伸长），共享 disk-ring + flexure 设计语言，柔性元件组合不同；FDM（PLA 结构件 + PC 柔性件）或 SLA 一体打印；split-shank rivet 连接、盘缘弧形槽走腱；单模块打印 1–2 h、材料成本不足 1 加元；测得弯曲 / 轴向刚度跨一个数量级以上（低刚度 EI = 0.0024 N·m²、EA = 43.75 N；高刚度 EI = 0.028 N·m²、GJ = 0.38 N·m·rad⁻¹）。
- **结果**：三个样机——816 mm 机翼检测探针把中 / 远端下垂从约 55 mm 降到 33 mm（−41%），检测范围从第三块板扩到第四块板；管道爬行机器人靠可伸长模块蠕动，通过 90° 弯与 30° 坡（直段约 1.2 mm/s、弯段 1.0、坡段 0.53）；22 mm 模块组成的软手，13 次敲蛋成功 12 次、完整分离 11 次（84.6%）。
- **与本项目的关系**：CRAFT 相当于一套“经过表征的 MEU 库”：每种模块有 EI / EA / GJ 与明确的装配接口，可以被 FEG 这类生成语法当作终端字母表来组合；若原型走“模块化 + 可重构”路线，它的模块划分、表征指标与低成本制造流程可直接借用。局限：只有 6 个离散设计点、无逆向设计、疲劳测试有限，三个样机都是概念验证而非优化方案。

### 8. 腱驱动连续体机器人：模型分类与性能基准

Priyanka Rao, Quentin Peyron, Sven Lilge, Jessica Burgner-Kahrs（University of Toronto Mississauga）· Frontiers in Robotics and AI 7:630245, 2021 · [原文 PDF](../../literature/rao2021-tendon-driven/paper.pdf) · [§6 模型对比](../../literature/rao2021-tendon-driven/paper.pdf#page=11) · [§8 结果](../../literature/rao2021-tendon-driven/paper.pdf#page=14)

- **做了什么**：系统梳理腱驱动连续体机器人（TDCR）的静 / 运动学建模方法，按“骨干参数化（distributed / lumped）× 腱路径假设（fully / partially constrained）”分类；用统一形式实现代表模型，在同一台 spacer-disk TDCR 上做精度–耗时基准，并给出选型指南。
- **怎么做的**：比较 CC（常曲率、纯运动学、FC）、CCsub（每子段常曲率、PC）、PRB（伪刚体、PC）、VC（变曲率 / Cosserat rod、FC）与参考模型 VCref（VC + PC，含每个圆盘处的力与力矩边界条件）；两个场景：只加腱力（改变每段圆盘数 n）与加平面 / 横向尖端力（改变骨干刚度）；指标 eP（尖端位置误差，占机器人长度 %）与 eR（姿态角误差）；C++ / Matlab 实现开源。
- **结果**：无外力时，VC 与 VCref 的尖端误差随 n 从 9.12%（n=1）降到 0.16%（n=10）；PRB 最准（n=1 时 ≤ 0.47% / 0.43°）；CC 有解析解、固定 2.7 µs。指南：spacer-disk 机器人优先 VCref / PRB；n > 5 后多数模型误差 < 1% / 1°，无外力时 CC 最划算；有外力且 5 < n < 13 用 CCsub，n > 13 用 VC；平面尖端力 PRB 最准，横向力 VC / VCref 最准。
- **与本项目的关系**：如果原型采用“模块化 / 腱驱动”的连续体结构，这篇给出的是“该选哪种模型、误差多大、算多快”的决策表；CRAFT 的模块正好可以用它做形状与刚度验证，也补上了你计划里“身体编译器”所需的建模层。局限：只覆盖直腱路由、无摩擦与腱伸长、固定段长，动态模型不在范围内；误差是相对参考模型而非实验。

### 9. 单驱动器无缆软体微机器人：用驱动频率调出步态

Yichuan Wu, Lai Cao, Guobin Lu, Peng Wang, Longqi Ran, Bei Peng（电子科技大学机械与电气工程学院 / 清华大学机械工程系）· Nature Communications 16:6842, 2025 · [原文 PDF](../../literature/wu2025-untethered-microrobot/paper.pdf) · [§Design concept and working principle](../../literature/wu2025-untethered-microrobot/paper.pdf#page=2) · [§Analysis of leg strokes](../../literature/wu2025-untethered-microrobot/paper.pdf#page=3) · [§Steering mechanism](../../literature/wu2025-untethered-microrobot/paper.pdf#page=4) · [§Exoskeleton / 无缆配置](../../literature/wu2025-untethered-microrobot/paper.pdf#page=5)

- **做了什么**：在 1 g 量级反着来——不用多驱动器，只用一片 30 mg 压电单晶片（unimorph）驱动四条腿，靠**驱动频率**改写每条腿“摆动 x(t)”与“抬腿 z(t)”之间的相位差 Δφ，在同一套身体上生成直线 / 椭圆 / 圆、顺时针 / 逆时针、正 / 负倾角共 8 种足端轨迹，从而得到前进、后退、左转、右转；整机 1.12 g、2 cm，无缆，被 63.7 kg 成年人踩过后仍能跑（约 5.3 万倍自重）。
- **怎么做的**：
  - **结构**：PET/PVDF 单晶片（25 µm PET + 25 µm 硅胶 + 20 µm PVDF，两侧 Cr/Au 电极）夹在前后两片 120 µm 聚酰亚胺外骨骼之间，外骨骼用调音叉形腿 + 短蛇形（serpentine）结构做柔顺传动与悬挂，200 µm 碳纤维中框当稳定平台兼载荷台；剪纸机切 + 双面胶装配，基础机身 260 mg。
  - **机理**：对整机做模态分解（x、z 位移 = 各阶归一化模态 × 模态坐标），x 与 z 对同一驱动频率的响应相位 φx、φz 不同，其差 **Δφ 决定足端轨迹**：Δφ=0 → 正倾角直线、Δφ=π → 负倾角直线、Δφ=π/2 → 顺时针圆、Δφ=3π/2 → 逆时针圆，其余为不同倾角/旋向的椭圆。COMSOL 前 30 阶模态即够用；只取 5 阶时 Δφ 恒为 0、腿只能走正倾角直线（无法转向），取 15 阶时 Δφ 只在 0~π/2 之间（只有顺时针轨迹与正倾角直线，按原文说法此时只能后退、不能前进）。
  - **转向**：四条腿因手工装配差异，同一频率下 Δφ 略有不同，因此四腿轨迹各异，地面反作用力不对称即产生转向力矩；转向时一条腿提供主要推力、其余三腿滑移。300 V 驱动下悬挂四腿有两个共振峰（60 Hz、138 Hz）。频率—运动标定：前进 95 Hz、后退 61 Hz、顺时针 102 Hz、逆时针 68 Hz。
  - **无缆化**：只在中框加挂 375 mg 锂电池（4.2 V、12 mAh）与 485 mg 电路板（1 cm × 1 cm，输出约 500 Vpp 方波、1 Hz–1.75 kHz，NRF52832 蓝牙收令），总计 1.12 g；加装载荷不改基础结构，因此有缆到无缆性能基本连续。闭环只用两路红外对管做循线（整机约 1.7 g）。
- **结果**：前进 4.8 BL/s（9.6 cm/s）、转向 280 °/s（逆时针 180 °/s）、靠单腿支撑“甩尾”做到最小转弯半径 1 cm（半个体长）；在 <1.5 g 无缆微机器人中相对速度最高，且以“相对速度 × 角速度”计的机动性与多驱动器机型可比。抗压：纵向拉伸 125%、压缩 50%、扭转 20°（Abaqus 仿真与实验吻合），压缩率 66%，卸载后 0.14 s 回弹，被踩后速度几乎不降；8 cm 跌落 44 次，正立 40% / 倒立 30% / 其他 30%，靠正立与倒立两种姿态均可控制，成功率 70%。场景：3 cm 内径石英管 3.1 BL/s；水面滑行 0.2 BL/s、转向 20 °/s；沙砾地降至 0.2 BL/s，7° 坡 2.3 BL/s、10° 坡 1.9 BL/s；满电 8 min 走 30 m（平均 60 mm/s），CoT = 117。
- **与本项目的关系**：
  - 这是“身体承担一部分运动协调、把控制自由度压到 1”的最强实证：一个标量（频率）经柔顺结构的模态滤波后展开成四种运动模式。对我们“递归身体 + 少量驱动单元 + 让结构承担协调”的假设，它是一条可直接引用的存在性证据（形态可以当计算用）。
  - 给出一个便宜、可制造的 MEU 候选：蛇形柔性铰链 + 弯曲型单晶片致动器，剪纸加双面胶即可装配、单件约 30 mg。相比 CRAFT 的模块，它更适合当生成语法的终端字母表——刚度与模态可由几何参数直接控制，正好接“身体编译器”那条计划。
  - 提供了一条极廉价的**行为表征**管线：用模态分解（30 阶）+ 相位图描述“一个形态能产生哪些步态”，不必对每个候选做 RL。可当作外层搜索的快速筛选器（保真度低，但比“先训练再评估”便宜几个数量级），入选者再进 MJX 精算。
  - 任务集对照：狭窄石英管穿行对应 Level 4，频率—速度标定对应 Level 2 的速度/转向跟踪，被踩后与倒立姿态仍可控对应 Level 6 的鲁棒性。**但注意**：它是单点驱动，驱动器一旦失效即整机失效，原文并未测试这一点，所以 Level 6 的“部分驱动器失效后继续运动”不能拿它当证据。
- **局限**：步态切换是开环查表（频率 → 运动），闭环只做到循线；水面与沙砾地速度掉一个数量级；线性模态模型与实验存在偏差（作者归因于手工装配一致性）；CoT = 117 说明能效偏低（300 V 驱动与升压损耗）；相对其早期工作（靠偏置孔造成非对称质量分布，只能拿到有限的偏置方向、无法倒车或反向转向），正是蛇形结构带来的可调相位差才第一次拿到顺/逆时针与倒车。
- **AI 推断（非原文结论）**：这篇没有做任何形态搜索——腿形、蛇形刚度、质量分布都是人手调的。这正好是我们可以切入的空白：把“Δφ(f) 能否在目标频率区间覆盖所需步态集”写进外层适应度，让生成器决定蛇形放在哪、腿多长、中框多重，即“用搜索找一套单驱动形态，使它在给定频段内天然可转向”。

### 10. Trajectoid：给定滚动路径，反求实体外形

Yaroslav I. Sobolev, Ruoyu Dong, Tsvi Tlusty, Jean-Pierre Eckmann, Steve Granick, Bartosz A. Grzybowski（IBS 软物质与生命物质中心 / UNIST / 日内瓦大学）· Nature 620, 310–315, 2023 · DOI 10.1038/s41586-023-06306-y · [原文 PDF](../../literature/sobolev2023-trajectoids/paper.pdf) · [§ 主文与 Fig. 1](../../literature/sobolev2023-trajectoids/paper.pdf#page=1) · [§ 存在条件](../../literature/sobolev2023-trajectoids/paper.pdf#page=2) · [§ 双周期定理](../../literature/sobolev2023-trajectoids/paper.pdf#page=3) · [§ 实验验证](../../literature/sobolev2023-trajectoids/paper.pdf#page=4) · [Methods](../../literature/sobolev2023-trajectoids/paper.pdf#page=7)

- **做了什么**：把滚动体的老问题反过来问——**给定**一条无限周期轨迹 $T_\infty$（平面略微倾斜），**求**一个实心刚体的形状，使它在无滑、无枢转（pivoting）的条件下沿这条轨迹一直滚下去；作者把这类物体叫 trajectoid。此前 oloid、sphericon、polycon、platonicon 的滚动轨迹都只是类正弦，作者要的是任意周期路径（包括自身闭合、使质心间歇性上坡的路径）。
- **怎么做的**：
  - **构造**：半径 $r$ 的重球芯 + 同心的无质量球壳（$R>r$）。让球芯沿目标路径逐步滚动，外壳被“削”（用立方体做布尔减）成一片片**局部圆柱面**；成品可看作逐渐转向的圆柱段拼合，各段轴始终平行于滚动平面并通过质心，故质心恒高 $r$——目标路径就是重力势能面上的等势“沟槽”，偏离即抬高质心。与球单点接触不同，成品同时有多个接触点（类似圆柱-平面），因此更稳。$R/r$ 越大沟越深、越不易脱轨；超过约 2.80 后形状不再变化。
  - **存在条件**：滚过 $n$ 个周期后必须回到初始三维姿态，即 $R_{A\Omega}=\mathbf{1}$，其中
    $$R_{A\Omega}=\mathcal{T}\exp\left[\frac{1}{r}\int_A^{\Omega}\mathbf{n}(t)\cdot\mathbf{L}\,\mathrm{d}t\right]$$
    是时间有序指数（与量子场论的路径序指数同构，$\mathbf{n}(t)$ 为路径法向、$\mathbf{L}$ 为 $SO(3)$ 生成元）。把路径想成一条不可拉伸、不可面内弯曲的金属带贴到滚球上：弧长与测地曲率都守恒，所得的球面曲线 $\hat{\Omega}$ 必须闭合，且由 Gauss–Bonnet 把球面分成面积各 $2\pi r^2$ 的两半。
  - **修路径**：单周期（$n=1$）通常不成立。可以给路径接一段“桥”（三段圆弧 + 两段直线，直线须朝下坡、桥不自交），或对路径做非均匀缩放（$k_x$、$k_y$）、微调 Bézier 控制点，目标都是把起止姿态的错配角
    $$\theta=\arccos\left(\frac{\operatorname{tr}R_{A\Omega}-1}{2}\right)$$
    压到 $2°$ 以内。注意总有退化解 $k_y=0$（曲线退化成直线，trajectoid 退化成圆柱），所以要给缩放因子设下界把它排除。
  - **双周期定理（TPT）**：若存在 $r$，使“一个周期的球面迹 + 连接其两端的大圆弧”围出的有向面积满足 $S(r)=\pm\pi r^2$（记作性质 $\pi$），则两个周期必有解；证明用 Gauss–Bonnet 说明大弧两端的内角和为 $\pi$，于是第二个周期的球面迹正好是第一个的 180° 旋转像，两者拼成面积 $2\pi r^2$ 的闭曲线。推广到 $n$ 重对称即 **MPT 定理**（性质 $2\pi/n$，解具 $n$ 重旋转对称、可由 $n$ 个相同部件拼成）。反例是锐角等腰 V 形路径；尖角稍微削平或两臂稍微不对称，就又满足性质 $\pi$ 了。注意 $S(r)$ 在 $n>2$ 时不连续（当 $r$ 过大时楔形无法构造、$S$ 无定义），所以“取足够大的 $n$ 必有解”并不成立。
  - **实验**：PLA 打印外壳（$r=15.88$ mm，$R=20.64$ mm，$R/r=1.3$），内挖球腔放 1 英寸钢球（$\rho=7.8$ g/cm³，PLA 为 1.25 g/cm³）后两半粘合——质心被钉在预设点、转动惯量接近各向同性、重力压过杂散力；坡面是 12 mm 玻璃板贴 2000Cw 碳化硅砂纸（防滑、防枢转），倾角 0.6–1.7°，俯拍 60/120 fps，阈值分割 + 凸包 + 投影质心追踪（与 6D 姿态估计对照，竖直方向标准差 0.845 mm vs 0.765 mm）。
- **结果**：单周期、双周期、加桥修正的单周期，以及靠惯性实现的“间歇上坡”和“绕圈”轨迹都与目标路径吻合。尖角处会抖动、回弹（惯性），能量过足时会冲出势能沟，此后整条轨迹相对目标发生偏转（Extended Data Fig. 6–7 给了驻留-逃逸的能量判据）。每条轨迹至少重复 5 次。
- **与本项目的关系**：
  - 这是“**给定轨迹反求身体**”最干净的可制造实例，与「身体编译器」的逆向设计是同一件事，只是把目标从 RL 适应度换成了一个几何判据 $R_{A\Omega}=\mathbf{1}$（或等价的错配角 $\theta$）。对我们最实用的用法是**外层搜索的极廉价预筛**：给候选曲线先算 $\theta(\sigma)$，$\theta$ 小的才进 MJX 精算——量级上和第 9 篇的模态筛法同源，但更便宜（纯运动学，一次矩阵积分）。
  - 与[触手夹爪球机器人结构设计](tentacle-gripper-sphere-design.md)的曲面设计直接相邻：“平面路径贴到球面 → 得到球面曲线 → 用它在球壳上削出局部圆柱面”本身就是一套**路径 → 球面几何 → 实体外形**的映射；而这条球面曲线保持测地曲率，是一种“在曲面上守恒的曲线性质”，正好接上那边“球面/椭球面共用一套自相似生成规则”（等温坐标 / 恒向线）的讨论。可以把它当作“曲面上的曲线”与“曲面上的实体”之间一个严格且可加工的样本。
  - 与第 9 篇互补，两端合起来支撑“形态承担行为”这条假设：那边是一个标量（频率）经柔顺结构的模态滤波展开成 4 种步态，这边是零驱动、纯 $SO(3)$ 和乐（holonomy）展开成任意周期路径。前者靠动力学 + 柔顺，后者靠纯几何，都不需要连续控制。
  - 任务集对照：把“沿指定路径滚动”当作 Level 2 轨迹跟踪的极端基准（无主动控制、纯形态），很适合作为“身体本身就编码了运动规划”的对照实验。
- **局限（也是我们的切入点）**：完全被动，只能下坡；依赖重力、摩擦和足够的坡角，没有驱动、没有闭环、不能重规划；要求路径满足性质 $\pi$，否则得加桥或改路径，而改过的路径已不是原来那条；尖角处惯性导致抖动与回冲，能量损失随机；实验尺度是 2.54 cm 钢球加几厘米 PLA 壳，不是机器人。作者在展望里自己点了两条机器人路线：压电致动器让形状在滚动中变形（morphing on-the-fly）、气囊驱动软空心体变形；以及磁驱动下“用更少运动部件在封闭空间里做复杂运动”。→ 我们要补的正是**驱动与闭环**：把这种被动几何当作零功耗的运动模态，只在需要改路径时才用驱动改写外形。
- **AI 推断（非原文结论）**：论文只做了“人给路径 → 算外形”，没有反过来“给定任务集 → 搜索外形”；$r$ 被当成自由参数，用一个标量就能在“路径形状 / 球半径”之间做一维扫描。若把 $\theta$ 归一化后写进外层适应度，进化只需改曲线控制点，就能把“哪些路径族有解”变成可搜索的适应度景观。

### 11. Body-Brain 协同进化：L-system 作为生成式编码

Hornby & Pollack（Brandeis University）· GECCO 2001, pp. 868–875 · [原文 PDF](../../literature/hornby2001-body-brain/paper.pdf) · [§2 方法](../../literature/hornby2001-body-brain/paper.pdf#page=2) · [§3 结果](../../literature/hornby2001-body-brain/paper.pdf#page=5)

- **做了什么**：用一个参数化 L-system（POL-system）同时生成 3D 生物的形态与神经网络控制器，让“身体”和“大脑”共享同一套语法协同进化；两类构建命令合进一个基因型，控制器的输出与被控关节自然对应。
- **怎么做的**：形态用 LOGO 式 turtle 解释 build commands（前进/后退、绕三轴旋转、revolute / twist 关节）；控制器用边编码（edge encoding），命令作用于“连接”而非神经元，push/pop 栈提供分支；执行 joint 命令时调用 output(n) 生成控制该关节的输出神经元；参数化规则带参数与条件，可生成一族结构；EA 对规则做变异/重组（种群 100，振荡器实验 100 代、神经网络实验最多 500 代）；评估用准静态运动学仿真，fitness = 质心位移 − 拖地距离。
- **结果**：与非生成式编码对比（各 10 trials），生成式进化更快，最适应个体平均 120 根杆 vs 16 根（约一个数量级），自相似性更高；进一步演化出 339 / 306 / 629 根杆的滚动、蛇形、四足生物，以及 19–150 个神经元的控制器；约一半的神经网络 runs 产生了“有趣”的运动方式。
- **与本项目的关系**：这是“一套语法同时编码身体与大脑”的源头工作，RoboMorph 的 robot grammar 与 MorphoGen 的 XML-as-code 都可视为其后代；与拆分出去的「分形机器人研究构想」里的分形 / L-system 构想直接吻合——L-system 正好提供了把最小生成单元递归组合成可缩放形态的现成语言。局限：准静态仿真，无真实接触动力学与真机验证，控制器规模也远小于今天。

### 12. TeCoBot：张拉整体连续体模块的自重构与协作形态

Mahmud Hasan Saikot, Sydney Spiegel, Sudheera Akalanka Kariyawasam, Andrew Stefka, Josh Chrisler, Jianguo Zhao（Colorado State University）· Nature Machine Intelligence 8, 1823–1835, 2026 · DOI 10.1038/s42256-026-01335-4 · [出版社页面](https://www.nature.com/articles/s42256-026-01335-4) · [arXiv:2608.27221](https://arxiv.org/abs/2608.27221) · [代码（MIT）](https://github.com/mahmud-hasans/TeCoBot) · [作者接受稿 PDF（arXiv:2608.27221）](../../literature/saikot2026-tensegrity/paper.pdf) · [补充信息 SI](../../literature/saikot2026-tensegrity/supplementary.pdf) · [§Design of TeCoBot](../../literature/saikot2026-tensegrity/paper.pdf#page=4) · [§单机操作与运动](../../literature/saikot2026-tensegrity/paper.pdf#page=8) · [§协作运动](../../literature/saikot2026-tensegrity/paper.pdf#page=10) · [SI §11 自主对接](../../literature/saikot2026-tensegrity/supplementary.pdf#page=45)

- **做了什么**：把“局部身体柔顺”和“全局模块重构”合在同一种机器人上。单个 TeCoBot 由竖直堆叠的张拉整体（tensegrity）模块组成连续体身体，两端各有一个可更换夹爪；它既能操作物体，也能用多种步态运动；多台通过爪-爪、爪-体对接自重构为链、环、H 形等形态，完成协作抓取和地形适应。整机约 587 mm × 110 mm、约 600 g（不含电池）。
- **怎么做的**：
  - **身体与驱动**：4 个二十面体张拉整体模块竖直堆叠；每模块 6 根碳纤维杆（58 mm、2 mm 直径）加一条连续 TPU 腱网（FDM 打印后装配成二十面体张拉整体）。相邻模块用连接件接合，机身三处交界共布置 3 片间隔盘（110 mm、2 mm 厚）保持对齐并走线；3 根驱动索沿周向相隔 120°，由底座 3 台带编码器的减速电机控制，实现轴向伸缩与全向弯曲。夹爪用自锁蜗轮蜗杆保持夹持，分橡胶套三角爪（运动/多点对接）与 TPU 软垫爪（柔物操作）两种。
  - **尺度规律**：轴向最大位移随模块数 1→4 从 60 mm 线性增至 260 mm，而峰值压溃力基本不变（约 23–28 N）；最大弯曲角随模块数增加，峰值弯曲力也基本不变（约 16–18 N）。所选腱截面为 $2\times2$ mm。也就是说，堆叠能换取更大变形，而不必同比例增加驱动力。
  - **建模**：用常曲率模型描述索位移到机身形状的映射；四种驱动模式下尖端误差 1.9–6.4 mm（约背架长度的 0.8–3.0%），并用顶视弯曲平面和侧面轮廓验证。
  - **对接与重构**：爪-爪对称对接峰值力约 42.9 N（乳胶套）/38.9 N（硅胶套）；爪-张拉整体约 29.8 N/16.0 N；爪-对接站约 17.9 N/19.7 N。三机形态 M1–M4 用于协作操作，L1–L4 用于协作运动（链、带拖尾环、H 形、闭环）；重构通过“脱离—移动—再对接”的顺序完成，且可逆。单机还展示了六种运动：轴向伸缩、尺蠖、爬行、滚动、转向、管攀爬；户外滚动在平滑木面约 30 mm/s，运输成本 CoT 约 7.4，轴向伸缩在松软地面会失效。
  - **演示与自主性**：协作示例包括 200 mm 直径大球抓取、试管/拔塞/倒液、纸巾卷撕裂、远处瓶子取放；多机还可成环滚过管道、H 形穿矩形管；真实场景有书桌清理（攀上 40 cm 高桌、交接纸张并放入垃圾桶）和柜体整理。运动多为脚本或遥操作，重构主要是人操作；补充信息中展示了开环脚本对接，以及用机载相机、ArUco 标记和 Raspberry Pi 5 的闭环视觉对接。
- **结果**：单台机器人把操作与运动放进同一连续体身体，堆叠模块的位移增益不依赖驱动力同步增长；多台通过可逆自重构覆盖了抓取、搬运、管道/缝隙通过和真实环境长序列任务。作者把局部由张拉整体提供的“embodied intelligence”与由夹爪对接提供的“global reconfiguration”看作互补的两层。
- **与本项目的关系**：
  - 它是[分形机器人研究构想与生成规则](fractal-morphology-research-notes.md)里“真实物理模块库”的一个现成候选：一个可重复、可堆叠的柔顺模块，且给出了“模块数增加、驱动力基本不变”的尺度实验。可以当作分形递归的**非递归基线**：如果相同模块的线性堆叠都能在不增加驱动力的前提下放大变形，那么递归生成器至少有了一个可测的物理假设（变形/驱动力随层级如何缩放）。
  - 3 索相隔 120° 的布置、每段间隔盘走线、双端夹爪与常曲率模型，与[触手夹爪球机器人结构设计](tentacle-gripper-sphere-design.md)的索驱动形态相邻；但 TeCoBot 的 3 索只产生整体弯曲/伸缩，无法独立控制三条触手或任意中间形状，中央卷线轮加自锁的方案仍是另一条更接近本项目“形态保持”的路线。
  - 爪-爪/爪-体对接提供了“多个连续体单元如何组成更大形态”的硬件接口；若以后做多触手或协作机器人，这是比纯软件拼接更直接的参考。
- **局限**：自重构主要是遥操作，只有运动/对接的部分环节脚本化；速度低（轴向约 5 mm/s、滚动最高约 30 mm/s），主要受夹爪电机慢速开合限制；常曲率模型对弯曲形状是近似；没有形状闭环反馈；整机 600 g 不含电池；仅有的 3 根贯穿驱动索是全局驱动，可重构但难以任意局部变形。
- **AI 推断（非原文结论）**：TeCoBot 的尺度规律说明“堆叠”本身可能比“增加驱动器”更便宜；但它的模块沿一条轴线串联，且身体只有 3 根全局索，这不能证明局部独立变形能力会随模块数增长。对分形身体，真正要验证的是每个递归层级的位移、力与控制自由度是否独立成立；TeCoBot 提供的是这条验证路线的起点，而不是分形假设的证据。

### 13. 基于 simplex 张拉整体图案的智能超材料

Anna Al Sabouni-Zawadzka, Wojciech Gilewski（Warsaw University of Technology）· Materials 11(5): 673, 2018 · DOI 10.3390/ma11050673 · [原文 PDF](../../literature/alsabouni2018-smart-metamaterial/paper.pdf) · [§3 simplex 胞元](../../literature/alsabouni2018-smart-metamaterial/paper.pdf#page=5) · [§3 参数域与泊松比](../../literature/alsabouni2018-smart-metamaterial/paper.pdf#page=8)

- **做了什么**：把 4 杆 simplex 张拉整体作为胞元，组织成 8 模块超胞（上下两层各 4 个模块，上层翻转后经共用索连接），再用连续体模型把杆索桁架的应变能映射为等效实体，证明该材料具有正交各向异性，且模量与泊松比可由自应力水平和索杆刚度比主动调节；其中一对泊松比可正可负。
- **怎么做的**：
  - **胞元**：4 根压杆加 12 根索，构成 4-strut simplex；它有 1 个无穷小机构，并由 1 个自应力状态稳定，自应力幅值用乘子 $S$ 表示。单个胞元是各向异性的（弹性矩阵有非零 $e_{14}$）。
  - **连续体模型**：用桁架有限元的应变能 $\frac12 q^\mathsf{T}Kq$（$K=K_L+K_G$，自应力进入几何刚度 $K_G$）与边长 $a$ 的实体立方体应变能作等效；在立方体中心用 Taylor 展开，得到 $6\times6$ 弹性矩阵。控制参数为索/杆轴向刚度比 $k=(EA)_{\text{cable}}/(EA)_{\text{strut}}$ 与自应力参数 $\sigma=S/(EA)_{\text{strut}}$。
  - **对称性与参数域**：4 模块层已呈正交各向异性；8 模块超胞也呈正交各向异性，逆矩阵 $H=E^{-1}$ 只有 7 个独立系数。由 $E,H$ 正定给出模量、泊松比的限制条件；文中用于作图的公共有效域为 $\sigma>3.69983k$，并限制 $k<1,\sigma<1$。
- **结果**：$E_1$、$G_1$ 对 $k$ 与 $\sigma$ 都较敏感；$\nu_{12}=\nu_{21}$ 可以随参数变号并出现负值（例如固定 $k=0.4$ 时），$\nu_{13}$、$\nu_{31}$ 在所做参数域内一直为正。因此同一结构可在“常规正泊松比”和“负泊松比超材料”之间切换；作者把这种由自应力调节力学性质的能力对应到张拉整体的自控制、自诊断与主动控制特征。全文是解析/数值连续体模型，没有实验样件。
- **与本项目的关系**：
  - 中央卷线轮提供预紧，而这里把**预紧水平**明确当成一个可调设计参数：不仅能“拉紧”，还能改等效刚度与横向耦合（泊松比）。可把 $\sigma$ 与索杆刚度比 $k$ 写进[触手夹爪球机器人结构设计](tentacle-gripper-sphere-design.md)的参数表，作为工艺/预紧选择的依据；它也可能成为 GA 里的快速代理层，先算等效刚度/泊松比，再进 Cosserat 或 MJCF。
  - 4 杆 simplex（1 机构 + 1 自应力态）是一个结构很紧凑的候选物理模块；如果分形机器人需要“柔顺但能承力”的终端单元，它可以作为[分形机器人研究构想与生成规则](fractal-morphology-research-notes.md)模块库里的另一种候选，与 RCP/articulated frond 并不冲突。
- **局限**：线性小应变、静力学连续体均匀化；假设周期无限大、胞元远小于结构；不含大变形、屈曲、动力学、接触、摩擦、制造误差；没有实验验证；“smart”指自应力可调，不是自带传感器/驱动的智能材料。
- **AI 推断（非原文结论）**：自应力是保守内力，最多只能提供刚度调节层；若要在撤去驱动后保持任意构型，仍需要中央卷线轮 + 自锁或靠摩擦/棘轮保持的离散机构。另一种可测方向是：在有限元/连续体模型里把自应力变量的变化作为准静态控制输入，看预紧水平能否替代一部分主动控制自由度；这需要额外的非线性模型，原文未做。另外，这里是周期桁架的**材料层**性质，不是可主动变形的机器人；把模块映射到球面/椭球面后对称性会破缺，正交各向异性结论不能直接照搬，需要重新做均匀化。

### 14. 张拉整体桁架的等效力学性质（含自应力）

> 注：原消息里 ScienceDirect 链接与《Smart Metamaterial Based on the Simplex Tensegrity Pattern》文件名连在一起；核对出版社的 PII/DOI 后，链接对应的是这篇 2020 年文章，而不是 2018 年 Materials 上的同名 PDF。下面分别收录。

Wojciech Gilewski, Anna Al Sabouni-Zawadzka（Warsaw University of Technology）· European Journal of Mechanics - A/Solids 83: 103998, 2020 · DOI 10.1016/j.euromechsol.2020.103998 · [出版社页面](https://www.sciencedirect.com/science/article/abs/pii/S0997753819305881)

- **做了什么**：在 2018 年 simplex 超胞工作的基础上，系统比较五类典型张拉整体模块——4-strut simplex、3-strut simplex、八面体、四面体和 X-module——的等效力学性质。所有模块都内接于边长 $a$ 的立方体，用含自应力的连续体模型求等效弹性矩阵、杨氏模量、剪切模量和泊松比，考察它们随自应力乘子与索杆刚度比的变化，并给出力学特征值的限制条件；目标是让不同弹性对称性的张拉整体模块可与等效实体比较，并为张拉整体超材料/晶格设计提供选型依据。
- **结果**：公开摘要和要点给出的结论是：五类模块的等效性能曲线均可由自应力与索/杆特性调节，且文中给出这些力学特征值的有效域/限制条件。本轮通过网络检索结果读到摘要与要点，**没有取得全文 PDF，因此不记录具体数值、也不逐项比较五类模块**；若之后有全文，可补成“模块类型 × 模量/泊松比 × 有效域”的选型表。
- **与本项目的关系**：它相当于把第 13 篇的单一 4-strut simplex 扩展成一张候选模块清单。若后续要把“张拉整体模块”放进真实物理模块库，可以按本项目的目标刚度、目标泊松比和尺寸约束从五类里初筛；文中正定条件也可在设定预紧和索杆比时先做可行性检查，再交给更贵的非线性/动力学仿真。
- **局限**：与第 13 篇同属线性小应变、静力学、周期均匀化分析，不含实验、动力学、屈曲、接触与制造误差；本轮未读到全文，因此关于五类模块的具体差别、数值和限制条件只能保留待核验。
- **AI 推断（非原文结论）**：如果目标是“递归、可制造、可保持形状”的机械结构，这张清单的价值主要在初筛与快速代理，而不是直接给出机器人。真正进入其模块库前，还需要补充：预紧如何施加与保持、索的松弛/摩擦、杆索连接节点的加工，以及模块在非周期排布（例如球面映射）下的性能。

### 15. Do Rigid-Body Simulators Dream of Soft Robots?：腱驱动连续体机器人的接触丰富操作

Chengnan Shentu, Nicholas Baldassini, Tongjia Zheng, Priyanka Rao, Jessica Burgner-Kahrs（University of Toronto, Continuum Robotics Lab）· arXiv:2606.22397v1, 2026-06-21 · CC BY 4.0 · [arXiv 页面](https://arxiv.org/abs/2606.22397) · [原文 PDF](../../literature/shentu2026-rigid-body-simulators/paper.pdf) · [项目页](https://continuumroboticslab.github.io/opencr-mujoco/) · [§3.2 离散化](../../literature/shentu2026-rigid-body-simulators/paper.pdf#page=4) · [§4.1 仿真验证](../../literature/shentu2026-rigid-body-simulators/paper.pdf#page=5) · [§4.3.2 迁移结果](../../literature/shentu2026-rigid-body-simulators/paper.pdf#page=7)

- **做了什么**：把腱驱动连续体机器人（TDCR）通过“连续体力学-informed 离散化”直接放进 MuJoCo：让腱力、身体接触和动力学在同一个物理管线里；先用 Cosserat 杆参考和真实硬件验证，再做仿真内遥操作示教、模仿学习，并把策略零样本部署到真实的三段 9 腱 TDCR 上，完成两项接触丰富任务。作者称这是连续体机器人接触丰富操作的首个 sim-to-real 演示。
- **怎么做的**：
  - **离散化**：把 TDCR 建模为 Kirchhoff 杆，分为 $N$ 段，每段内曲率/扭转常数（分段常应变近似）；每段中点放一个 3 自由度弹性球铰，段间用全长连杆、两端用半长连杆连接。关节刚度直接从杆的材料与截面性质导出：$k_i^x=k_i^y=EI/l_i$，$k_i^z=GJ/l_i$；连杆长度取 $L_i=l_i/2$。静态误差随 $N$ 以 $O(1/N^2)$ 下降；实践中 $N=30$–50、仿真频率 ≤500 Hz 时保持实时性。模型是标准 MJCF，可迁移到 mjlab 等并行引擎。
  - **验证**：对照 SoRoSim 的 Cosserat 参考，用弹簧钢（0.6 m、半径 0.8 mm、200 GPa）与 TPU（0.4 m、半径 5 mm、70 MPa）两种材料；每种 500 个静态平衡形状，$N=50$ 时平均尖端误差约 0.20%、最坏约 1%；动态释放实验 20 条轨迹，钢 <0.5%、TPU <1%。真实硬件为三段、9 腱、长 186.5 mm 的 TDCR，装在 7 自由度 Franka 上；用光学跟踪器采集数据，贝叶斯优化辨识刚度、腱刚度和预紧后，平均尖端误差 7.7 mm（约 4.1% 长度）。
  - **学习与迁移**：状态为 19 维（Franka 7 关节、TDCR 9 个腱位移、目标三维位置），动作 16 维（Franka 关节与腱位移的绝对命令）；每项任务用键盘遥操作收集 50 次成功示教（约 9 s / 8 s，60 Hz 下约 500 帧），训练 state-based ACT（50,000 次迭代，AdamW）。没有对物理参数做域随机化，只随机目标位姿并加观测噪声。两项任务：用整个身体包住圆柱并放入箱子；从墙后按动约 7×10 mm、约 0.9 N 的拨动开关。
- **结果**：仿真 73% / 真实 76%（16/21）的抓取成功率，仿真 73% / 真实 78%（18/23）的开关成功率；真实成功率略高于仿真。作者将其解释为离散化抓住了连续体与接触的主要力学，且柔顺身体能吸收残余误差。局限包括：只验证细长、薄脊的 Kirchhoff 杆；没有运行时全形状反馈；没有与其它学习算法比较；物体物理参数需人工调；硬件是装在 Franka 上的实验室 TDCR。
- **与本项目的关系**：
  - 直接对应[分形机器人研究构想与生成规则](fractal-morphology-research-notes.md)里的“结构 → MJCF compiler”和“真实物理模块库”：你担心不能随意定义一个能无限伸缩/扭转的分形单元再去现实里找器件；这篇给出了相反顺序的可操作范例——先用材料参数（$EI,GJ$）算关节刚度，再用 $N$ 控制精度/成本，最后用系统辨识和硬件验证。对细长索驱动段，$k_i=EI/l_i$、$GJ/l_i$ 与 $N=30$–50 的起点可以直接借用。
  - 与第 12 篇的 TeCoBot 对照：TeCoBot 是可堆叠、可对接的硬件形态，本文是把类似“细长连续体 + 管线腱”放进标准接触仿真器的验证路线；两者合起来覆盖“怎么造”与“怎么在物理仿真中验证”，但 TeCoBot 的二十面体张拉整体模块并不满足 Kirchhoff 杆假设，不能直接套这套等效刚度。
  - 本项目的触手若包含大变形、自锁和形状保持，超越 Kirchhoff 杆的摩擦/锁定/滞回会成为必需项；本文的 4.1% 误差和零域随机化的迁移流程更适合作为第一版可验证基线，而不是最终模型。
- **局限**：仅细长薄脊 Kirchhoff 杆；无全形状闭环反馈；学习算法只用了 state-based ACT；键遥操作数据规模有限；物体物理参数人工校准；没有比较不同仿真器或不同策略；接触丰富任务的真实评估只有约 20 次试验。
- **AI 推断（非原文结论）**：若你的最终目标是“搜索形态 + 学习控制”，更适合把本文的“材料参数 → 关节刚度 → MJCF → 参考模型/硬件校验”放在内层评估，而不是把仿真当黑箱。对含自锁的触手，还需要额外显式建模制动/摩擦，否则策略可能学到现实里不存在的“任意形状保持”。分形递归带来的多尺度节点也要求验证误差是否随层级保持；本文只给出了单一尺度段的误差界。

### 16. CyberOctopus：多臂软体的分层控制与觅食学习

Chia-Hsien Shih, Noel Naughton, Udit Halder, Heng-Sheng Chang, Seung Hyun Kim, Rhanor Gillette, Prashant G. Mehta, Mattia Gazzola（University of Illinois Urbana-Champaign）· Advanced Intelligent Systems 5(9): 2300088, 2023 · DOI 10.1002/aisy.202300088 · [arXiv:2302.05811](https://arxiv.org/abs/2302.05811) · [出版社页面](https://doi.org/10.1002/aisy.202300088) · [arXiv 版 PDF](../../literature/shih2023-cyberoctopus/paper.pdf) · [§3 臂级控制](../../literature/shih2023-cyberoctopus/paper.pdf#page=4) · [§4 中央级协调](../../literature/shih2023-cyberoctopus/paper.pdf#page=6) · [§5.1 单臂觅食](../../literature/shih2023-cyberoctopus/paper.pdf#page=10) · [§5.2 多臂与障碍](../../literature/shih2023-cyberoctopus/paper.pdf#page=11)

- **做了什么**：受章鱼神经生理启发，把多软臂控制拆成三层：高层决策（哪条臂做什么行为）、臂级运动执行（肌肉激活）、局部反射（接触/障碍时由感觉反馈触发）。CyberOctopus 由头和 8 条 Cosserat 软臂组成，任务是收集食物；论文逐步展示 1、2、4 条主动臂以及三维空间中有障碍的觅食场景。高层用无模型强化学习，低层用基于模型的能量整形；为让二者组合的计算成本可接受，提出 NN-ES（用神经网络直接输出达到目标所需的肌肉激活）。
- **怎么做的**：
  - **身体模型**：每条臂是有锥度的 Cosserat 杆，在平面内变形；三组虚拟肌肉为两条 off-axis 纵向肌（LM1、LM2）和一组横向肌（TM），激活 $\alpha_m(s,t)\in[0,1]$。纵向肌收缩造成缩短或弯曲，横向肌因不可压产生伸长；动力学在 Elastica 中仿真。只有部分臂被激活，且不考虑斜肌/扭转。
  - **臂级（NN-ES）**：能量整形把“到达目标”写成最小化 $\int|\alpha(s)-\alpha_0(s)|^2ds+\mu_{\text{tip}}\delta(\alpha,q)$；原先用前向—后向迭代求解，代价高。NN-ES 学习映射 $\pi:(q,\alpha_0)\mapsto\alpha$，网络为 3 个隐藏层、每层 128 个 ReLU；用 4,000 个 epoch、每 epoch 100 个样本，通过 Eq. 9 的损失直接训练。与迭代 ES 相比，中位尖端误差 <1%、解的平均相似度 0.89、求解快 200 倍以上，代价是肌肉激活略高。
  - **中央级（PPO）**：把觅食写成离散时间 MDP；每条臂的动作是 reach all（收集工作空间内的食物）或 crawl（按固定步长移动），奖励 = 食物能量 − 肌肉激活成本。用“注意空间”只保留最近的 $F$ 个未收集目标，状态大小固定；策略/价值网络共享前两层，3 个隐藏层为 32×32×16。单臂训练 2,000 epoch × 1,024 步，两臂 10,000 epoch。分析用的 Q-policy 只在简化的一臂/两臂情形可得。
  - **局部反射**：臂接触障碍时产生两列（瞬时）肌电波：向尖端的一列让所有肌肉放松，向基部的一列激活接触侧纵向肌；接触结束后恢复原指令。这把障碍处理交给材料柔顺和局部反馈，而不是再训练全局策略。
- **结果**：单臂时 PPO 最优，全部层级式策略（含随机策略）都优于端到端策略，随机策略平均多耗 25% 能量、多花 40% 步数；两臂时 PPO 能协调两条正交方向的臂，端到端策略差到无法有效比较。四臂时 PPO 收集 88% 食物，贪心 38%，两臂 PPO 为 66%；加入障碍后，无反射 PPO 只收集 21%，启用反射后升至 67%，反射帮助越过 11 个障碍中的 9 个。作者的结论是混合“无模型高层 + 基于模型低层 + 局部反射”的分层分解，才有望把多软臂控制扩展到更复杂场景。
- **与本项目的关系**：
  - 对三条触手独立运动、但需要在“抓取/保持/滚动”等任务间切换的系统，这篇提供了一个可借鉴的控制分层：高层只选行为原语，低层负责把目标变成每根触手的驱动，接触扰动交给局部反射。它和[分形机器人研究构想与生成规则](fractal-morphology-research-notes.md)里的“跨尺度分形控制器”问题相邻，但该文层级是多个独立软臂的任务分工，不是递归分形身体。
  - NN-ES 是“用学习代替反复求逆”的直接范例，可对应项目计划里的**快速代理/求解器**：若最终几何已固定，可学习“目标 + 当前构型 → 驱动”的映射；但它需要为每种臂几何单独训练，放在 GA 的内层未必便宜，更适合最终定型后的实时控制或作为多保真度栈中的一层。
  - 能量整形模型采用带分布式肌肉的 Cosserat 杆，和[触手夹爪球机器人结构设计](tentacle-gripper-sphere-design.md)的连续体索驱动形态有可迁移的建模基础；但本文是平面臂且主动肌是平滑分布式输入，中央卷线轮 + 自锁的结构需要另行建模离散索长、摩擦/制动和形状锁定。
  - “局部反射 + 机械智能”对应项目的一个核心假设：身体本身承担一部分控制。它提示可以把碰撞处理做成低层反射，而不是让高层策略对所有接触都学出来；不过本文没有真机，也没有验证这种反射在带自锁/离散驱动的机构上是否仍有效。
- **局限**：只在 Elastica 中仿真，没有实物实验；臂是平面 Cosserat 杆，不含斜肌与扭转，吸盘也未显式建模（爬行只用边界条件等价处理）；低层 NN-ES 求的是静态平衡构型，不是动态轨迹控制；没有形状保持/锁定机构；障碍反射是人工设定的，不是从数据中学习；8 条臂中只激活了部分，四臂带障碍的结果也并非 100% 收集。
- **AI 推断（非原文结论）**：如果你的三条触手要长期保持“任意中间构型”，这篇的低层控制器解决的是“给目标、找平衡激活”，并不覆盖“撤去驱动仍保持”；中央卷线轮 + 自锁正好补它没有的自由度。反过来，若以后把锁定/释放做成可切换模式，这种模式切换很适合放进高层行为原语，而 NN-ES 负责非锁定状态下的快速到达。

### 17. Cosserat PINN：同心管机器人的少样本物理信息形状重建

Navid Feizi, Filipe C. Pedrosa, Rajni V. Patel, Jagadeesan Jayender（Brigham and Women's Hospital / Harvard Medical School / Western University）· arXiv:2605.12790v1, 2026-05-12 · ICRA 2026（accepted）· DOI 10.1109/ICRA57385.2026.11695877 · [arXiv 页面](https://arxiv.org/abs/2605.12790) · [原文 PDF](../../literature/feizi2026-few-shot-pinn/paper.pdf) · [§III 方法](../../literature/feizi2026-few-shot-pinn/paper.pdf#page=4) · [§IV 结果](../../literature/feizi2026-few-shot-pinn/paper.pdf#page=6) · [§IV-D 局限](../../literature/feizi2026-few-shot-pinn/paper.pdf#page=7)

- **做了什么**：提出一个用于 6 自由度、三根预弯管同心管机器人（CTR）的物理信息神经网络（PINN），把 Cosserat 杆微分方程和边界条件嵌入训练损失，仅用少量末端观测就能学习“执行器输入 → 完整状态”的前向映射。它同时估计整条 3D 中心线、三根管的相对扭转角、扭转应变、弯矩和姿态，不需要形状传感器。
- **怎么做的**：
  - **物理模型**：三根同心管的 Cosserat 杆静态平衡；管之间共用中心线，但可独立扭转，用相对扭转角 $\theta_i$ 表示。输入为弧长 $s$ 与 6 个执行器量 $(\beta_i,\alpha_i)$，输出 15 维状态：复合弯矩 $m^b_{1,x,y}$（2）、三根管的扭转曲率 $u_{i,z}$（3）、相对扭转角 $\theta_i$（3）、位置 $\mathbf p$（3）、四元数姿态 $\mathbf h$（4）。管与管切换处按分段处理，保证位置、姿态和弯矩连续。
  - **网络与损失**：PINN 是 6 个隐藏层、每层 100 个 tanh 的 MLP；损失由 Cosserat ODE 残差（对 $s$ 自动微分）、基座/远端边界条件、少量观测位置三项组成。训练分两阶段：先用 Cosserat 模型生成的合成观测预训练，再用公开数据集中 500 个实验末端位置微调；训练配置为 20,000 个配点、1,000 个边界点、1,000 个模型观测和 500 个实验观测。优化器选 L-BFGS（作者实验里明显优于 Adam），训练至少 300,000 epoch。
  - **范围限制**：为了避免多解，执行器空间被限制在“无 snapping”的区域；网络只处理静态、自由空间的前向运动学，不处理接触、动力学和多模态分支。
- **结果**：在仿真中，沿整条中心线的平均形状误差 <1%，最大 <2.5%（对照 Cosserat 杆解）；用 500 个实验点微调后，三根管末端位置的平均误差 <1% 机器人弧长，并能重建完整形状（对比纯 Cosserat 模型在实验上存在偏差）。在 2,000 个未见实验样本上评估时，5 个明显异常点（作者认为是测量误差或 snapping）被剔除。运行时间上，PINN 每次推理耗时对驱动和弧长大致不敏感；传统 Cosserat shooting 求解器的耗时分布很宽（中位数相差不大，但高扭转/大驱动时可能更慢），因此 PINN 更适合实时规划/控制。
- **与本项目的关系**：
  - 直接对应[分形机器人研究构想与生成规则](fractal-morphology-research-notes.md)里的“快速代理模型”和“多保真度仿真”：用物理约束 + 少量观测训练一个前向模型，可以比纯数据拟合少很多样本，也能估计不可直接测量的全状态（扭转、弯矩、姿态）。若你的触手能用 Cosserat 杆写出类似的状态方程，这套“ODE 残差 + 边界条件 + 少量末端观测”的配方值得复现。
  - 但它不是“即插即用”的代理：这里的 PINN 是**每个 CTR 设计单独训练**的，且训练至少要 300,000 epoch、依赖特定管参数；这与你用 GA 遍历大量候选形态的设定有冲突。更合理的定位是选定少数候选后，用它做实时形状重建/控制，或在固定设计族上做迁移/基础模型（作者也把跨设计泛化列为未来工作）。
  - 本文是同心管机器人，执行器是预弯管的轴向平移/旋转，不是索/卷线轮驱动；你的触手的驱动、锁定和 3D 形状保持需要重新推导状态与边界条件。它也不含接触和动力学，不能替代第 15 篇那种接触丰富仿真，更不能直接证明“形态搜索 + 接触操作”可行。
- **局限**：只处理自由空间静态模型；执行器范围受限于无 snapping 区，无法描述多解/跳变；训练耗时且必须针对具体 CTR 设计重新做；实验验证使用的是公开数据集的 500 个末端点，没有新硬件实验；没有接触、动力学、摩擦/间隙/非线性材料；也没有与其它 PINN/网络架构的系统比较。
- **AI 推断（非原文结论）**：如果你要把 PINN 用作触手控制器里的“形状估计器”，它最有价值的场景可能是**定型之后的实时观测器**（用少量末端/视觉标记恢复全形状），而不是外层形态搜索的适应度评估——后者需要为每个候选训练一个网络，成本太高。一个可测的折中方案是先在固定拓扑和尺度族上共享特征/训练一个条件 PINN，再用少量新设计数据微调；这需要额外的泛化实验，原文未做。

## 相关笔记与资料

- [分形机器人研究构想与生成规则](fractal-morphology-research-notes.md)：初步线索、MGU/MEU、连接与生成规则、MJCF、控制器与任务体系
- [触手夹爪球机器人结构设计](tentacle-gripper-sphere-design.md)：三条触手的本构要求、半椭球→半碗包络，以及「中心卷线轮 + 自锁制动」的形态保持路线
