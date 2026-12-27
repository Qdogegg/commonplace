---
title: "MuJoCo 训练场"
original_title: "MuJoCo Playground"
type: paper
state: reading
project: thesis
owner: ""
created: 2026-12-24
updated: 2026-12-27
citekey: zakka2025-mujoco-playground
authors:
  - "Kevin Zakka"
  - "Baruch Tabanpour"
  - "Qiayuan Liao"
  - "Mustafa Haiderbhai"
  - "Samuel Holt"
  - "Jing Yuan Luo"
  - "Arthur Allshire"
  - "Erik Frey"
  - "Koushil Sreenath"
  - "Lueder A. Kahrs"
  - "Carmelo Sferrazza"
  - "Yuval Tassa"
  - "Pieter Abbeel"
year: 2025
venue: "arXiv preprint"
arxiv: "2502.08844"
sources: []
---

# MuJoCo 训练场

- **英文原题**：MuJoCo Playground
- **作者**：Kevin Zakka；Baruch Tabanpour；Qiayuan Liao；Mustafa Haiderbhai；Samuel Holt；Jing Yuan Luo；Arthur Allshire；Erik Frey；Koushil Sreenath；Lueder A. Kahrs；Carmelo Sferrazza；Yuval Tassa；Pieter Abbeel
- **年份 / 出处**：2025 · arXiv preprint
- **arXiv**：[2502.08844](https://arxiv.org/abs/2502.08844)
- **PDF**：[paper.pdf](paper.pdf)

> AI 精读草稿，待人工复核。页码为 PDF 物理页码（从 1 起）并同时核对图号/表号；补充材料与代码未独立核对。

## 一句话贡献

提出全开源机器人学习框架 MuJoCo Playground：以基于 JAX 的 MJX 为 GPU 物理引擎，接入 Madrona 批量 GPU 渲染器，并配套 DM Control、Locomotion、Manipulation 三类环境与可复现训练管线，在四足、人形、灵巧手和机械臂上展示从本体状态输入、以及在 Franka PickCube 上从像素输入的零样本 sim-to-real 迁移。

## 研究问题

- 如何构建全开源、可在 GPU 上端到端运行的机器人学习栈，把环境创建—渲染—RL 训练—实机部署的循环缩短到“分钟/小时”量级，以支持必须反复迭代的 reward 设计与真实部署？
- 把 MJX 物理、Madrona 批量渲染和训练环境组合起来，能否不经过教师—学生蒸馏、直接从像素或在状态输入下训练出可零样本迁移到实机的策略？跨四足、人形、灵巧手与机械臂的实测成功率、误差和训练资源各是多少？

## 方法

1. **仿真与渲染栈**：物理用 MJX（MuJoCo XLA，基于 JAX、可在 GPU 上运行）；通过底层 JAX primitives 接入 Madrona 批量渲染器的初始化/渲染接口，并兼容 `jit`、`vmap`。Madrona 是 GPU 上的 entity-component-system，有两个渲染后端：本文实验采用的 CUDA 软件 batch ray tracer，以及 Vulkan rasterizer；支持复杂光照、阴影、纹理与几何材质，并可为每个环境实例随机化几何尺寸、颜色、光照和相机位姿。安装为 `pip install playground`，一条 Colab notebook 可从环境配置走到策略优化；代码开源（p.2–3 §III；Fig. 1，p.1）。
2. **环境套件（3 类）**：**DM Control Suite**（多数原任务用 MJX 重实现，作为入门任务；状态策略覆盖全部可用任务；像素端到端仅展示 CartpoleBalance）；**Locomotion**（joystick 任务给定前后/侧向线速度与偏航角速度命令；四足包括 Unitree Go1、Boston Dynamics Spot、Google Barkour，人形包括 Berkeley Humanoid、Unitree H1/G1、Booster T1、Robotis OP3；Go1 另有 handstand、fall recovery，正文任务还列出 footstand）；**Manipulation**（LEAP hand 手内方块重定向、Franka Emika Panda + Robotiq 夹爪瑜伽块重定向、Franka 像素 PickCube，另有 Aloha 双臂插拔等）。机器人资产来自 MuJoCo Menagerie（p.2 §II；p.3 §IV-A；p.4–5 §IV-C）。
3. **RL 训练与对照**：主结果使用 Brax 的 PPO/SAC（JAX 实现）；在 Go1 上用 RSL-RL 的 PPO 做库对照（3 seeds、单张 RTX 4090，两库都得到成功奖励和步态、wallclock 相近）。DM Control 的 PPO/SAC 曲线为 5 seeds、单张 A100（Appendix A.2，p.12）。训练吞吐覆盖 RTX 4090、A100、H100 与不同卡数；策略输入可为本体状态或像素（p.7 §IV-D2；p.12；p.3–6）。
4. **Locomotion / 人形 sim-to-real 配方**：Go1 对传感噪声、动力学与任务不确定性做域随机化；先在受限命令范围的平地上训练（≤5 min，2× RTX 4090），再到崎岖地形以更宽命令范围微调。四足策略在草地/混凝土等室外及室内不同摩擦面部署。三种人形沿用同一域随机化+微调流程，在室内不同表面摩擦与地面顺应性上测试：Berkeley Humanoid 平地训练 <15 min，Unitree G1 与 Booster T1 <30 min，均为 2× RTX 4090（p.4 §IV-B1–2）。
5. **Manipulation sim-to-real 配方**：(a) **LEAP hand**：7 cm 方块，从随机初始位姿反复重定向到新目标 SE(3) 位姿且不掉落；单台俯视 RealSense D415 加预训练检测器估位姿；手掌下倾 20° 安装，策略 20 Hz；对机器人参数、方块质量/摩擦与传感噪声做域随机化，渐进课程提高噪声位姿与动作正则；训练 ≤30 min，2× RTX 4090。(b) **Franka + Robotiq**：把瑜伽块从随机初始位姿移到固定目标位姿；开源相机 tracker 估位姿；200 Hz 直接力矩控制 7 个关节（夹爪保持闭合）；对初始位姿、关节位置/速度及动作/观测随机延迟做随机化，渐进课程扩大位移/朝向范围；训练 10 min，16× A100，成功判据为位置误差 ≤3 cm 且朝向误差 ≤10°。(c) **Franka 像素 PickCube**：输入 64×64 RGB，输出笛卡尔命令经闭式 IK 得关节命令；末端限制在二维 Y–Z 平面且始终朝下，动作含 Y/Z 移动与二值夹爪；单台俯视 D435、15 Hz、RTX 3090 推理；做光照/阴影/相机位姿/物体颜色等视觉域随机化与随机亮度扰动，加 ≤250 ms 随机抓取延迟；训练 10 min，1× RTX 4090（p.4–6 §IV-C；p.6 §IV-C3）。
6. **评测设置**：训练侧报告 DM Control 奖励曲线、不同 GPU 拓扑的训练 wallclock（Fig. 6）、像素环境 FPS（Fig. 7）与 RL 库对照（Fig. 8）；实机侧包括 LEAP 的连续成功旋转次数（10 trials，Table I）、Franka 非抓握重定向的成功率/位置/旋转误差（35 hardware trials，Table II）与像素 PickCube 的 12 次实机试验。上述部署均按作者口径为零样本、无额外微调（p.3–6 §IV；p.5 Table I；p.6 Table II）。

## 关键证据（页码 / 图号）

以下为原文报告值（页码为 PDF 物理页；Table I–II 位于正文）。本卡片没有重新运行代码或复现实机。

| 问题 | 论文报告的观测 | 原文位置 |
| --- | --- | --- |
| 覆盖范围与实机迁移宣称是什么？ | 环境分 DM Control、Locomotion、Manipulation 三类，资产取自 MuJoCo Menagerie；作者报告在不到 8 周内把状态与视觉策略部署到 6 个机器人平台：Unitree Go1、Berkeley Humanoid、Unitree G1、Booster T1、LEAP hand、Franka arm，并称可零样本迁移。 | p.2 §I–II；p.7 §V-b；p.4–6 §IV |
| 四足/人形需要多少训练时间，实机表现如何？ | Go1：joystick、handstand、footstand、fall recovery 四个策略均稳健迁移；先平地受限命令范围训练 ≤5 min（2× RTX 4090），再崎岖地形微调。人形：Berkeley Humanoid（6 DoF/腿）平地 <15 min，Unitree G1（29 DoF）与 Booster T1（23 DoF）<30 min，均 2× RTX 4090；在室内不同摩擦/地面顺应性上零样本行走与转向。 | p.4 §IV-B1–2 |
| LEAP hand 手内方块重定向有多稳？ | 7 cm 方块、目标 SE(3) 位姿、策略 20 Hz；训练 ≤30 min（2× RTX 4090）；10 次实机试验的连续成功旋转数为 3、27、8、2、15、3、4、1、3、5，中位 3.5、均值 7.1；作者称只是早期迹象，主要失败是方块卡在手指/掌心间及食指—拇指意外互锁。 | p.4–5 §IV-C1；p.5 Table I |
| Franka 非抓握瑜伽块重定向的零样本成功率与误差？ | 200 Hz 直接力矩控制 7 关节（夹爪闭合），成功阈值 3 cm 与 10°；训练 10 min（16× A100）；35 次硬件试验：成功率中位 100%、均值 85.7 ± 12.2%（均值 ±95% CI，下同）；位置误差中位 1.95 cm、均值 5.28 ± 3.26 cm；旋转误差中位 1.72°、均值 3.32 ± 1.59°。 | p.5–6 §IV-C2；p.6 Table II |
| 像素到实机的 PickCube 结果与条件？ | Franka Panda，单台 RealSense D435 俯视 RGB；输入 64×64、策略 15 Hz（RTX 3090 推理）；物体 2×2×3 cm，从随机位置抓取并抬高 10 cm；动作限制为 Y–Z 移动加二值夹爪；训练 10 min（1× RTX 4090）；12 次实机试验 100% 成功。 | p.6 §IV-C3 |
| 训练吞吐多快，主要瓶颈在哪里？ | LeapCubeReorient 在相同超参（如 8192 envs）下：1× RTX 4090 约 2080 s、8× H100 约 670 s（约 3× 加速）。像素环境正文报约 403,000（CartpoleBalance）与 37,000（PandaPickCubeCartesian）步/秒，未在该句注明分辨率；Fig. 7 的最高柱在 64×64，Cartpole 在 256/512 时标注 4.4×10^4/1.9×10^4 FPS。PPO 循环中物理+渲染+推理仅占总时长的 9%（Cartpole）与 43%（Franka），主耗时在 CNN 更新。 | p.6 §IV-D；Figs. 6–7 |

## 局限与不确定性

- **作者自述｜MJX/JAX 限制**：JIT 编译在 Playground 任务上需 1–3 分钟；接触相关计算量按场景中“可能的接触对”而非活跃接触数缩放（JAX 编译期需要静态形状）；作者认为 Warp、Taichi 等更灵活的框架可能绕开该限制，属于进行中的工作；基于 Madrona 的视觉训练仍处早期（p.7 §VI）。
- **作者自述｜功能与任务边界**：渲染暂不支持 deformable materials、moving lights、terrain height fields（p.3 §III）；DM Control 的像素端到端只做了 CartpoleBalance，更多环境留待未来（p.3 §IV-A）；LEAP 用单相机并留多相机扩展到未来（p.4）；Franka PickCube 把末端限制在二维 Y–Z 平面、只输出 Y/Z 移动与二值夹爪动作，作者称全笛卡尔/关节空间需额外相机视角与更多训练样本，本文未演示（p.6）。
- **外推边界｜“单 GPU 数分钟”不是所有任务的口径**：Go1 5 min / 2× RTX 4090（仅平地初训）；人形 <15 或 <30 min / 2× RTX 4090；LEAP ≤30 min / 2× RTX 4090；Franka 非抓握重定向 10 min 但用 16× A100；只有像素 PickCube 的 10 min 训练是 1× RTX 4090。训练快慢还取决于任务、GPU 拓扑和超参：Fig. 6 注称所有比较使用同一组超参（如 8192 envs），按拓扑调参留作未来，因此“3× 加速”并非按拓扑调参后的上限（p.4–6；Fig. 6）。
- **作者自述 + 外推边界｜实机样本少、方差大**：LEAP 仅 10 次试验，连续成功旋转次数中位 3.5、均值 7.1；作者自称“early signs”，均值被 27 次的高值明显拉高。Franka 非抓握 35 次试验平均成功率 85.7 ± 12.2%（CI 较宽，中位 100%）；PickCube 仅 12 次试验 100%。这些是特定硬件、特定任务与成功判据下的结果，不能直接外推到新物体、新相机、新光照或开放环境（p.4–6；Tables I–II）。
- **外推边界｜吞吐口径与对比**：Fig. 7 只计 physics+rendering，不是完整 PPO 吞吐；作者亦指出物理+渲染+推理仅占 Cartpole/Franka 总时长的 9%/43%，CNN 更新才是主耗时。正文的 403k/37k 没有注明分辨率（图 7 最高柱在 64×64；256/512 时 Cartpole 仅 4.4×10^4/1.9×10^4 FPS），且正文没有与 IsaacGym/Isaac Lab 的受控端到端对比（作者称附录 D.2 有 rough comparison，本卡片未核）。所有数字均来自原文，未独立复现代码或硬件（p.6 §IV-D；p.7）。

## 对我们项目的可检验启发

## 下一步
