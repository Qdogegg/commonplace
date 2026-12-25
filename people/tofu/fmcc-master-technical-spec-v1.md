---
id: d019a333-c11f-4c51-a39d-4b873166a25d
title: F-MCC Master Technical Specification v1.0
type: note
state: active
owner: tofu
project: thesis
created: 2026-12-02
updated: 2026-12-25
kind: personal
tags:
- 分形机器人
- 研究纲领
- 技术规范
---


**Fractal Morphology–Control Co-design**  
**分形形态与控制协同设计：研究纲领、数学定义、软件架构与实验规范**

版本：v1.0 · 2026-12-02  
状态：研究设计基线（Research Design Baseline），不是已实现或经实验证实的系统。  
用途：供研究者持续讨论、Codex 分阶段开发，以及后续论文 Methodology / Experimental Design 撰写。

---

## 阅读说明与决策状态

- **[确定]**：来自用户原始笔记及后续认可的共同架构；最新明确修订优先。
- **[基线]**：为实现共同架构而采用的第一代实现方案，可在有记录的验证后调整。
- **[待验证]**：尚无本项目真实器件、运行结果或充分证据，不能当作实验结论。
- **[扩展]**：保留研究价值，但不阻塞初期实现。

本规范不要求一次性完成所有模块。具体执行器、材料参数、合法尺寸范围、训练超参数和最终训练栈尚未锁定。本文提供设计与验收要求，不包含已经运行的项目代码或实际训练数据。

**关键修订（相对于前期讨论）**

1. 仅从 Fractofusus、Radial、Charnia 三个最小种子出发，不再人为构造 Research Seed。
2. 混沌机制与 IFS 耦合，属于生成规则 R 的一部分；不再另设独立的 Z 基因。关闭调制仅作为对照模式。
3. R/C/P 是每个同构 U 的组合运动能力，不是供遗传算法选择的三种不同零件。完整 U4 是共同的功能设计目标。
4. 数学母轴可以映射成多个完整 U；初期以端部承载接口和分段式 U+N 为装配基线。
5. Brax、JAX、具体 PPO 实现均不再是硬绑定。优先考察当代 MuJoCo Warp / Playground 生态，以实测兼容性、最小改动和可维护性选择现有框架。
6. 保留主动运动、被动顺应、物理可实现性、三维动力学和 GPU 并行训练。硬件价格不作为优化约束。
7. 旧笔记中的独立 R/C/P 器件、不同形态数学族和机械耦合优化仍有参考价值，但不与上述修订冲突地重新加入第一代基因空间。

## 目录

1. 研究目标与科学假设
2. 系统总架构
3. 数学符号与形态基因
4. 最小种子与分形递归语法
5. Fractal–Chaos 耦合、变异与分形保持
6. U4+N 物理构造和参数库
7. 物理实体化映射与 Assembly IR
8. 身体编译器与动力学
9. 训练基础设施与框架选型
10. 跨尺度分形控制器
11. 任务与评价体系
12. 双层优化与种群进化
13. 科学对照、统计及虚实耦合
14. 软件结构、数据契约与实验管理
15. 开发里程碑和验收标准
16. 决策清单与待解决问题
17. 原始笔记溯源与参考资料

---

# 1. 研究目标与科学假设

## 1.1 核心研究问题 [确定]

能否将自然界中的递归、自相似和非线性演化规律转化为机器人身体的生成规律，使身体本身参与智能行为形成，并最终能够在真实物理世界中制造和控制？

从分形数学出发，以具有主动运动能力的同构物理单元作为基本构造元素，通过递归、连接、组合、分化、遗传和学习，生成具有不同形态、不同运动方式和不同功能的机器人。

身体不只是一组被控制器操纵的关节。合理的拓扑、柔顺性、尺度关系和机械传动可能承担部分环境适应与运动协调工作。研究目的不是追求无控制器或尽可能少的主动驱动器，也不是将分形作为既有夹爪的装饰或几何描述。

原始讨论中，用户曾复现 2025 年分形夹爪研究，并指出其功能偏向抓取、末端机构以被动适应为主，以及机械形态美感方面的局限。这构成研究动机，而非针对该论文作出未经实验数据支持的普遍性能判断。

## 1.2 研究目标

| 目标                 | 定义                             |
| ------------------ | ------------------------------ |
| Generative         | 从紧凑的数学生成规律产生复杂身体，而非逐个设计零件位置    |
| Functional         | 通过任务学习与进化发现运动、支撑、操作和适应能力       |
| Active & compliant | 同时保留主动运动和真实被动顺应                |
| Multiscale         | 复用同构运动单元，并探索尺度层级与动力学关系         |
| Controllable       | 通过模块化、尺度条件化和递归协调学习控制器          |
| Embodied           | 仿真构造受物理接口、传动、材料和器件限制           |
| Aesthetic          | 保留分形数学的几何秩序与机械形态统一；初期不设置主观美学奖励 |

## 1.3 主要科学假设（均待验证）

- H1：递归及自相似的生成编码可能提高形态搜索的表达效率、可学习性和功能分化能力。
- H2：分形曲线的几何折叠、分支和层级组织可能产生不同尺度的伸缩、弯曲、力传递及环境适应能力。
- H3：IFS 与有界非线性动力系统耦合可能产生具有结构关联的形态分化，并提高进化搜索效率；不先验认定混沌优于随机扰动。
- H4：同构、多尺度的物理身体可能有利于局部控制规律共享及跨尺度迁移。
- H5：在普通机械连接图之外，利用分形生成谱系可能进一步改善控制协调和学习效率。
- H6：在相近驱动资源及任务条件下，分形拓扑与柔顺性可能降低主动控制补偿、控制频率需求或扰动后的恢复成本。
- H7：形态与控制器的跨代共同继承可能提高协同进化效率。

不能将有限阶物理分形等同于理想数学分形；几何自相似不自动推出动力学自相似、可制造性或控制优势。失败或负结果同样属于有效科学结果。

# 2. 系统总架构 [确定]

```mermaid
flowchart TD
    GA[Outer GA: generative rules] --> G[Fractal–Chaos Generator]
    G --> B[Morphology IR]
    B --> M[Embodiment Mapper]
    PL[Physical Library: U4 / N] --> M
    M --> A[Assembly IR]
    A --> C[Body Compiler]
    PL --> C
    C --> V[Model Validation]
    V --> SIM[MuJoCo GPU Environment]
    T[Task / Curriculum / Domain Randomization] --> SIM
    SIM <--> RL[Inner RL: C0–C3 Policy + PPO]
    RL --> EV[Independent Evaluation]
    EV --> GA
    EV --> AR[Experiment Archive]
    RL --> AR
    C --> AR
```

基本链条：

$$
g\xrightarrow{\mathcal G}B
\xrightarrow{\Phi_{\mathcal E}}\mathcal A(U,N)
\xrightarrow{\mathcal C}(\mathrm{MJCF},\mathcal I,\mathcal M)
\xrightarrow{\mathrm{simulation+RL}}\theta_B
\xrightarrow{\mathrm{evaluation}}F_B(g).
$$

其中 \(\mathcal I\) 是控制与感知索引，\(\mathcal M\) 是元数据。数学层、物理装配层和仿真层分别具有可追溯的表示。GA 只通过合法的生成规则改变身体；RL 只改变运动策略，不能在运行中偷偷改变身体拓扑或质量。

## 2.1 复用现有框架的原则

**自研研究贡献**：分形–混沌生成器、基因操作、物理映射、U/N 参数化编译、分形控制结构、跨形态进化调度和科学评价。

**优先复用**：MuJoCo 物理、GPU 后端、已有 PPO/GA 基础组件、任务环境框架、观测与动作接口、批量 rollout、训练日志、checkpoint、域随机化、可视化及部署工具。

不重复实现碰撞检测、物理求解器、PPO 核心更新或完整 GUI。仅当现有接口无法满足明确研究要求且已记录原因时，才实现必要扩展。保持上游修改最小、可审计、可升级。

# 3. 数学符号与形态基因

## 3.1 符号

| 符号 | 意义 |
|---|---|
| \(g=(S,\mathcal R,\mathcal H,\mathcal E)\) | 形态基因 |
| \(S\) | 全局种子及整体发育组织 |
| \(\mathcal R\) | 局部生成规则库、调用关系、IFS 与非线性调制 |
| \(\mathcal H\) | 生长、停止、分化与递归限制 |
| \(\mathcal E\) | 物理实体化规范/参数库版本 |
| \(A\) | 归一化数学母轴 |
| \(B_{\rho,n}\) | 规则 \(\rho\) 生成的有限阶数学子结构 |
| \(L_v\) | 数学轴线 v 的参考长度 |
| \(\sigma_i\) | 母轴上的归一化生长位置 |
| \(r_i\) | 子结构相对数学尺度比例 |
| \(p_i\) | 参考接口或安装方向类别 |
| \(Q_{p_i}\) | 由接口模板确定的参考旋转矩阵 |
| \(s_i\) | 物理 U 的实际归一化尺度 |
| \(z_v\) | 数学生成过程的非线性状态，非真实运动时间 |
| \(q_U\) | U 的宏观变形坐标 |
| \(\boldsymbol\xi_U\) | U 的完整内部机械坐标 |
| \(a_i\) | U 的四路归一化主动指令 |
| \(X_i\) | 参考或动态空间位姿（齐次变换） |
| \(N_U\) | 实际 U 实例数量 |
| \(\theta\) | 策略网络参数 |
| \(b_{\rm train}\) | RL 环境交互预算 |
| \(\omega\) | 环境、物理扰动及任务实例参数 |

避免将 \(r\)、\(s\)、\(\sigma\) 混用：它们分别对应数学递归尺度、真实物理尺度、母轴上的安装位置。生成迭代序号与真实仿真时间 t 必须分离。控制器的层级协调特征使用 \(c_v^{\rm coord}\)，不与混沌变量 z 混用。

## 3.2 MGU 与 MEU

- Minimum Generative Unit（MGU）：数学构造原语，如线段、曲线、三角形、空间体。第一代采用带内部生长点的轴线及其递归子结构。
- Minimum Embodied Unit（MEU）：实体运动单元 U。N 是辅助承载与连接构件。
- Recursive Composition：完整的可运动子结构可以作为下一次数学缩放及组合的对象，而不只复制单个机械零件。

MGU→MEU 不强制一对一。物理映射保留主要几何组织及连接关系，但受真实接口尺寸、尺度和动力学限制。理想数学自相似不能通过无限缩小电机实现。

## 3.3 基因定义 [确定]

$$g=(S,\mathcal R,\mathcal H,\mathcal E).$$

| 基因 | 内容 | 初期策略 |
|---|---|---|
| S | 家族、根轴布局、参考全局尺寸、整体组织 | 家族内可进化；家族身份保留 |
| R | 生成指令、规则调用图、耦合非线性参数、尺度、生长位置、接口类别 | GA 的主要搜索空间 |
| H | 最大深度、局部生长/停止与分化条件 | 可进化 |
| E | 物理映射策略、可用接口、同构单元模板、尺度和物理限制 | 第一阶段固定版本 |

固定 E 不等于固定身体尺寸；S、R、H 改变数学几何后，映射器仍可生成不同实际尺度的 U。E 控制尺度到物理参数的合法映射，禁止 GA 通过虚构驱动力或材料特性提高奖励。

# 4. 最小种子与分形递归语法

## 4.1 归一化数学空间

采用二维参考形态、三维物理运动。统一局部母轴 \(+x\) 方向，参考平面为 xy，局部 z 为平面法向。记录三维右手坐标系；真实运动不限制在 xy 平面。

$$A=\{(x,0,0)\mid 0\le x\le1\}.$$

一般 IFS 相似变换：

$$T_i(x)=r_iR_ix+t_i.$$

结合当前参考接口约束：

$$T_{\rho,i}^0(x)=r_iQ_{p_i}x+\sigma_i e_x.$$

这里 Q 是参考安装方向，而非 U 的主动轴向旋转或弯曲状态。对于有实际厚度的 N，\(\sigma_i e_x\) 是理想数学生长点，真实端口坐标由物理映射器计算。

在长度 L 的母轴中，平移为 \(\sigma_i L e_x\)，子轴长度为 \(r_i L\)。统一使用归一化子结构递推，避免重复乘以 L。

## 4.2 生成指令与递归

$$b_{\rho,i}=(\sigma_i,r_i,p_i,\rho_i),\qquad
\rho=(b_{\rho,1},\dots,b_{\rho,m_\rho}).$$

其中 \(\rho_i\) 指下一代局部规则的 ID。

$$B_{\rho,0}=A,$$
$$B_{\rho,n+1}=A\cup\bigcup_{i=1}^{m_\rho}T_{\rho,i}^0(B_{\rho_i,n}).$$

这里保留每一级母轴，不是将母轴全部替换成无连接的点集。该构造属于带保留母轴的递归生成系统，借鉴 IFS 空间变换与 L-System 规则替换；不能在缺少条件时声称它就是标准齐次 IFS 吸引子。

递归复制整个子结构。实现时维护轴 ID、父轴、局部位置、参考方向、规则 ID、尺度、生成路径和深度。几何交叉不自动建立连接。

## 4.3 最小种子（只采用此类种子）[确定/基线]

各家族的初始根轴长度为 L0，L0 由实验配置给出。初始组织方向属于种子定义，不是独立的关节角度基因。

| 家族 | 整体组织 | 初始局部规则 | 家族身份约束 |
|---|---|---|---|
| Fractofusus (F) | 双向根轴，方向 0、π | 成对 P | 双向主体组织 |
| Radial (R) | 三方向根轴，初始等间隔 120° | 成对 P | 径向主体组织，后续允许合法方向数量变化 |
| Charnia (C) | 单向根轴 | 交错 A | 主轴上的交错生长组织 |

$$K_n^F=B_{P,n}\cup R_z(\pi)B_{P,n},$$
$$K_n^R=\bigcup_{j=0}^{p-1}R_z(2\pi j/p)B_{P,n},\quad p=3\text{ initially},$$
$$K_n^C=B_{A,n}.$$

这些名称表示受到自然形态启发的工程抽象，并非化石的精确生物重建。全局方向在物理层需要合法根节点接口支持。

局部初始规则：

| 规则 | 生长位置 σ | 尺度 r | 接口方向 |
|---|---|---|---|
| P / Paired | (0.5, 0.5) | (0.4, 0.4) | \(p_+,p_-\) |
| A / Alternating | (1/3, 2/3) | (0.4, 0.32) | \(p_+,p_-\) |

基线接口参考角可先用 ±60°，只为确定性数学生成和装配测试；真实 N 的方向、尺寸及包络仍需 M2 确定。以前图示中的 ±50°、±55°、±65° 等均是示例，不构成额外连续角度基因。

```text
Paired P                         Alternating A
      child +                           child +
        /                                 /
root---N---tip                   root---N------N---tip
        \                                        \
      child -                                  child -

N: structural branching junction (ideal axis intersection in mathematics)
```

不另建复杂 Research Seed。由最小种子自动迭代，生成初始种群及更复杂后代。

## 4.4 递归深度及数量

第 0 层为根轴组织，第 1 层为根轴首次生长，第 2 层为其子轴再次生长。正式初期研究以深度 2–3 为主，深度 0–1 用于验证。

若每条展开的母轴有 b 个不同内部生长位置、m 个直接子轴，末端未展开的轴映射为一个 U，则同一规则完整递归时：

$$u_0=1,\qquad u_{n+1}=b+1+mu_n.$$

成对 \(u_{n+1}=2+2u_n\)，交错 \(v_{n+1}=3+2v_n\)，所以
\(u_n=3\cdot2^n-2\)，\(v_n=4\cdot2^n-3\)。

| 深度 n | 单根 P | 单根 A | F 的 U 数 | R 的 U 数 | C 的 U 数 |
|---:|---:|---:|---:|---:|---:|
| 0 | 1 | 1 | 2 | 3 | 1 |
| 1 | 4 | 5 | 8 | 12 | 5 |
| 2 | 10 | 13 | 20 | 30 | 13 |
| 3 | 22 | 29 | 44 | 66 | 29 |

理论独立主动输入为 \(4N_U\)；上述数量不包括 N、根节点、真实安装空间或额外物理零件。规则变异、选择性递归和新的映射方式会改变计数，不得硬编码此表作为通用形态规模。

# 5. Fractal–Chaos 耦合、变异与分形保持

## 5.1 非线性动力学与 IFS [确定]

非线性状态调制的是生成规律，而不是控制器的实时运动。以 Logistic Map 作为第一代模型：

$$z_{k+1}=f_\mu(z_k)=\mu z_k(1-z_k),\quad z_0\in(0,1),\quad 0\le\mu\le4.$$

$$
(r_{v,i},\sigma_{v,i},p_{v,i},\rho_{v,i})
=\Psi_{\rho,i}(z_v;\eta_{\rho,i}).
$$

$$
T^0_{v,i}(x)=r_{v,i}Q_{p_{v,i}}x+\sigma_{v,i}e_x.
$$

\(\Psi\) 将非线性状态映射至合法的几何参数及离散规则/端口选项。例如：

$$r_{v,i}=r_{0,i}[1+\varepsilon_{r,i}(2z_v-1)].$$

这不是额外一套逐分支参数编码；它替换生成规则内部相应参数的产生方式。参数边界通过有界变换或合法域参数化实现。禁止先生成非法位置再悄悄改变几何。

## 5.2 非线性状态传递 [基线候选，M1 实测后定稿]

必须显式定义和版本化，不使用遍历顺序隐式驱动全局随机状态。

- `level_shared`：同层同规则共享状态；对称复制组共享相同的调制结果。适合检验有序多尺度变化。
- `lineage_local`：每个生成子结构维护自己的状态，从父结构与稳定的分支槽 ID 确定性地产生下一状态，允许局部分化。以配置化的有限次 \(f_\mu\) 迭代作为简单候选；是否增加子分支偏移或更换映射需记录。镜像/径向对称组可共享状态。
- `modulation_off`：调制幅度为 0，退化为固定生成规则，作为必要对照。
- 生成时冻结参数和随机种子；任何父→子状态计算必须可重放，保存状态轨迹及其对应的 IFS 参数。

在递归深度 2–3 时，仅凭短序列不能证明混沌优势，且并非所有 \(\mu\) 都处于混沌区间。需要比较固定 IFS、直接参数化、匹配分布的随机调制以及非线性耦合。必要时研究非线性系统迭代次数与空间递归次数分离的设计；不得默认这种增加计算的方式有益。

## 5.3 变异与选择性生长

| 操作                           | 影响                                |
| ---------------------------- | --------------------------------- |
| Scale / site mutation        | 修改合法尺度比例和生长位置；改变使用同一规则的多处结构       |
| Port mutation                | 在兼容接口类别间选择，不独立调节连续安装角             |
| Grammar mutation             | 增删生成指令、复制规则、修改规则递归调用、P/A 合法替换     |
| Developmental mutation       | 修改终止、继续、分化规则与最大深度                 |
| Nonlinear mutation           | 修改 \(\mu,z_0,\eta,\Psi\) 的合法可进化部分 |
| Global organization mutation | 家族内根轴组织、数量或全局尺度变化                 |
| Crossover                    | 在兼容规则入口/出口之间交换完整规则及其依赖            |

同一数学生长位置上的成对子分支应作为一组生成，不能因数值舍入误差变成两个不合理的近邻 N。终止条件由 H 与合法尺度域共同决定，避免不必要的任意逐节点掩码；保留局部差异但仍要求递归规律被复用。

## 5.4 Fractal Preservation Constraint [确定原则，阈值待定]

$$\mathcal G_{\rm valid}=\mathcal G_{\rm fractal}\cap\mathcal G_{\rm physical}.$$

第一阶段候选需满足：

1. 存在至少两次有效递归生成（测试用深度 0–1 明确豁免）。
2. 至少有一条真实发生的跨尺度重复生成规则，而不是只调用空递归。
3. 存在可辨识的尺度层级及生成谱系。
4. 实体化后主要连接与尺度组织仍保留；不能通过删去多数小分支使普通拓扑冒充分形身体。

严格重复规则可形成有限阶自相似；局部分化属于分形衍生结构。分形维数可作为描述性指标，在有限尺度范围内报告估计方式及误差，不作唯一判据。选择性递归不能仅以极少量残余分支绕过保持约束；后续根据可行空间定义规则复用覆盖率与结构保真阈值。

## 5.5 Morphology IR

最少字段：schema_version, genome_id, morphology_id, family, reference_frame, units, root_axes, axes, growth_sites, symmetry_groups, nonlinear_trace, validity_report。

每个 axis：axis_id、parent_axis_id、rule_id、lineage_path、depth、reference_pose、length、relative_scale、attachment_sigma、port_class、branch_slot、growth_state。几何对象与生成谱系分别存储，避免集合并运算抹去相同几何的来源。

# 6. U4+N 物理构造与参数库

## 6.1 同构主动单元 U [确定]

$$U=\operatorname{Compose}(R,C,P),\qquad
q_U=(\varphi,\theta_x,\theta_y,\lambda)^T,\quad
\lambda=L(t)/L_0.$$

R：绕单元基座纵轴主动旋转；C：两个空间方向的弯曲模式；P：轴向伸缩；被动顺应来自物理结构，不另虚构电机。

同构指统一运动原理、结构族、接口和控制语义；不要求所有单元具有相同尺寸，也不要求尺度缩小后真实驱动器能完全同比例制造。

注意：此处的 \(\theta_x,\theta_y\) 是两个弯曲模式坐标，可在实现中定义为局部横向坐标系的曲率积分分量；不要误认为其中一个必然是绕纵轴的第二个扭转关节。q_U 是宏观降阶描述，不能唯一表示所有被动变形状态。

## 6.2 U4 候选构造 [基线/待验证]

- 端部独立轴向旋转驱动（初期有限角度）。
- 弹性中心骨架或等效弹簧结构；若干肌腱导向盘。
- 3 根独立收放肌腱，围绕中心轴约 120° 排列。
- 两端具备独立设计的刚性承载与连接接口。
- 同一单元中差动肌腱驱动产生空间弯曲，共同收放改变长度；弹性恢复产生伸长。
- 第一代优先局部驱动器；远程/层级传动保留为候选，若选择必须计入额外路径耦合、摩擦、松弛及负载。

三肌腱+弹性回程不意味着拥有超过自由长度的主动推力；基座旋转不等于柔性材料主动扭转。四路输入不保证所有状态下四个宏观运动模式均独立可控（可能存在松弛、饱和、载荷及奇异性）。不得将 U4 候选方案表述为已验证真机。

在理想短段、恒曲率、小变形近似下，令肌腱偏置 e，布置角 \(\phi_j=2\pi(j-1)/3\)：

$$\Delta l_j\approx\Delta L-e(\theta_x\cos\phi_j+\theta_y\sin\phi_j).$$

$$\Delta L=\tfrac13\sum_j\Delta l_j,$$
$$\theta_x=-\frac{2\Delta l_1-\Delta l_2-\Delta l_3}{3e},
\qquad\theta_y=-\frac{\Delta l_2-\Delta l_3}{\sqrt3e}.$$

这是初期运动学关系/校验依据，不是仿真中的强制位置设置。

## 6.3 连接节点 N [确定/基线]

N 承载并连接 U、决定参考安装方向、分支及跨尺度适配。不作为独立主动关节，不要求自重构或自主对接。

接口应定义机械定位、紧固、允许力/力矩、包络、局部坐标系、电源与通信通道。远程肌腱如有需求另定义传动通道。

- Root N：双向、径向或单向根轴接口。
- Branch N：成对生长的四向节点、交错生长的三向节点。
- Adapter N：跨尺度安装适配；其质量、体积及刚度不能忽略。
- 串联与端部接口：允许固定连接。不得重复计入端盘的质量、长度或主动自由度。

端口方向/尺寸由具体 N 模板确定。新增方向通过合法连接器版本或可用端口选择实现，不重新开启独立连续角度优化。

## 6.4 中部生长的两个物理方案

**方案 B（第一代基线）：分段式母轴。**

数学母轴根据内部生长点分段，每段由完整 U4 实体化，在分段之间使用 N；子 U 的固定输入端装在 N 上。一个 U 的末端运动带动 N 与其后续机械子树，分支自身仍可独立动作。

**方案 A（扩展）：连续母轴的中部承载环。**

为完整 U 的内部柔性区域设计可承载侧分支的固定环，允许母体肌腱滑动并保持适当伸缩、弯曲和旋转。其力学、应力集中及传动耦合比方案 B 更复杂。不能将普通肌腱导向盘直接假设为承载接口。

二者参考几何可能相同，但动力学不等价。第一代编译器无需实现 A。

## 6.5 参数化物理库

$$U_s=\mathcal U(s,\boldsymbol\eta).$$

| 参数类别 | 需要记录的属性 |
|---|---|
| Geometry | 实际安装长度、有效柔性长度、直径、端盘、偏置、驱动器封装 |
| Mass & inertia | 骨架、驱动器、连接器、电路及载荷的质量、质心与惯量 |
| Compliance | 弯曲、轴向、必要时扭转刚度；阻尼、摩擦、非线性/滞回适用范围 |
| Actuation | 角度、放线长度、速度、张力、力矩、效率、预紧、响应时延 |
| Interfaces | 尺寸、局部位姿、兼容范围、最大载荷、连接及电缆约束 |
| Sensing | 编码器、IMU 等可部署候选传感器；噪声、偏置、延迟 |
| Provenance | 单位、来源、测量条件、置信范围、适用尺度、假设、版本 |

P0 理论/候选假设，P1 文献实验，P2 真实器件规格/外部测试，P3 本项目原型辨识。来源类别不是自动的准确度排名。文献中的某个刚度不能直接认定为 U4 的测量值。

初期使用 literature-grounded physical modeling（不要求立即制作真机）。应为每个参数建立可核查依据或明确假设，并在合理范围内开展灵敏度分析。无来源或制造上明显不合理的参数不能用于支持物理可行性结论。

## 6.6 跨尺度物理关系

在几何相似且同材料的理想骨架假设下：

| 属性 | 尺度律 |
|---|---|
| 长度 L | \(s\) |
| 截面 A | \(s^2\) |
| 骨架质量 m | \(s^3\) |
| 截面二次矩 I | \(s^4\) |
| 质量转动惯量 \(I_m\) | \(s^5\) |
| 等效轴向刚度 EA/L | \(s\) |
| 等效弯曲转动刚度 EI/L | \(s^3\) |
| 理想特征时间 \(\sqrt{I_m/k_\theta}\) | \(s\) |

$$\Pi_g=mgL/k_\theta,\qquad \Pi_g(s)\propto s$$

仅对上述理想自重模型成立。真实电机、线缆、连接器及后续子树负载可能不服从该尺度律。质量和惯量应分部件建模、通过坐标变换合成；不直接把总机电质量和驱动力都按 \(s^3\) 缩放。压缩弹簧应使用等效刚度数据/合适的弹簧模型，而非无条件应用实心梁公式。

# 7. 物理实体化映射与 Assembly IR

## 7.1 映射算子

$$\mathcal A=\Phi_{\mathcal E}(B),$$

其任务是把数学轴线和递归生长点转换为合法 U/N 装配体。

流程：解析所有轴及其生长点 → 合并语义上相同的生长位置 → 按位置排序分段 → 在生长点配置可承载 N → 匹配相容端口 → 求真实安装长度及尺度 → 检查几何、载荷和传动 → 输出 Assembly IR 或结构化拒绝原因。

对一条参考长度 L 的轴：

$$\Sigma=\operatorname{sortunique}(\{0,\sigma_1,\ldots,\sigma_b,1\}),$$
$$D_j=L(\Sigma_{j+1}-\Sigma_j),$$
$$L_{U_j}=D_j-d_j^- -d_j^+.$$

最后一式仅用于两端实际端口共线且沿轴有给定占位长度的情况。一般情况下使用完整三维端口变换计算端点位置、轴向方向和剩余长度，不能只减 N 的直径。

示例：L=300 mm，P 规则 r=0.4，N 各端口沿轴占用 8 mm，外端不另扣除。母轴两段数学长 150 mm、实际安装长 142 mm；两个分支数学长 120 mm、实际安装长 112 mm。仅为示例，并非真实选型。

## 7.2 接口坐标与运动继承

设 N 的端口局部刚性变换为 \(P_{N,p}\)，对接变换为 \(M_{\rm mate}\)，则：

$$X_{U,\mathrm{in}}^0=X_N^0P_{N,p}M_{\rm mate}.$$

对由上游 U 带动的 N：

$$X_N(t)=X_{a,\mathrm{in}}(t)H_{U_a}(s_a,\boldsymbol\xi_a(t))M_{aN},$$
$$X_{j,\mathrm{in}}(t)=X_N(t)P_{N,p_j}M_{\rm mate},$$
$$X_{j,\mathrm{out}}(t)=X_{j,\mathrm{in}}(t)H_{U_j}(s_j,\boldsymbol\xi_j(t)).$$

H 表示实际输入到输出的运动学变换，包括真实内部被动坐标。只有采用明确降阶形状假设时才可用宏观 q_U 代替完整 \(\boldsymbol\xi\)。

数学上的 \(Q_p\) 是接口参考方向；实际变形中下游分支随上游运动继承空间位姿。不得对所有物理分支施加彼此独立的世界位姿控制。

## 7.3 Assembly IR

| 对象 | 最低字段 |
|---|---|
| Unit | unit_id, axis_id, segment_index, lineage_path, profile_id, scale, install_length, reference_pose, in/out_port, inertial/elastic/actuator profile |
| Node | node_id, node_template, reference_pose, ports, inertial_profile, envelope, branch_site_id |
| Port | port_id, local_transform, mate_type, size_class, load_limits, pass-through |
| Connection | upstream_id/port, downstream_id/port, mating_transform, connection_type |
| Assembly | assembly_id, morphology_id, physical_library_version, root_id, unit/node lists, connections, mapping_trace, validation_report |

要求连通、端口不重复占用、装配方向一致、长度与包络合法；初期装配拓扑为树（闭环结构扩展）。数学生成树不等于机械装配树。若 N 无额外自由度，可以与上游末端固定刚体合并，但保留其质量、碰撞及 ID 信息。

若候选形态不能实现，应明确返回失败类别：尺寸不足、端口不匹配、冲突、超载风险、模型不支持等。禁止隐式剪枝、随意改方向、重叠几何或降低物理标准以通过验证。

# 8. 身体编译器与动力学

## 8.1 编译器输入与输出

$$
(\mathrm{MJCF},\mathcal I,\mathcal M)
=\mathcal C(\mathcal A,\mathcal L_U,\mathcal L_N).
$$

使用现有 MuJoCo XML/MjSpec 能力完成模型创建，复用官方加载与检查工具。不编写新的物理求解器。

输出独立的机器人模型（可组合到任务场景），包括完整 MJCF 或等价 MjSpec 生成产物、资源、参数库版本、编译配置、U/N 到刚体/关节/传感器/执行器映射、物理与生成谱系图。

## 8.2 U4 降阶动力学 [基线]

第一代采用离散弹性骨架，初始建议 3 个弹性节段作为待检验基线，使用 1、3、6 等节段做收敛对照。

若每节段具备两个横向弹性弯曲和一个轴向弹性伸缩自由度，则 U 的内部机械自由度数为 \(1+3m\)（不含整机浮动根）。m=3 时为 10，只有 4 路独立主动输入。实际编译模板若需额外电机状态，须单独报告物理自由度和驱动通道，不冒称 4 个独立几何关节。

$$k_{\rm bend,seg}=EI/\Delta L,\qquad k_{\rm axial,seg}=EA/\Delta L$$

作为理想等效梁近似的离散尺度规律。改变节段数量时重新计算相应刚度、质量、惯量和阻尼；验证整段静态/动态响应的收敛，而不是直接复用相同关节刚度。

| 物理对象 | 候选 MJCF 表达 |
|---|---|
| 旋转基座 | hinge + 有界执行器 |
| 弹性空间弯曲 | 局部正交 hinge + stiffness/damping |
| 轴向变形 | slide + stiffness/damping/range |
| 肌腱路径 | spatial tendon + sites |
| 传动 | pull-only tendon actuator 或经验证的 GPU 兼容等效力 |
| N | 固定连接 body/geom/inertial |
| 传感 | site、sensor、执行器编码器语义 |
| 整机根 | free joint（完整移动机器人） |

需要避免相邻弹性段碰撞几何的非物理自穿透，也不能为了速度关闭全部非邻接自碰撞。碰撞排除必须具有机械依据。关节限位、质量、惯量、阻尼、碰撞参数应在模型中明确。

## 8.3 四路驱动与真实张力

$$a_U=(a_R,a_{T1},a_{T2},a_{T3})^T\in[-1,1]^4.$$

执行器接收有限旋转角和三路目标放线长度，经过尺度映射、行程/速度/输出限制。以第 j 根肌腱为例：

$$T_j=\min(T_{j,\max},k_{T,j}[l_j(\boldsymbol\xi)-l_j^*]_+),\quad [x]_+=\max(0,x),$$
$$\tau_T=-J_l(\boldsymbol\xi)^T T,\qquad J_l=\frac{\partial l}{\partial \boldsymbol\xi}.$$

这是拉索弹性传动的候选模型。张力非负，松弛无推力。若使用 MuJoCo tendon actuator，要确认 gear 符号、执行力范围、目标长度、动力学、肌腱限位与松弛行为一致；不能仅添加位置伺服而产生虚假推力。必要时采用支持批量 GPU 的确定性控制计算，不引入每一步 CPU 往返。

旋转输入和肌腱放线输入必须分别受真实驱动能力限制。被动关节不得直接由 RL 设置位置。固定指令下应能在外力作用下产生真实动力学变形。若局部控制刚度过高会掩盖被动顺应，需要记录并研究。

## 8.4 三层验证

- 数学合法性：递归规则、谱系、分形保持、尺度及接口候选。
- 物理装配合法性：连通、占位、端口兼容、干涉、有限尺寸与封装、分支负载和力矩估算；区分估算与确认。
- 仿真合法性：模型成功加载、GPU 后端支持、有限状态、关节/传动正确、无持续非物理穿透、力/能量合理、代表性 rollout 稳定。

所有失败写入结构化报告，不应因 NaN/超时而让整个种群崩溃。仿真失败不是成功的零奖励训练结果；应分别记录拒绝、数值失败、预算耗尽与任务失败。

# 9. 训练基础设施与框架选型（最新修订）

## 9.1 技术方向 [确定]

保持 MuJoCo 系列、MJCF/MjSpec 和 GPU 加速物理训练。PPO 是第一代 RL 算法基线；Brax、JAX、PyTorch、RSL-RL 及具体上游框架由 M0 兼容性选型确定。不能把不同物理拓扑的机器人强行当作普通域随机化参数或假定可以无代价放进同一批 GPU 世界。

截至 2026-12-02，官方 Playground 主线已经采用 MuJoCo Warp、reaf-sim 及 PyTorch，并提供 RSL-RL 的训练工作流；2026-11-09 公告发布了 Playground 1.0，原 RSS 2025 的 JAX/MJX 环境保留在 rss2025。Warp 是物理计算后端，RSL-RL/Brax 是训练生态中的学习组件，不是相同层级的替代品。参见第 17 节官方资料。

## 9.2 候选路线与选择理由

| 路线 | 物理 | 训练 | 评估定位 |
|---|---|---|---|
| A：官方 Playground + reaf-sim | MuJoCo Warp | PyTorch + RSL-RL PPO | 首选验证；官方新架构具有设备/任务层分离和 sim-to-real 工作流 |
| B：mjlab | MuJoCo Warp | PyTorch + RSL-RL PPO | 若实体组合、任务管理和自定义模型接口更适合动态形态，则优先采用 |
| C：Playground rss2025 | MJX-Warp 或 MJX-JAX | 兼容 Brax 或已有其他训练入口 | 可复用原论文生态，作为兼容性和性能备选 |
| Native MuJoCo | 原生求解器 | 不作为主要大规模训练栈 | 参考动力学、调试、可视化和复核 |

官方新路线中的 DeviceLayer/TaskLayer 设计有利于分离真实硬件 I/O 与任务逻辑。若采用该框架，Actor 的实际可获得观测通过设备接口提供，特权 critic 信息通过明确受控的训练专用接口处理，而非破坏部署接口。具体是否支持自定义策略及特权观测的最少改造方式必须实际检查。

只选择一套主要训练栈，不长期维护三套完整系统。保留轻量 backend/learner adapter 契约使未来替换可控。

## 9.3 M0：Framework Qualification / ADR（架构决策记录）

Codex 必须先检查目标机 GPU、驱动、CUDA、操作系统、Python 与上游版本。优先执行 A 的官方 GPU 参考任务；如不适合则评估 B、C。不可凭“最新”或官方基准速度直接断定适合 F-MCC。

对候选路线使用同样的最小探针（后续 M2/M3 复验）：

| 探针 | 通过要求 |
|---|---|
| Reference task | 官方 GPU 任务成功并实际完成至少一次 PPO 更新 |
| Custom model | 可加载动态生成的 MJCF/MjSpec，模型拓扑变化可重新构建环境 |
| Tendon & compliance | 弹性关节、空间肌腱、单向受拉、传感器及限制语义正确 |
| GPU execution | 目标硬件真实 GPU 批量 step；无隐式逐步 CPU 回传或 CPU 训练回退 |
| Policy extension | C0 可直接复用；共享局部策略及图/层级 actor 具有合理扩展入口 |
| Asymmetric observation | 部署观测与训练特权观测可分离 |
| Reproducibility | 可保存/恢复模型和策略，记录版本及随机种子 |
| Domain randomization | 支持所需的质量、摩擦、刚度等批内随机化或明确替代办法 |
| Performance | 测量 cold start、编译/构建、GPU 内存、rollout 及完整 PPO 吞吐 |
| Maintenance | 评估改动的核心上游文件数量、复杂度、测试覆盖及版本兼容性 |

采用硬门槛优先，再比较实测性能与最小改动。使用原生 MuJoCo 复核单 U 和小装配的响应；差异容许范围需根据模型和数值误差定义并记录。公开文档的功能支持不能代替这些测试。

如目标 GPU 不可用，明确停止 GPU 训练验收；允许 CPU 进行独立的 XML/运动学/小模型诊断，但不能冒充主要训练成果。锁定实测可用版本、依赖文件、上游 commit、驱动及硬件信息。版本改变需重新跑兼容性探针。

## 9.4 跨形态并行与缓存

初期每个候选拓扑独立建立模型和环境实例，在相同模型上进行大量并行 rollout。对结构完全兼容的候选，未来可共享部分编译或模型参数批处理。

缓存至少区分：拓扑、关节/执行器/肌腱结构、几何类型、传感器及静态配置、任务场景、后端版本、solver 选项与编译/图捕获相关维度。动态物理参数及模型资产也要有对应版本与内容标识。不要只按 U 数量缓存。

记录候选模型构建耗时、GPU kernel/JIT/CUDA graph 开销（按实际后端）、每次 rollout 速度、实际训练吞吐和峰值显存。不要假定所有后端都会使用 JAX JIT；使用 Warp 时按其实际模型构建、kernel 编译和图捕获机制设计。

# 10. Scale-conditioned Fractal Controller

## 10.1 动作与观测契约 [确定]

每个 U 拥有固定四路主动输入。全身体动作张量为 `[N_U, 4]`，可由 adapter 展平到 `[4*N_U]`；GPU 批次形状为 `[batch, N_U, 4]`（同拓扑批）。

$$u_i=\mathcal D_{s_i}(a_i),\qquad
l^*_{ij}=l^0_{ij}+a_{Tj,i}\Delta l_{ij,\max}.$$

对不对称的实际收放区间，使用相应分段映射和限幅。旋转目标按有限行程映射。动作经过速率限制、低层驱动控制和动力学，不直接成为内部弹性关节状态。

Actor：旋转/放线编码器、速度、候选 IMU、历史指令、任务指令、已知的静态形态/物理条件。张力、电流、接触、形变感知只有明确对应传感配置时才可作为部署观测。

Critic：训练时可额外使用内部机械状态、真实接触/环境状态等特权信息（Asymmetric Actor–Critic）。禁止 Actor 通过全局特征或图消息间接读取部署时不可获得的特权信息。域随机化的真实隐藏参数也不能默认直接送入 Actor；使用已知名义参数或可获得估计量。

统一真实控制频率（初期），仿真步长与控制周期分离。控制时延、观测噪声及执行器低层更新需明确建模。

## 10.2 控制器基线与结构消融

| 编号 | 架构 |
|---|---|
| C0 | 整机集中 MLP，每个身体独立训练 |
| C1 | 同构 U 共享局部网络、尺度条件、统一任务信息 |
| C2 | C1 + 真实 U+N 机械连接图上的信息传递 |
| C3 | C2 + 数学生成谱系的递归协调 |

策略共享参数不等于共享动作。C1–C3 的各 U 根据不同观测产生独立四路指令。第一阶段仅在一个身体内部共享策略权重；跨形态联合训练及继承在后续研究。

## 10.3 尺度条件化

$$a_i=\pi_\theta(\widehat o_i,c_i),$$
$$c_i=(s_i,\widehat m_i,\widehat k_i,\widehat\tau_{\max,i},d_i,\ldots).$$

d_i 是数学层级；实际 s_i 由物理分段计算，两者分离。物理条件优先采用归一化、可知名义属性和无量纲组合。速度、长度、张力及观测归一化的尺度与参数必须固定、记录并支持部署复现。

## 10.4 双结构控制图

物理图 \(G_b\) 表达 U/N 的实际连接及局部参考位姿；生成树 \(G_f\) 表达数学轴线的父子生成关系及规则复用。N 可以作虚拟信息节点，但不输出主动动作。映射关系 \(\alpha:U\to\mathrm{Axis}\) 由编译元数据给出。

C2 候选消息传递：

$$h_i^0=f_\theta(\widehat o_i,c_i),$$
$$m_i^k=\operatorname{Agg}_{j\in\mathcal N(i)}
\phi_\theta(h_j^k,e_{ji}),$$
$$h_i^{k+1}=f_\theta^{\rm update}(h_i^k,m_i^k).$$

边属性包含参考接口位姿、尺度比、连接类型；涉及方向的向量转换应遵守局部坐标系约定。

C3 在此基础上引入虚拟分形子结构协调器：

$$H_v=F^\uparrow_\theta(
\operatorname{Agg}_{i\in U(v)}h_i,
\operatorname{Agg}_{w\in C(v)}H_w),$$
$$c_w^{\rm coord}=F^\downarrow_\theta(c_v^{\rm coord},H_w,c_w),$$
$$a_i=\pi_\theta(\widehat o_i,c_i,m_i,c_{\alpha(i)}^{\rm coord}).$$

U(v) 仅指该数学轴本身对应的 U 集合，避免递归聚合时重复统计后代；处理根节点、多根种子、空子集合、选择性终止和掩码。虚拟协调节点不是额外物理执行器。根级全局任务与自下而上汇总信息共同产生协调特征。

不提前规定固定步态、周期振荡器或各分支的手/腿功能。C3 的网络深度、消息次数、潜变量大小待 M6 确定。普通参数共享并非分形特有；必须通过科学对照验证谱系的增量贡献。

## 10.5 RL 训练接口

尽量复用上游 PPO 的 rollout、GAE、优化器、批量采样、归一化、日志、保存恢复等功能，只替换需要的 actor/critic 和环境适配器。

整机作为一个联合决策系统，输出各 U 联合动作；可用每通道有界分布的联合 log-prob，PPO 必须对实际采样动作与 log-prob 保持一致。使用 padding/mask 时不让无效 U 或无效动作贡献熵、log-prob、奖励或梯度。各形态训练维度可不同，不要求一开始跨拓扑联合 batch。

# 11. Task & Evaluation System

## 11.1 任务目标不预设身体功能

定义结果而非指定腿、足、步态、躯干朝向、手指或夹爪。允许爬行、滚动、蠕动、多点支撑及其他自然形成的动作。Level 0 不是必须直立才能通过的准入条件。

| Level | 任务 | 核心目标/变化参数 |
|---:|---|---|
| 0 | Static Stability & Support | 姿态/承载/扰动恢复；载荷、作用方向、持续时间 |
| 1 | Basic Locomotion | 平地目标方向位移；摩擦、初始状态、距离 |
| 2 | Directional Control | 速度向量跟踪、方向改变、目标到达 |
| 3 | Terrain Adaptation | 坡面、崎岖表面；坡度、粗糙度、地形特征尺度 |
| 4 | Obstacle & Confined Space | 障碍跨越、狭窄通道；障碍高度、间隙及通道宽度 |
| 5 | Object Manipulation | 推、包覆、抓取、抬升及搬运不规则物体；几何、质量、目标 |
| 6 | Fault Tolerance | 执行器失效下维持任务；松弛、锁止、驱动力下降及失效比例 |
| 7 | Generalization | 独立未见环境、尺度、任务条件及形态的泛化 |

Level 0–5 是任务类别与逐步实施的复杂度框架；Level 6–7 为横跨基本任务的测试。不能强制所有身体顺序通过所有等级。未知任务的零样本测试与允许重新训练/适应的测试必须分开报告。

## 11.2 功能特化与泛化

初期单任务双优化，分别寻找适合各任务的身体。随后探索同一个身体完成多任务，包括任务条件化单策略或独立多策略两种情况。不可将重新训练后的多任务能力冒称一个策略的零样本泛化。

环境生成器以任务类型及参数定义场景：

$$\mathcal W=\operatorname{EnvGen}(\tau,\omega).$$

支持训练分布、独立 GA 评价分布、封存最终测试分布。绝对尺度环境（固定真实 SI 尺寸）与相对尺度环境（以预定义身体参考尺度归一化）分别报告。后者使用静态参考尺度而非实时动态包围盒，以免身体通过伸缩改变任务目标。

## 11.3 奖励与任务成功

$$r_t=r_{{\rm task},t}-\alpha r_{{\rm energy},t}-\beta r_{{\rm violation},t}.$$

任务结果为核心。能耗权重可为零；真实物理限制尽可能由仿真实施，不只依靠惩罚。奖励权重、单位、终止条件、评估指标与成功阈值均须版本化。

- Level 0：按给定负载和约束目标衡量稳定、滑移、保持时长和恢复误差。
- Level 1：可用 \((x_{\rm COM}(T)-x_{\rm COM}(0))\cdot e_{\rm target}\)；持续有效位移由任务时间和轨迹校验，不奖励纯粹伸缩导致的瞬时根位移。
- Level 2：速度跟踪 \(r_{\rm track}=\exp(-\|v-v^*\|^2/\sigma_v^2)\)；不强制身体朝向目标向量。
- Level 3–4：定义进度、通过目标区、所有必需身体部分通过、接触及安全限制；不能仅让质心或一个远端穿过即算成功。
- Level 5：物体到目标距离下降、目标区停留；若要求抬升，必须包含物体高度与持有时间标准，不能将推动等同抓取。
- Level 6：同任务故障/正常性能差值；若正常性能为正且具有比例含义，可用 \(R_{\rm fault}=J_{\rm fault}/J_{\rm normal}\)。
- Level 7：使用独立测试集，不进入 GA 或 RL 参数调优。

共同起始条件、任务时长、目标尺度、地面接触规则；防止初始穿透、重力释放、无限张力、错误的终止奖励或只改变奖励量纲产生虚假高性能。保持失败个体评价可比；不要将每个失败的不同持续时长隐含当作相同计算预算。

# 12. Dual Optimization System

## 12.1 双层目标

$$\theta^*(g)=\arg\max_\theta
\mathbb E_{\omega\sim P_{\rm train}}J(g,\theta,\omega),$$
$$g^*=\arg\max_{g\in\mathcal G_{\rm valid}}F(g,\theta^*(g)).$$

实际有限预算：

$$\theta_b=\mathcal L_b(g,\theta_0),\qquad
F_b(g)=\frac1K\sum_{k=1}^K J(g,\theta_b,\omega_k^{\rm val}).$$

有限预算评价反映指定训练算法、初始化及预算下的性能和可学习性，不声称找到理论最优控制器。必要时采用 \(F^{\rm robust}=\bar J-\beta\sigma_J\)。不同任务/目标单位需定义明确的归一化，不能直接混合任意奖励量纲。

## 12.2 外层 GA

三个独立种群从 F/R/C 最小种子通过合法变异初始化。深度 2–3，允许完整及选择性生长。基线采用锦标赛选择、规则级变异与同家族合法 crossover、精英保留、父子共同竞争（可采用 \((\mu+\lambda)\)）。记录形态多样性，保留档案，避免只在少数个体附近优化。

初期单任务适应度 + 分形和物理硬约束。硬件价格不参与约束。质量、能耗、主动输入数量、控制开销和多样性记录为独立指标，后续可研究 Pareto/Quality-Diversity；不允许任意无限物理规模。资源限制应有明确实验依据，而不是加入无来源的价格罚项。

跨家族杂交在独立种群建立后进行。交换完整局部生成规则及依赖关系，不拼接两份 MJCF 或逐个关节。例：

$$g_{F\times C}=(S_F,\mathcal R_{F\leftarrow C},\mathcal H',\mathcal E).$$

杂交后检查语法、递归保真、接口、尺度、碰撞及承载；独立 Hybrid Population 保留原始种群对照。

## 12.3 预算与多保真

先建立固定预算 Cold Start 基线并测量学习曲线。随后启用分阶段训练晋级，候选累计预算可为 \(b,4b,16b\)，仅示例，非最终参数。

若每阶段保留约一半，且晋级者继续训练，实际步数为
\(N_1 b+3N_2 b+12N_3 b\)。例如 8→4→2 个体，在 b=1M 时为 44M 步，而全部训练 16M 为 128M 步；只是环境步数，不是 GPU 耗时或性能结论。

防止慢学习但潜力高的身体被系统性淘汰：保存完整曲线，留探索晋级名额，对优秀身体做同预算独立复训。不同保真度的最终奖励不可直接混排；用同阶段比较或统一复评。区分训练预算、物理精度、独立评价成本和模型构建成本。

## 12.4 控制器跨代继承

- Cold Start：每个身体重新初始化，评价身体本身可学习性。
- Policy Inheritance：复用兼容的共享网络权重，再训练子代。
- Fractal-aware Inheritance：利用生成谱系、规则对应、局部尺度与接口信息迁移子结构协调能力。

C1/C2 共享网络较容易进行权重迁移；C3 如有规则特定参数或协调特征，需要明确匹配规则。新生 U 不必引入独立新网络参数。父代已训练能力不保证子代能直接运动。

继承实验与 Cold Start 实验分开统计。继承路线需记录父代及所有祖先训练成本、额外训练预算、零样本性能和再学习曲线；对最终身体统一独立初始化复训。不简单平均两父代神经网络权重。优化器状态与观测归一化统计是否继承需明确配置和验证，不能隐式混用。

## 12.5 调度逻辑（算法说明，非项目代码）

```text
Initialize three populations from minimum seed grammars.
For each task experiment:
    For each candidate genome:
        Generate deterministic Morphology IR.
        Validate fractal constraints.
        Map into U4+N Assembly IR; reject invalid assemblies explicitly.
        Compile and validate model in the qualified backend.
        Create or restore controller according to the experiment mode.
        Train with specified budget and curriculum on GPU parallel worlds.
        Evaluate independently on validation scenarios.
        Archive genome, body, policy, metrics, costs and failure status.
    Select within each family at comparable fidelity.
    Create offspring by legal rule mutation/crossover.
    Repeat under recorded global budget.
After family baselines: optionally evaluate hybrid populations.
Seal chosen configurations, then run held-out tests.
```

调度器提供缓存、资源管理、失败隔离、模型与训练检查点、独立评估、重复随机种子和断点恢复。重复个体去重按实际数学/装配和模型标识进行，不能把不同训练随机种子的重复实验错误去重。

# 13. 科学对照、统计与 Sim-to-Real

## 13.1 核心实验矩阵

| 实验 | 对照 | 科学问题 |
|---|---|---|
| E1 | F/R/C 三家族，同任务、同预算 | 不同数学生成规律的功能分化 |
| E2 | 分形 vs 非分形 U4+N | 分形身体的独立贡献 |
| E3 | 固定 IFS、直接参数化、随机调制、耦合非线性 IFS | 非线性耦合是否提高搜索及生成能力 |
| E4 | 同尺寸 U vs 多尺度 U | 多尺度层级的贡献 |
| E5 | C0/C1/C2/C3；尺度输入及谱系消融 | 控制器结构的独立贡献与协同优势 |
| E6 | 正常/扰动/驱动失效/未见环境 | 鲁棒性与泛化 |
| E7 | 被动顺应 vs 更高刚度的匹配结构 | 物理顺应对主动控制负担的影响 |
| E8 | Cold Start / 普通继承 / 分形感知继承 | 跨代学习与进化效率 |
| E9 | 低阶/高阶物理模型，同身体/策略 | 数值精度与结果可信度 |

E2 不能只与普通刚性四足对照，应采用相同 U4+N 物理原理和尽可能匹配的驱动数量、质量、尺度、预算及任务条件。精确同时匹配不可能时明确记录失配，采用分层或匹配对照分析。E3 匹配参数变化范围、搜索预算及有效复杂度；不以非线性状态存在作为“已证明混沌”的依据。

C2/C3 与分形/非分形身体形成交叉对照。非分形的层级策略使用类似深度、规模、通信预算的通用分组，防止比较天然带有信息量差异。参数量、计算和观测条件需记录。C3 如优于 C2，需要进一步比较随机/通用层级与真实谱系。

## 13.2 形态计算指标

- Task performance：成功率、目标位移、速度跟踪、载荷、物体操作精度。
- Learnability：相同预算性能、达到预先定义阈值所需环境步数、学习曲线面积及失败率。
- Control burden：网络参数量、实际推理耗时、FLOPs 估计、消息量、有效控制频率、主动补偿。
- Physical efficiency：机械功及功率、峰值肌腱张力和载荷；不将机械功误报为电池能耗。
- Robustness：扰动恢复时间、性能下降、容错。
- Generalization：未训练尺度、形态及环境，区分零样本和允许适应。
- Morphology：规则复用率、尺度层级、分支数量、主动 U 数、质量、体积、形态多样性及实体化误差。

关键实验：固定策略高层指令（低层执行器状态与阻抗保持明确）时施加扰动，比较被动形变和任务保持；恢复控制后比较补偿与恢复时间。另设控制指令更新频率扫描，保持物理 dt 和低层控制语义不变；分别测试重新训练与原策略降频。所有优势均待实证。

## 13.3 统计、可复现性和公平评价

训练集、GA 验证集、最终测试集分别固定其配置与随机种子策略。最终测试在选型及超参数冻结后使用，不反向用于进化。跨形态尽量使用匹配场景/共同环境随机实例，并分别记录训练种子与评价种子。

正式实验建议至少 3 个独立训练种子及多次独立 GA 运行作为起点，样本量由方差与效应量决定；不要把并行环境数量当作独立进化重复数。报告均值、离散程度、置信区间、实际计算预算及失败样本。成功率与连续回报分开报告。必要时报告学习曲线、预算—性能曲线、配对差异及跨尺度分层结果。

## 13.4 课程学习、域随机化和物理校准

沿用原始笔记和 Playground 研究方法。先完成可工作的基础模型，再引入有依据的随机化：

| 对象 | 目的 |
|---|---|
| 质量、惯量、质心 | 制造和装配误差 |
| 弹性、阻尼、预紧、摩擦 | 柔性骨架与传动不确定性 |
| 输出力、速度、低层增益及延迟 | 执行器非理想响应 |
| 接触与地面摩擦 | 环境变化 |
| 传感器偏置、噪声、频率 | 部署观测差异 |
| 控制与通信延迟 | 时序与实时性差异 |

确保惯量正定、摩擦/刚度非负、参数间相关性及实际物理限制。记录分布、来源和随机化层级（每 episode、每个 U 或全局）。课程按任务能力增加难度，不给某家族未记录的优势。初期不使用未验证的文献数字冒充本项目标定。

## 13.5 多保真物理路线

F0：离散弹性骨架与受拉传动，主要 GPU 训练。  
F1：更细离散、改进传动/接触模型，与原生 MuJoCo 或兼容 GPU 后端交叉复核优秀身体。  
F2：制造后以真实器件的静态载荷、频率响应、传动滞回及传感/时延实验校准。

物理保真度与 RL 训练预算是两个独立维度。高阶模型的结果不自动为真实验证。若使用 flex 或其他高级柔性特性，必须核对当时选定版本的支持及 GPU 性能，并完成最小实验。第一代保留统一降阶模型，不能仅因为 Warp 支持更多柔性特性就直接用不受约束的理想软体替代 U4。

# 14. 软件结构、数据契约与实验管理

## 14.1 建议模块划分

模块名称是建议，不要求为了名称一致重写上游。

| 模块 | 责任 |
|---|---|
| genome | 基因 schema、canonicalization、校验及变异接口 |
| morphogenesis | 三个最小种子、参数化递归、IFS–chaos、Morphology IR |
| physical_library | U4、N、尺度模型、物理参数来源及版本 |
| embodiment | 数学→装配、分段、端口匹配、Assembly IR |
| compiler | U/N 模板实例化、MJCF/MjSpec、索引、编译校验 |
| simulation | 最小 backend adapter、场景组合、batch env |
| tasks | Level 0–7、环境生成、奖励、终止、任务成功 |
| controllers | C0–C3、动作/观测契约、谱系映射 |
| learning | 调用现有 PPO、检查点、DR/curriculum（不重写算法） |
| evolution | GA、种群、规则变异/杂交、晋级与调度 |
| evaluation | 独立评估、科学指标、统计与消融 |
| experiments | 配置、资源、日志、版本、失败记录、恢复 |
| visualization | 数学/装配/MJCF、非线性轨迹、训练及进化谱系 |

使用 Python 与所选后端的原生数组/张量生态。数学生成层不依赖具体训练框架；物理层使用 SI（m, kg, s, N, rad）；角度展示可转为度。配置使用 YAML 或 JSON（统一 schema），大批实验表格可使用 Parquet。版本管理和测试按实际项目环境选择。

## 14.2 接口契约（语义，不是强制函数名）

| 接口 | 输入 | 输出 |
|---|---|---|
| generate | genome, generation_config | MorphologyIR + generation_trace |
| map_embodiment | MorphologyIR, physical_library, E | AssemblyIR 或 RejectionReport |
| compile_body | AssemblyIR, model_config | model_artifact + IndexMap + Metadata |
| validate_model | artifact, backend, test_config | ValidationReport |
| make_env | model_artifact, task_config, backend_config | batch environment |
| build_policy | controller_config, IndexMap, graph_metadata | actor/critic compatible with selected trainer |
| train | env, policy/init, budget, seed, schedule | checkpoint + learning_curve + resource_metrics |
| evaluate | checkpoint, model, eval_config | EvaluationRecord |
| evolve | population, evaluation_records, GA config | new genomes + lineage records |

每种 IR 应具有 schema_version 和稳定标识。Genome ID 是生成规律内容；Morphology ID 是生成结果，记录生成器版本；Assembly ID 是具体装配及物理库版本；Model ID 还应覆盖编译器、模型资产与配置；Experiment ID 包含任务、训练器、控制器、环境、预算、随机种子和软件版本。

采用明确、稳定的序列化与散列规则，指定浮点精度及单位。禁止使用进程相关的临时哈希作为可复现身份。保持：

`Rule ID → Axis ID → U/N ID → Body/Joint/Site/Tendon/Actuator/Sensor ID`

模型结构中相同局部编号不等于跨个体相同语义；跨代迁移需通过生成谱系和规则匹配。

## 14.3 实验产物及可视化

每个候选保存：

- 基因、生成谱系、混沌状态及 IFS 参数轨迹。
- 数学形态、装配 IR、模型文件和所有物理参数来源。
- 编译与合法性报告、硬件和依赖信息。
- 任务配置、动作观测索引、训练检查点及学习曲线。
- 独立评价回报、成功率、物理指标、失败原因、资源消耗。
- 父母 ID、变异/杂交事件、继承来源、选拔与晋级历史。

每个实验有完整 manifest（配置、版本、seed、输入输出、结果状态）。检查点恢复应避免丢失 PPO 状态、归一化、预算、随机状态及 GA 种群状态。物理模型或训练栈变化需新实验版本，禁止静默覆盖旧结果。

优先使用上游 viewer、训练日志和轻量自定义预览。未来 Fractal Robot Lab 可展示数学递归→装配→真实仿真→运动、混沌轨迹、父子差异、学习曲线、族群多样性及失败分布；初期无需开发完整网页工作台。图像预览必须标明数学示意或实际仿真渲染。

# 15. 开发里程碑与验收

每个里程碑由独立测试、实际运行记录及验收报告关闭，不能仅因代码已生成就标记完成。数值容差、最小成功阈值和超参数在测试前写入配置，示例不是最终性能要求。

| Milestone | 实现范围 | 验收与交付 |
|---|---|---|
| M0 Infrastructure & ADR | 框架调查、目标设备、现有 GPU 任务、最小自定义模型探针 | 选型 ADR；真实 GPU rollout/PPO 更新；锁文件；无静默 CPU 回退 |
| M1 Fractal–Chaos Generator | 最小种子、耦合 IFS、递归/选择性生长、变异、IR | 可重放；P/A 计数测试；符号与坐标测试；状态轨迹；无非法递归 |
| M2 Physical Unit Library | 同构 U4/N、候选尺寸与参数、单元动力学 | 旋转/差动弯曲/共同收放、松弛、载荷顺应、限幅测试；参数来源和不确定性 |
| M3 Mapper & Compiler | 端口分段、真实装配尺寸、MJCF、模型元数据 | 单 U→串联→成对/交错 N→三家族深度2–3；合法实例 GPU/原生复核 |
| M4 Tasks & Baseline RL | Level 0–2、C0、已有 PPO、独立评价 | 固定身体获得可重复、超过无动作/随机等合理基线的任务表现；复现日志 |
| M5 Dual Optimization | 三种群、Cold Start、规则变异与选择 | 多代真实端到端闭环；记录被拒个体；可恢复；同预算排名 |
| M6 Fractal Controller | C1–C3、尺度输入、谱系、继承 | 相同物理身体、任务、预算下的对照；输出结论而非必须获胜 |
| M7 Scientific Validation | Level 3–7、杂交、跨尺度、混沌/柔顺消融、高保真 | 独立测试、统计报告、可复现产物、支持或否定研究假设的证据 |
| Future Hardware | 真机制造及系统辨识 | 真实机械与电气设计、硬件测试及重新校准；另行立项 |

M1/M2 可并行；M0 的探针与 M2/M3 联动复验。M3 应尝试所有三个最小种子的完整/选择性递归，但不要求所有数学候选都通过物理装配，尤其深度 3 的尺寸及驱动封装有可能不成立；需报告原因、保留合法样本并通过真正的递归验证，不能强行缩小器件。

## 15.1 最小仿真验收详表

| ID | 测试 | 核心断言 |
|---|---|---|
| T01 | Seed & grammar | 深度 0–3 的固定 P/A 数量正确，位置、尺度与生成谱系正确 |
| T02 | Chaos replay | 相同基因重放得到相同状态及几何；调制关闭还原固定规则 |
| T03 | Validity | 非法尺度、过近生长点、循环引用无终止、无兼容端口可解释拒绝 |
| T04 | Ports | 合法 N 的各端口与 U 输入输出面实际重合/对齐，长度不重复扣除 |
| T05 | U rotation | 有界轴向旋转按指令工作，传感索引与真实轴向一致 |
| T06 | U bending | 各肌腱差动产生预期方向变形，检查三维方向及饱和 |
| T07 | U axial | 共同收放改变轴向长度，释放后弹性恢复；无虚假主动推力 |
| T08 | Slack & compliance | 松弛无推力；固定控制指令下外力引起被动位移 |
| T09 | Scale & discretization | 质量、惯量、刚度正值及等效响应；不同离散精度误差有记录 |
| T10 | Branched kinematics | 母 U 变形带动 N/子树；子 U 仍独立运动；载荷合理 |
| T11 | Model & backend | GPU 与原生小模型对照；执行力、位姿、接触及状态有限 |
| T12 | Policy I/O | N_U 对应 4N_U 有效主动通道，内部被动关节无独立主动控制 |
| T13 | Learning | 完成真实 PPO 更新、保存/恢复、策略行为及独立评价 |
| T14 | Evolution | 至少发生有效生成规则变化、候选重编译、训练及真实适应度选择 |
| T15 | Reproducibility | 随机种子、模型、代码版本及评价配置可复查；归档完整 |

任务成功与性能阈值不是本项目当前已有的数据。T01–T15 的测试结果应明确标记 pass/fail/skipped/blocked 及原因。

## 15.2 给 Codex 的启动指令（与本规范配套）

> 先阅读本规范全部章节。不要重写成熟物理或 RL 基础设施，也不要一次性生成所有系统。首先检查现有仓库和硬件，执行 M0 的框架资格验证，优先评估官方 MuJoCo Playground / MuJoCo Warp / reaf-sim / RSL-RL，在同样探针下必要时比较 mjlab 或 RSS2025/MJX 方案。输出 ADR、最小改动计划、依赖锁定和真实运行日志。若 GPU 不可用或关键传动特性未通过，报告阻塞，不能以 CPU 训练冒充。随后按 M1–M7 逐步实施；每一阶段先建立最小测试并运行，再扩展。凡遇到物理规格未确定的情况，使用明确的候选 profile、来源和可更换接口，不得隐式增加主动自由度或修改分形生成原则。保留完整的实验可追溯性。所有核心研究设计修改需要记录理由和影响，不将示例参数或假设当作实测结论。

# 16. 当前决策清单与待解决问题

| 项目 | 当前状态 |
|---|---|
| 分形数学作为形态生成核心 | 确定 |
| IFS–混沌耦合属于 R | 确定 |
| F/R/C 最小种子，独立进化、后期规则级杂交 | 确定 |
| MGU/MEU 分离，Recursive Composition | 确定 |
| 同构 U4 + N；主动 RCP + 被动顺应 | 功能定义确定；实体机构待验证 |
| 分段母轴与 N 连接 | 第一代基线；中部承载环为扩展 |
| 生成参考平面、三维物理运动 | 第一代基线 |
| S/R/H 进化、E 固定版本 | 第一代基线 |
| Fractal Morphology IR 与 Assembly IR | 确定 |
| U4 离散骨架、1R+3 tendon inputs | 第一代候选实现；真实传动待验证 |
| C0–C3、尺度条件、双结构控制图 | 设计确定；算法和性能待验证 |
| Level 0–7、任务不预设功能、科学消融 | 确定 |
| GA 外层 + RL 内层、PPO 基线 | 确定 |
| GPU MuJoCo 系列训练 | 确定；训练框架通过 M0 选型 |
| 冷启动、继承、多保真 | 设计确定；预算与实现待验证 |
| 文献参数先验、DR、课程学习、未来真机 | 确定 |
| 硬件价格 | 不作为优化约束 |

## 16.1 未决问题（不阻塞现在的数学生成和软件设计）

| 问题 | 解决路径 |
|---|---|
| 非线性状态传递、对称组与分化的具体规律 | M1 候选实现及消融，保留确定性重放 |
| U 的合法尺度与真实驱动器封装下界 | M2 文献、器件规格及参数灵敏度；后期原型 |
| N 的规格、承载、线缆及旋转穿线 | M2/M3 参数化候选与承载估算；后期机械验证 |
| 三肌腱与弹性骨架能否实现全部运动目标 | M2 仿真功能验证；未来真机 |
| 物理参数、离散精度、碰撞和数值阈值 | M2/M3 依据来源及小模型测试 |
| Warp / JAX / RL 框架具体版本、性能 | M0 ADR 与后续复验 |
| PPO、GA、控制频率、样本量及训练预算 | M4/M5 基于实测开销与学习曲线 |
| 分形控制器协调信号、网络、继承收益 | M6 对照研究 |
| 分形与混沌能否真正降低控制负担 | M7 科学实验，不预设结论 |
| Sim-to-Real 成功及机械制造 | 后续硬件研究 |

## 16.2 后续数学空间（明确保留）

第一代以轴线及内部生长点的树状递归实现最小种子。原始笔记中的其他数学研究方向不删除：

- Koch / 递归曲线：用路径增长和可展开几何研究形态变形。广义 Koch 的参考角 \(\alpha\) 下，四段等长且保持端点跨度时 \(r=1/(2+2\cos\alpha)\)、路径增长比 \((4r)^n\)。这属于未来曲线生成律，不是当前每个 U 的运动角度基因。几何路径长不等于真实伸缩性能。
- Sierpiński / Menger：多尺度孔隙、承载与闭合回路，需要扩展装配映射和动力学约束。
- Julia / 非线性动力系统：边界与非规则连续形态，可探索与软体身体的其他映射。
- 分形规律间融合、局部连续承载、远程传动和机械耦合：在可验证的统一物理接口下逐步扩展。

不能以初期树状装配限制取代全部研究理念。

# 17. 原始笔记溯源与参考资料

## 17.1 用户提供的研究材料

U-01：用户上传《粘贴的 markdown (1)。md》，113 行。  
第 1–10 行：核心科学问题、主动能力、形态计算、几何折叠、多尺度、控制复用及任务分化。  
第 12–28 行：真实器件耦合、双优化、DR/课程学习、Brax 疑问、IFS/Logistic Map、MJCF compiler 与多保真。  
第 30–41 行：Level 0–7。  
第 43–64 行：MGU/MEU、四类数学生成空间及递归组合。  
第 66–77 行：预先定义的物理与接口约束、允许进化的内容。  
第 83–107 行：R/C/P 机械原理及标准接口构想。  
第 109–113 行：三个种群与杂交。  
本文保留这些研究意图，明确用后续用户修订替代旧的独立 R/C/P 选择及强制 Brax 等候选说法。

U-02：用户后续 U+N、IFS、递归公式、成对/交错单元数量、\(H_U\)、空间位姿及 \(g=(S,\mathcal R,\mathcal H,\mathcal E)\) 的聊天笔记；以及其后认可的软件架构讨论。本文统一符号并补充真实端口和被动内部状态。

U-03：上传的 Bhatia et al., *Evolution Gym: A Large-Scale Benchmark for Evolving Soft Robots*, NeurIPS 2021（39 页 PDF，文件首页已重新核对）。借鉴任务多样性与双优化基准思想，不照搬其异构体素构造。https://evolutiongym.github.io/

U-04：上传的 Zakka et al., *MuJoCo Playground*, arXiv:2502.08844v1, 2025-02-12（42 页 PDF，文件首页已重新核对）。借鉴集成物理与训练、GPU 加速和 sim-to-real 研究方法；当前软件选型依据更新的官方项目文档，不将论文发布时的技术栈当作永远固定。https://arxiv.org/abs/2502.08844

## 17.2 训练栈官方资料（本轮于 2026-12-02 查阅）

1. MuJoCo Playground 官方主仓库：<https://github.com/google-deepmind/mujoco_playground>
2. MuJoCo Playground 1.0: MuJoCo to Real（2026-11-09）：<https://github.com/google-deepmind/mujoco_playground/discussions/383>
3. 官方 RSS 2025 环境说明：<https://github.com/google-deepmind/mujoco_playground/tree/main/rss2025>
4. MuJoCo Warp 官方文档：<https://mujoco.readthedocs.io/en/latest/mjwarp/>
5. MJX 与 MJX-Warp/JAX 特性支持：<https://mujoco.readthedocs.io/en/latest/mjx.html>
6. reaf-sim：<https://github.com/google-deepmind/reaf-sim>
7. mjlab Architecture Overview：<https://mujocolab.github.io/mjlab/main/source/architecture_overview.html>
8. mjlab Training with RSL-RL：<https://mujocolab.github.io/mjlab/main/source/training/rsl_rl.html>
9. RSL-RL：<https://leggedrobotics.github.io/rsl_rl/>

以上为当前候选技术路线的直接依据。具体兼容性和性能没有在本项目实际设备上测试。

## 17.3 后续文献调研索引（此前讨论的研究线索，正式论文引用需重新核对原文）

- Hutchinson (1981)，Fractals and Self Similarity：自相似集合及 IFS 的数学基础。
- Hornby & Pollack (2001)，L-System 生成编码与身体/控制器进化：生成编码不是本项目独有创新。
- Hoyal Cuthill & Conway Morris (2014)，*Fractal branching organizations of Ediacaran rangeomorph fronds reveal a lost Proterozoic body plan*：自然递归形态与参数化生长。https://pmc.ncbi.nlm.nih.gov/articles/PMC4246981/
- Zhao et al. (2020)，*RoboGrammar*：生成语法与机械设计空间。https://people.csail.mit.edu/jiex/papers/robogrammar/
- Huang et al. (2020)，*One Policy to Control Them All*：模块共享控制。https://proceedings.mlr.press/v119/huang20d.html
- *Learning Modular Robot Control Policies*：机械拓扑与控制图相关研究（正式引用需核对版本）。
- *Scale Invariant Robot Behavior with Fractals* (2021)：跨尺度行为研究。https://fractalrobots.github.io/
- *Embodied Intelligence via Learning and Evolution* (2021)：形态与学习协同进化。https://doi.org/10.1038/s41467-021-25874-z
- *Enhancing robot evolution through Lamarckian principles* (2023)：学习控制能力跨代继承。https://doi.org/10.1038/s41598-023-48338-4
- *How to Model Tendon-Driven Continuum Robots and Benchmark Modelling Performance*：肌腱连续体建模。https://doi.org/10.3389/frobt.2020.630245
- *A fractal gripper with switchable mode for geometry adaptive manipulation* (2025)：用户复现实验讨论的研究背景。https://doi.org/10.1038/s41598-025-98752-z

此列表仅提供研究与参数调研入口，不将未重新核验的文献参数、性能结果或新颖性声明写成已确认事实。Codex 实现物理参数库时需读取原始论文、记录页码/表图及实验条件。

---

## 结语

F-MCC 的主线是：

**Generate the body through fractal and nonlinear mathematics.**  
**Embody the mathematics through homogeneous active and compliant mechanics.**  
**Discover functionality through learning and evolution.**

不是设计一个固定机器人，也不是建设新的通用物理引擎或强化学习框架，而是以成熟工具支撑一个可验证、可复现、可逐步逼近真实物理实现的分形机器人生成与协同进化系统。

本版本完成方案整合，未开始项目实现、未进行硬件选型定案、未运行 GPU 仿真或训练。
