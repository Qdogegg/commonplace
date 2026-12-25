---
id: 9defb456-7f95-4718-9dc8-17f5e7d907ee
title: 分形机器人研究构想与生成规则
type: note
state: active
owner: tofu
project: thesis
created: 2026-12-02
updated: 2026-12-25
kind: personal
tags:
- 分形机器人
- 形态生成
- 研究构想
sources:
- assets/pasted-20261202000207.png
- assets/pasted-20261202000513.png
- assets/pasted-20261202100954.png
- assets/pasted-20261202101010.png
- assets/pasted-20261202102048.png
- assets/pasted-20261202103438.png
- assets/pasted-20261202110001.png
- assets/pasted-20261202110857.png
- assets/pasted-20261202113236.png
---

# 分形机器人研究构想与生成规则

## 初步线索
能否将自然界中递归、自相似、非线性演化的形态生成规律，转化为机器人的身体构造规律，使机器人的身体本身参与智能行为的形成，并且最终能够在物理世界中被制造和控制？
从分形数学的生成规律出发，以具有自主运动能力的物理单元为基本构造元素，通过递归、连接、组合和演化，生成不同形态、不同运动方式、不同功能的机器人，并学习与其身体相匹配的控制器。通过合理的身体拓扑、柔顺性和机械传动关系，让一部分环境适应行为自然地发生。
保留主动运动能力，同时利用递归结构或包含已有结构的尺度生长和局部分化的机械约束承担部分运动协调工作。
几何 物理 控制的自相似性

几条基本假设：
- 分形迭代产生的几何折叠，能否转化为有效的伸缩运动？
- 不同递归层级的变形，能否形成不同尺度的运动能力？
- 曲线自身的重复规律，能否帮助控制器学习并复用运动模式？
- 不同的分形生成参数，能否改变身体适合完成的任务？

真实机器人与仿真机器人如何实现物理耦合？我们不能在仿真中随意定义一个能够伸缩、扭转或者产生无限力矩的分形单元，然后再去寻找一种现实器件实现它。所以应该首先建立真实物理模块库，再让分形生成器使用这些模块构建机器人。

双层优化框架：外层寻找机器人身体，内层寻找适应该身体的最优控制器
利用域随机化、课程学习、传感器噪声与延迟建模缩小虚实差异
用Brax训练？

形态生成器，身体编译器，优化器✖️2，
~~迭代函数系统（Iterated Function System，IFS）中借用基本的空间变换思想
混沌理论，Logistic Map

需要开发自己的结构to MJCF compiler。MJX-JAX 尚不支持 `flex`，MJX-Warp 则支持部分相关功能

多保真度仿真策略，对优秀形态做更精细的动力学验证

建立一套专门针对分形身体特点的任务集：

| 难度      | 任务           | 研究目标       |
| ------- | ------------ | ---------- |
| Level 0 | 静态支撑、姿态保持    | 验证物理结构稳定性  |
| Level 1 | 平地直线运动       | 基本运动能力     |
| Level 2 | 转向、速度跟踪      | 多自由度协同控制   |
| Level 3 | 斜坡、崎岖地形      | 分支结构的地形适应性 |
| Level 4 | 障碍物跨越、狭窄空间穿行 | 身体拓扑优势     |
| Level 5 | 不规则物体抓取、搬运   | 多尺度结构与环境接触 |
| Level 6 | 部分驱动器失效后继续运动 | 冗余性与容错能力   |
| Level 7 | 未见任务及未见环境    | 形态智能的泛化能力  |

最小构造单元：

| 类型                           | 定义                            |
| ---------------------------- | ----------------------------- |
| Minimum Generative Unit（MGU） | 数学上的最小生成单元，例如线段、三角形、曲线或空间体    |
| Minimum Embodied Unit（MEU）   | 物理上的最小构造单元，例如主动关节、伸缩单元、弯曲软体单元 |
如果我们完全不限制组合方式，数学生成的分形可能无法被物理实现；如果我们过度限制组合方式，又会失去分形数学本身丰富的形态生成能力。

分形系统分类：
01 · 分形树与 L-System
02 · Koch 曲线与递归曲线
03 · Sierpiński / Menger Sponge
04 · Julia 集与非线性动力系统


Recursive Composition（递归组合）
将已经组合完成、具有运动能力的子结构视为一个新的构造单元，再进行尺度变化与递归组合。

|设计内容|处理方式|
|---|---|
|基础物理单元的运动能力|预先定义|
|机械、电气和通信接口|预先定义|
|合法的结构组合操作|预先定义|
|真实器件的动力学与制造极限|预先定义|
|采用哪一种分形生成规律|允许进化|
|不同分形规律之间的组合|允许进化|
|数学元素对应哪种物理单元|在合法映射范围内进化|
|单元的数量、尺度及空间分布|允许进化|
|主动驱动与机械耦合的分布|允许进化|
|最终身体形态与功能|通过优化和学习获得|
IFS：$T_i(\mathbf x)=r_iR_i\mathbf x+\mathbf t_i$​
具体的工程解释：
假设母结构长度为 L，子结构缩放比例为 r_i​，而可选物理单元的最小安装长度为 L_{\min}，那么至少需要满足 $⁡r_iL\geq L_{\min}$

## 共同的最小数学生成单元：Frond
兰奇形类生物的叶状分支结构，将它抽象为一种可递归的数学单元，称为 Frond（叶状生成单元）。
![Pasted image 20261202000207.png](assets/pasted-20261202000207.png)

双向发育 旋转复制与局部递归 单向发育与交错分化
Fractofusus Charnia Radial hybrid
![](data:image/svg+xml;charset=utf-8,%3Csvg%20font-family%3D%22-apple-system-body%2C%20ui-sans-serif%2C%20-apple-system%2C%20system-ui%2C%20%26quot%3BSegoe%20UI%26quot%3B%2C%20Helvetica%2C%20%26quot%3BApple%20Color%20Emoji%26quot%3B%2C%20Arial%2C%20sans-serif%2C%20%26quot%3BSegoe%20UI%20Emoji%26quot%3B%2C%20%26quot%3BSegoe%20UI%20Symbol%26quot%3B%22%20font-weight%3D%22400%22%20data-d-component%3D%22svg%22%20fill%3D%22currentColor%22%20style%3D%22color%3Argb\(255%2C%20255%2C%20255\)%22%20viewBox%3D%220%200%20145%20120%22%20width%3D%22120px%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M19%2093%20L45%2048%22%20stroke%3D%22%2334596b%22%20stroke-width%3D%229%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M19%2093%20L45%2048%22%20stroke%3D%22%2391b5a4%22%20stroke-width%3D%226%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M45%2048%20L71%2093%22%20stroke%3D%22%2334596b%22%20stroke-width%3D%229%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M45%2048%20L71%2093%22%20stroke%3D%22%2391b5a4%22%20stroke-width%3D%226%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M19%2093%20L71%2093%22%20stroke%3D%22%2334596b%22%20stroke-width%3D%229%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M19%2093%20L71%2093%22%20stroke%3D%22%2391b5a4%22%20stroke-width%3D%226%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M45%2048%20L65%2048%22%20stroke%3D%22%2334596b%22%20stroke-width%3D%229%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M45%2048%20L65%2048%22%20stroke%3D%22%2385a6b6%22%20stroke-width%3D%226%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M65%2048%20L75%2030.68%22%20stroke%3D%22%2334596b%22%20stroke-width%3D%229%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M65%2048%20L75%2030.68%22%20stroke%3D%22%2385a6b6%22%20stroke-width%3D%226%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M75%2030.68%20L85%2048%22%20stroke%3D%22%2334596b%22%20stroke-width%3D%229%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M75%2030.68%20L85%2048%22%20stroke%3D%22%2385a6b6%22%20stroke-width%3D%226%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M85%2048%20L105%2048%22%20stroke%3D%22%2334596b%22%20stroke-width%3D%229%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M85%2048%20L105%2048%22%20stroke%3D%22%2385a6b6%22%20stroke-width%3D%226%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M105%2048%20L130%2023%22%20stroke%3D%22%2334596b%22%20stroke-width%3D%229%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M105%2048%20L130%2023%22%20stroke%3D%22%2391b5a4%22%20stroke-width%3D%226%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M105%2048%20L130%2073%22%20stroke%3D%22%2334596b%22%20stroke-width%3D%229%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M105%2048%20L130%2073%22%20stroke%3D%22%2391b5a4%22%20stroke-width%3D%226%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M19%2093%20L8%20111%22%20stroke%3D%22%2334596b%22%20stroke-width%3D%226%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M19%2093%20L8%20111%22%20stroke%3D%22%2391b5a4%22%20stroke-width%3D%224%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M71%2093%20L87%20111%22%20stroke%3D%22%2334596b%22%20stroke-width%3D%226%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M71%2093%20L87%20111%22%20stroke%3D%22%2391b5a4%22%20stroke-width%3D%224%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2219%22%20cy%3D%2293%22%20r%3D%225.5%22%20fill%3D%22%23d2a365%22%20stroke%3D%22%23916e43%22%2F%3E%3Ccircle%20cx%3D%2245%22%20cy%3D%2248%22%20r%3D%225.5%22%20fill%3D%22%23d2a365%22%20stroke%3D%22%23916e43%22%2F%3E%3Ccircle%20cx%3D%2271%22%20cy%3D%2293%22%20r%3D%225.5%22%20fill%3D%22%23d2a365%22%20stroke%3D%22%23916e43%22%2F%3E%3Ccircle%20cx%3D%2265%22%20cy%3D%2248%22%20r%3D%225.5%22%20fill%3D%22%23d2a365%22%20stroke%3D%22%23916e43%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2230.68%22%20r%3D%225.5%22%20fill%3D%22%23d2a365%22%20stroke%3D%22%23916e43%22%2F%3E%3Ccircle%20cx%3D%2285%22%20cy%3D%2248%22%20r%3D%225.5%22%20fill%3D%22%23d2a365%22%20stroke%3D%22%23916e43%22%2F%3E%3Ccircle%20cx%3D%22105%22%20cy%3D%2248%22%20r%3D%225.5%22%20fill%3D%22%23d2a365%22%20stroke%3D%22%23916e43%22%2F%3E%3C%2Fsvg%3E)![112](data:image/svg+xml;charset=utf-8,%3Csvg%20font-family%3D%22-apple-system-body%2C%20ui-sans-serif%2C%20-apple-system%2C%20system-ui%2C%20%26quot%3BSegoe%20UI%26quot%3B%2C%20Helvetica%2C%20%26quot%3BApple%20Color%20Emoji%26quot%3B%2C%20Arial%2C%20sans-serif%2C%20%26quot%3BSegoe%20UI%20Emoji%26quot%3B%2C%20%26quot%3BSegoe%20UI%20Symbol%26quot%3B%22%20font-weight%3D%22400%22%20data-d-component%3D%22svg%22%20fill%3D%22currentColor%22%20style%3D%22color%3Argb\(255%2C%20255%2C%20255\)%22%20viewBox%3D%220%200%20360%20290%22%20width%3D%22100%25%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cdefs%3E%3Cpattern%20id%3D%22floorfrcs%22%20width%3D%2225%22%20height%3D%2216%22%20patternUnits%3D%22userSpaceOnUse%22%3E%3Cpath%20d%3D%22M25%200%20H0%20V16%22%20fill%3D%22none%22%20stroke%3D%22%238aa3ab%22%20stroke-opacity%3D%22.12%22%2F%3E%3C%2Fpattern%3E%3C%2Fdefs%3E%3Crect%20x%3D%228%22%20y%3D%2218%22%20width%3D%22344%22%20height%3D%22252%22%20rx%3D%228%22%20fill%3D%22url\(%23floorfrcs\)%22%2F%3E%3Cpath%20d%3D%22M113%20184%20L58%20234%22%20stroke%3D%22%23456e65%22%20stroke-width%3D%2210%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M113%20184%20L58%20234%22%20stroke%3D%22%2391b7a5%22%20stroke-width%3D%226.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M58%20234%20L168%20234%22%20stroke%3D%22%23456e65%22%20stroke-width%3D%2210%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M58%20234%20L168%20234%22%20stroke%3D%22%2391b7a5%22%20stroke-width%3D%226.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M168%20234%20L113%20184%22%20stroke%3D%22%23456e65%22%20stroke-width%3D%2210%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M168%20234%20L113%20184%22%20stroke%3D%22%2391b7a5%22%20stroke-width%3D%226.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M113%20184%20L85.5%20209%22%20stroke%3D%22%23456e65%22%20stroke-width%3D%2210%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M113%20184%20L85.5%20209%22%20stroke%3D%22%2391b7a5%22%20stroke-width%3D%226.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M85.5%20209%20L140.5%20209%22%20stroke%3D%22%23456e65%22%20stroke-width%3D%2210%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M85.5%20209%20L140.5%20209%22%20stroke%3D%22%2391b7a5%22%20stroke-width%3D%226.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M140.5%20209%20L113%20184%22%20stroke%3D%22%23456e65%22%20stroke-width%3D%2210%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M140.5%20209%20L113%20184%22%20stroke%3D%22%2391b7a5%22%20stroke-width%3D%226.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M85.5%20209%20L113%20234%22%20stroke%3D%22%23456e65%22%20stroke-width%3D%2210%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M85.5%20209%20L113%20234%22%20stroke%3D%22%2391b7a5%22%20stroke-width%3D%226.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M140.5%20209%20L113%20234%22%20stroke%3D%22%23456e65%22%20stroke-width%3D%2210%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M140.5%20209%20L113%20234%22%20stroke%3D%22%2391b7a5%22%20stroke-width%3D%226.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M113%20184%20L146%20143%22%20stroke%3D%22%2334596b%22%20stroke-width%3D%2217%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M113%20184%20L146%20143%22%20stroke%3D%22%2385a8b9%22%20stroke-width%3D%2212%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M115%20181%20L148%20140%22%20stroke%3D%22%23cbdfe5%22%20stroke-width%3D%221.7%22%2F%3E%3Cpath%20d%3D%22M146%20143%20L133%2092%22%20stroke%3D%22%2334596b%22%20stroke-width%3D%2217%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M146%20143%20L133%2092%22%20stroke%3D%22%2385a8b9%22%20stroke-width%3D%2212%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M148%20140%20L135%2089%22%20stroke%3D%22%23cbdfe5%22%20stroke-width%3D%221.7%22%2F%3E%3Cpath%20d%3D%22M133%2092%20L183%20105%22%20stroke%3D%22%2334596b%22%20stroke-width%3D%2217%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M133%2092%20L183%20105%22%20stroke%3D%22%2385a8b9%22%20stroke-width%3D%2212%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M135%2089%20L185%20102%22%20stroke%3D%22%23cbdfe5%22%20stroke-width%3D%221.7%22%2F%3E%3Cpath%20d%3D%22M183%20105%20L216%2064%22%20stroke%3D%22%2334596b%22%20stroke-width%3D%2217%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M183%20105%20L216%2064%22%20stroke%3D%22%2385a8b9%22%20stroke-width%3D%2212%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M185%20102%20L218%2061%22%20stroke%3D%22%23cbdfe5%22%20stroke-width%3D%221.7%22%2F%3E%3Cpath%20d%3D%22M216%2064%20L264%2043%22%20stroke%3D%22%23456e65%22%20stroke-width%3D%2213%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M216%2064%20L264%2043%22%20stroke%3D%22%2391b7a5%22%20stroke-width%3D%229%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M216%2064%20L269%2097%22%20stroke%3D%22%23456e65%22%20stroke-width%3D%2213%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M216%2064%20L269%2097%22%20stroke%3D%22%2391b7a5%22%20stroke-width%3D%229%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M264%2043%20L293%2020%22%20stroke%3D%22%23456e65%22%20stroke-width%3D%229%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M264%2043%20L293%2020%22%20stroke%3D%22%2391b7a5%22%20stroke-width%3D%226%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M264%2043%20L308%2056%22%20stroke%3D%22%23456e65%22%20stroke-width%3D%229%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M264%2043%20L308%2056%22%20stroke%3D%22%2391b7a5%22%20stroke-width%3D%226%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M269%2097%20L309%2079%22%20stroke%3D%22%23456e65%22%20stroke-width%3D%229%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M269%2097%20L309%2079%22%20stroke%3D%22%2391b7a5%22%20stroke-width%3D%226%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M269%2097%20L304%20130%22%20stroke%3D%22%23456e65%22%20stroke-width%3D%229%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M269%2097%20L304%20130%22%20stroke%3D%22%2391b7a5%22%20stroke-width%3D%226%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%22113%22%20cy%3D%22184%22%20r%3D%2212%22%20fill%3D%22%2334596b%22%20stroke%3D%22%2397b5bf%22%20stroke-width%3D%221.3%22%2F%3E%3Ccircle%20cx%3D%22113%22%20cy%3D%22184%22%20r%3D%227.199999999999999%22%20fill%3D%22%23d4a365%22%20stroke%3D%22%238c6941%22%2F%3E%3Ccircle%20cx%3D%22113%22%20cy%3D%22184%22%20r%3D%222.7600000000000002%22%20fill%3D%22%2334596b%22%2F%3E%3Ccircle%20cx%3D%22146%22%20cy%3D%22143%22%20r%3D%2210%22%20fill%3D%22%2334596b%22%20stroke%3D%22%2397b5bf%22%20stroke-width%3D%221.3%22%2F%3E%3Ccircle%20cx%3D%22146%22%20cy%3D%22143%22%20r%3D%226%22%20fill%3D%22%23d4a365%22%20stroke%3D%22%238c6941%22%2F%3E%3Ccircle%20cx%3D%22146%22%20cy%3D%22143%22%20r%3D%222.3000000000000003%22%20fill%3D%22%2334596b%22%2F%3E%3Ccircle%20cx%3D%22133%22%20cy%3D%2292%22%20r%3D%2210%22%20fill%3D%22%2334596b%22%20stroke%3D%22%2397b5bf%22%20stroke-width%3D%221.3%22%2F%3E%3Ccircle%20cx%3D%22133%22%20cy%3D%2292%22%20r%3D%226%22%20fill%3D%22%23d4a365%22%20stroke%3D%22%238c6941%22%2F%3E%3Ccircle%20cx%3D%22133%22%20cy%3D%2292%22%20r%3D%222.3000000000000003%22%20fill%3D%22%2334596b%22%2F%3E%3Ccircle%20cx%3D%22183%22%20cy%3D%22105%22%20r%3D%2210%22%20fill%3D%22%2334596b%22%20stroke%3D%22%2397b5bf%22%20stroke-width%3D%221.3%22%2F%3E%3Ccircle%20cx%3D%22183%22%20cy%3D%22105%22%20r%3D%226%22%20fill%3D%22%23d4a365%22%20stroke%3D%22%238c6941%22%2F%3E%3Ccircle%20cx%3D%22183%22%20cy%3D%22105%22%20r%3D%222.3000000000000003%22%20fill%3D%22%2334596b%22%2F%3E%3Ccircle%20cx%3D%22216%22%20cy%3D%2264%22%20r%3D%2212%22%20fill%3D%22%2334596b%22%20stroke%3D%22%2397b5bf%22%20stroke-width%3D%221.3%22%2F%3E%3Ccircle%20cx%3D%22216%22%20cy%3D%2264%22%20r%3D%227.199999999999999%22%20fill%3D%22%23d4a365%22%20stroke%3D%22%238c6941%22%2F%3E%3Ccircle%20cx%3D%22216%22%20cy%3D%2264%22%20r%3D%222.7600000000000002%22%20fill%3D%22%2334596b%22%2F%3E%3Ccircle%20cx%3D%22264%22%20cy%3D%2243%22%20r%3D%228%22%20fill%3D%22%2334596b%22%20stroke%3D%22%2397b5bf%22%20stroke-width%3D%221.3%22%2F%3E%3Ccircle%20cx%3D%22264%22%20cy%3D%2243%22%20r%3D%224.8%22%20fill%3D%22%23d4a365%22%20stroke%3D%22%238c6941%22%2F%3E%3Ccircle%20cx%3D%22264%22%20cy%3D%2243%22%20r%3D%221.84%22%20fill%3D%22%2334596b%22%2F%3E%3Ccircle%20cx%3D%22269%22%20cy%3D%2297%22%20r%3D%228%22%20fill%3D%22%2334596b%22%20stroke%3D%22%2397b5bf%22%20stroke-width%3D%221.3%22%2F%3E%3Ccircle%20cx%3D%22269%22%20cy%3D%2297%22%20r%3D%224.8%22%20fill%3D%22%23d4a365%22%20stroke%3D%22%238c6941%22%2F%3E%3Ccircle%20cx%3D%22269%22%20cy%3D%2297%22%20r%3D%221.84%22%20fill%3D%22%2334596b%22%2F%3E%3Ccircle%20cx%3D%2258%22%20cy%3D%22234%22%20r%3D%226%22%20fill%3D%22%2334596b%22%20stroke%3D%22%2397b5bf%22%20stroke-width%3D%221.3%22%2F%3E%3Ccircle%20cx%3D%2258%22%20cy%3D%22234%22%20r%3D%223.5999999999999996%22%20fill%3D%22%23d4a365%22%20stroke%3D%22%238c6941%22%2F%3E%3Ccircle%20cx%3D%2258%22%20cy%3D%22234%22%20r%3D%221.3800000000000001%22%20fill%3D%22%2334596b%22%2F%3E%3Ccircle%20cx%3D%22168%22%20cy%3D%22234%22%20r%3D%226%22%20fill%3D%22%2334596b%22%20stroke%3D%22%2397b5bf%22%20stroke-width%3D%221.3%22%2F%3E%3Ccircle%20cx%3D%22168%22%20cy%3D%22234%22%20r%3D%223.5999999999999996%22%20fill%3D%22%23d4a365%22%20stroke%3D%22%238c6941%22%2F%3E%3Ccircle%20cx%3D%22168%22%20cy%3D%22234%22%20r%3D%221.3800000000000001%22%20fill%3D%22%2334596b%22%2F%3E%3Ccircle%20cx%3D%2285.5%22%20cy%3D%22209%22%20r%3D%225%22%20fill%3D%22%2334596b%22%20stroke%3D%22%2397b5bf%22%20stroke-width%3D%221.3%22%2F%3E%3Ccircle%20cx%3D%2285.5%22%20cy%3D%22209%22%20r%3D%223%22%20fill%3D%22%23d4a365%22%20stroke%3D%22%238c6941%22%2F%3E%3Ccircle%20cx%3D%2285.5%22%20cy%3D%22209%22%20r%3D%221.1500000000000001%22%20fill%3D%22%2334596b%22%2F%3E%3Ccircle%20cx%3D%22140.5%22%20cy%3D%22209%22%20r%3D%225%22%20fill%3D%22%2334596b%22%20stroke%3D%22%2397b5bf%22%20stroke-width%3D%221.3%22%2F%3E%3Ccircle%20cx%3D%22140.5%22%20cy%3D%22209%22%20r%3D%223%22%20fill%3D%22%23d4a365%22%20stroke%3D%22%238c6941%22%2F%3E%3Ccircle%20cx%3D%22140.5%22%20cy%3D%22209%22%20r%3D%221.1500000000000001%22%20fill%3D%22%2334596b%22%2F%3E%3Ccircle%20cx%3D%22113%22%20cy%3D%22234%22%20r%3D%225%22%20fill%3D%22%2334596b%22%20stroke%3D%22%2397b5bf%22%20stroke-width%3D%221.3%22%2F%3E%3Ccircle%20cx%3D%22113%22%20cy%3D%22234%22%20r%3D%223%22%20fill%3D%22%23d4a365%22%20stroke%3D%22%238c6941%22%2F%3E%3Ccircle%20cx%3D%22113%22%20cy%3D%22234%22%20r%3D%221.1500000000000001%22%20fill%3D%22%2334596b%22%2F%3E%3Ccircle%20cx%3D%22293%22%20cy%3D%2220%22%20r%3D%224.5%22%20fill%3D%22%2334596b%22%2F%3E%3Ccircle%20cx%3D%22308%22%20cy%3D%2256%22%20r%3D%224.5%22%20fill%3D%22%2334596b%22%2F%3E%3Ccircle%20cx%3D%22309%22%20cy%3D%2279%22%20r%3D%224.5%22%20fill%3D%22%2334596b%22%2F%3E%3Ccircle%20cx%3D%22304%22%20cy%3D%22130%22%20r%3D%224.5%22%20fill%3D%22%2334596b%22%2F%3E%3Cpath%20d%3D%22M133%2092%20H21%20V62%22%20fill%3D%22none%22%20stroke%3D%22currentColor%22%20stroke-opacity%3D%22.5%22%2F%3E%3Ctext%20x%3D%2220%22%20y%3D%2249%22%20font-size%3D%2211%22%20font-weight%3D%22600%22%20fill%3D%22currentColor%22%3EKoch%3C%2Ftext%3E%3Ctext%20x%3D%2220%22%20y%3D%2261%22%20font-size%3D%229%22%20fill%3D%22currentColor%22%20opacity%3D%22.7%22%3EArticulated%20chain%3C%2Ftext%3E%3Cpath%20d%3D%22M269%2097%20H338%20V163%22%20stroke%3D%22currentColor%22%20stroke-opacity%3D%22.5%22%20fill%3D%22none%22%2F%3E%3Ctext%20x%3D%22337%22%20y%3D%22177%22%20text-anchor%3D%22end%22%20font-size%3D%2211%22%20font-weight%3D%22600%22%20fill%3D%22currentColor%22%3EL-System%3C%2Ftext%3E%3Ctext%20x%3D%22337%22%20y%3D%22190%22%20text-anchor%3D%22end%22%20font-size%3D%229%22%20fill%3D%22currentColor%22%20opacity%3D%22.7%22%3EActive%20branches%3C%2Ftext%3E%3Cpath%20d%3D%22M168%20234%20H238%20V254%22%20stroke%3D%22currentColor%22%20stroke-opacity%3D%22.5%22%20fill%3D%22none%22%2F%3E%3Ctext%20x%3D%22238%22%20y%3D%22268%22%20font-size%3D%2211%22%20fill%3D%22currentColor%22%20font-weight%3D%22600%22%3ESierpi%C5%84ski%3C%2Ftext%3E%3C%2Fsvg%3E)
三个种群分别进行遗传进化，甚至两种生物之间的杂交？

## 最小物理生成单元：RCP
Articulated Frond
以 R 为主要运动能力。
通过独立定轴或双轴关节，产生不同层级的主动折叠、摆动与抬升。
Continuum Frond
以 C 为主要运动能力。
通过主动弯曲骨架与多尺度柔性分支实现连续变形，同时保留材料自身的接触适应性。
Extensible Frond
以 P 为主要运动能力。
通过改变主轴或侧向子结构长度，使身体产生多尺度伸缩及接触范围变化。
但是现在的问题是最好把这RCP几个小的单元从这样的选择模式改变成为组合模式，就是最小单元是全相同的。这样的话它的性质可能在多个scale的情况下更能预测。

U+N：基于 U+N 的三个最小分形种子
- U（Unified Active Unit）：具有统一运动原理、可主动运动并保留被动顺应性的同构单元。
- N（Connection Node）：实现承载、连接方向、分支及跨尺度组合的辅助节点
![Pasted image 20261202103438.png](assets/pasted-20261202103438.png)
$U=\operatorname{Compose}(R,C,P)$
定义广义运动坐标：
$\mathbf q_U= \begin{bmatrix} \varphi\\ \theta_x\\ \theta_y\\ \lambda \end{bmatrix}$

## 连接规则
IFS 公式：
$T_i(\mathbf x)=r_iR_i\mathbf x+\mathbf t_i$
对于真实机器人：
$T_i(\mathbf x)=r_iQ_{p_i}\mathbf x+\mathbf t_{p_i}​$
递归规律：
$B_{n+1}(L)=A_L\cup \bigcup_{i=1}^{m}T_i(B_n(L))$
有选择性递归。

数学上的一条母轴不再强制对应一个物理单元，而可以对应多个相同单元的组合。这其实更加符合我们之前提出的 MGU 与 MEU 可以一对多映射的思想。
物理映射：
+ 成对：
$u_{n+1}=2+2u_n$
+ 交错：
$v_{n+1}=3+2v_n$
![Pasted image 20261202101010.png](assets/pasted-20261202101010.png)![Pasted image 20261202100954.png](assets/pasted-20261202100954.png)
但是实际机械结构没有确定。
![Pasted image 20261202110001.png](assets/pasted-20261202110001.png)

| 数学操作          | 对应物理操作      |
| ------------- | ----------- |
| 缩放 $r_i$​     | 选择合法的同构模块尺度 |
| 旋转 $Q_{p_i}$​ | 接口决定的参考安装方向 |
| $p_i$​        | 所选择的连接接口    |
| $t_{p_i}​$    | 接口决定的参考位置   |
定义 U 单元的局部运动学函数：
$H_i=H_U(s_i,q_i(t))$
其中 $s_i$​ 表示单元的物理尺度，$q_i(t)$ 表示实际运动状态。
整个子结构的空间姿态可以表示为：
$X_i(t)=X_{\mathrm{parent}}(t) H_{\mathrm{parent},p_i}(q_{\mathrm{parent}}(t)) M_i​$
其中 M_i 为固定的接口安装变换。

机器人的基因编码：$g=(S,\mathcal R,\mathcal H,\mathcal E)$

| 基因           | 控制什么   | 示例             |
| ------------ | ------ | -------------- |
| S            | 整体身体组织 | 三方向径向结构        |
| $\mathcal R$ | 局部递归规律 | 缩放0.4，选择对应连接接口 |
| $\mathcal H$ | 生长与停止  | 某些分支继续递归       |
| $\mathcal E$ | 物理实体化  | U 的长度、N 的规格    |

## 生成规则

一条归一化数学轴线为：
$$
A=\{(x,0,0):0\le x\le 1\}
$$

在局部坐标系中，定义一条生成指令：
$$
b_i=(\sigma_i,r_i,p_i,\rho_i)
$$

| 参数 | 含义 |
| --- | --- |
| $\sigma_i$ | 子结构在母轴上的归一化生长位置 |
| $r_i$ | 子结构相对于母轴的尺度比例 |
| $p_i$ | 所使用的连接接口及方向类别 |
| $\rho_i$ | 子结构下一步采用的生成规则 |

相应的局部空间变换为：
$$
T_i^0(\mathbf x)=r_iQ_{p_i}\mathbf x+\sigma_i\mathbf e_x
$$
递归公式为：
$$
B_{\rho,0}=A,\qquad
B_{\rho,n+1}=A\cup\bigcup_{i=1}^{m_\rho}T_{\rho,i}^0\left(B_{\rho_i,n}\right)
$$

第一阶段先固定 \(\mathcal E\)，让 GA 重点优化 \(S,\mathcal R,\mathcal H\)。
如果仅以运动奖励为目标，GA 完全可能逐渐删除分形结构，最终进化出普通的四足或多足机器人。于是引入一个专门的 Fractal Preservation Constraint（分形保持约束）。

## MJCF 物理模型
采用 Discrete Elastic Backbone（离散弹性骨架） 作为第一代降阶模型
![Pasted image 20261202113236.png](assets/pasted-20261202113236.png)
## 跨尺度分形控制器

> 如果机器人身体具有递归性和自相似性，那么控制器是否也能够利用这种数学规律，而不必将每个主动单元都视为完全独立的控制对象？主动多尺度分形身体的几何自相似性、动力学关系与控制规律之间，是否存在可以被强化学习利用的数学联系？

## Level 0–7 的任务体系

## 架构图
![](data:image/svg+xml;charset=utf-8,%3Csvg%20font-family%3D%22-apple-system-body%2C%20ui-sans-serif%2C%20-apple-system%2C%20system-ui%2C%20%26quot%3BSegoe%20UI%26quot%3B%2C%20Helvetica%2C%20%26quot%3BApple%20Color%20Emoji%26quot%3B%2C%20Arial%2C%20sans-serif%2C%20%26quot%3BSegoe%20UI%20Emoji%26quot%3B%2C%20%26quot%3BSegoe%20UI%20Symbol%26quot%3B%22%20font-weight%3D%22400%22%20data-d-component%3D%22svg%22%20fill%3D%22currentColor%22%20style%3D%22color%3Argb\(13%2C%2013%2C%2013\)%22%20viewBox%3D%220%200%20360%20505%22%20width%3D%22100%25%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cdefs%3E%3Cmarker%20id%3D%22msarrow%22%20markerWidth%3D%227%22%20markerHeight%3D%227%22%20refX%3D%226%22%20refY%3D%223%22%20orient%3D%22auto%22%3E%3Cpath%20d%3D%22M0%200%20L6%203%20L0%206%22%20fill%3D%22none%22%20stroke%3D%22%23849ba4%22%2F%3E%3C%2Fmarker%3E%3C%2Fdefs%3E%3Crect%20x%3D%2235%22%20y%3D%226%22%20width%3D%22290%22%20height%3D%2278%22%20rx%3D%227%22%20fill%3D%22%23548f82%22%20fill-opacity%3D%22.065%22%20stroke%3D%22%23548f82%22%2F%3E%3Ctext%20x%3D%22180%22%20y%3D%2223%22%20font-size%3D%2211%22%20font-weight%3D%22600%22%20fill%3D%22%23548f82%22%20text-anchor%3D%22middle%22%3EMORPHOLOGY%20OPTIMIZATION%3C%2Ftext%3E%3Crect%20x%3D%2243%22%20y%3D%2235%22%20width%3D%2286%22%20height%3D%2227%22%20rx%3D%224%22%20fill%3D%22%23548f82%22%20fill-opacity%3D%22.13%22%20stroke%3D%22%23548f82%22%2F%3E%3Ctext%20x%3D%2286%22%20y%3D%2252%22%20font-size%3D%2210%22%20text-anchor%3D%22middle%22%20fill%3D%22currentColor%22%3EFractofusus%3C%2Ftext%3E%3Crect%20x%3D%22135%22%20y%3D%2235%22%20width%3D%2286%22%20height%3D%2227%22%20rx%3D%224%22%20fill%3D%22%23548f82%22%20fill-opacity%3D%22.13%22%20stroke%3D%22%23548f82%22%2F%3E%3Ctext%20x%3D%22178%22%20y%3D%2252%22%20font-size%3D%2210%22%20text-anchor%3D%22middle%22%20fill%3D%22currentColor%22%3ERadial%3C%2Ftext%3E%3Crect%20x%3D%22227%22%20y%3D%2235%22%20width%3D%2286%22%20height%3D%2227%22%20rx%3D%224%22%20fill%3D%22%23548f82%22%20fill-opacity%3D%22.13%22%20stroke%3D%22%23548f82%22%2F%3E%3Ctext%20x%3D%22270%22%20y%3D%2252%22%20font-size%3D%2210%22%20text-anchor%3D%22middle%22%20fill%3D%22currentColor%22%3ECharnia%3C%2Ftext%3E%3Ctext%20x%3D%22180%22%20y%3D%2276%22%20font-size%3D%229%22%20text-anchor%3D%22middle%22%20fill%3D%22currentColor%22%20opacity%3D%22.7%22%3EGA%20%C2%B7%20Generative%20rule%20evolution%3C%2Ftext%3E%3Crect%20x%3D%2243%22%20y%3D%22101%22%20width%3D%22274%22%20height%3D%2245%22%20rx%3D%225%22%20fill%3D%22%23548f82%22%20fill-opacity%3D%22.1%22%20stroke%3D%22%23548f82%22%2F%3E%3Ctext%20x%3D%22180%22%20y%3D%22119%22%20font-size%3D%2212%22%20font-weight%3D%22600%22%20text-anchor%3D%22middle%22%20fill%3D%22currentColor%22%3EFractal%E2%80%93Chaos%20Morphogenesis%3C%2Ftext%3E%3Ctext%20x%3D%22180%22%20y%3D%22134%22%20font-size%3D%229.5%22%20text-anchor%3D%22middle%22%20fill%3D%22currentColor%22%20opacity%3D%22.7%22%3EIFS%20%C3%97%20Nonlinear%20Dynamics%3C%2Ftext%3E%3Crect%20x%3D%2243%22%20y%3D%22163%22%20width%3D%22274%22%20height%3D%2245%22%20rx%3D%225%22%20fill%3D%22%23b28b52%22%20fill-opacity%3D%22.1%22%20stroke%3D%22%23b28b52%22%2F%3E%3Ctext%20x%3D%22180%22%20y%3D%22181%22%20font-size%3D%2212%22%20font-weight%3D%22600%22%20text-anchor%3D%22middle%22%20fill%3D%22currentColor%22%3EPhysical%20Embodiment%3C%2Ftext%3E%3Ctext%20x%3D%22180%22%20y%3D%22196%22%20font-size%3D%229.5%22%20text-anchor%3D%22middle%22%20fill%3D%22currentColor%22%20opacity%3D%22.7%22%3EHomogeneous%20U4%20%2B%20N%3C%2Ftext%3E%3Crect%20x%3D%2243%22%20y%3D%22225%22%20width%3D%22274%22%20height%3D%2245%22%20rx%3D%225%22%20fill%3D%22%23b28b52%22%20fill-opacity%3D%22.1%22%20stroke%3D%22%23b28b52%22%2F%3E%3Ctext%20x%3D%22180%22%20y%3D%22243%22%20font-size%3D%2212%22%20font-weight%3D%22600%22%20text-anchor%3D%22middle%22%20fill%3D%22currentColor%22%3EBody%20Compiler%3C%2Ftext%3E%3Ctext%20x%3D%22180%22%20y%3D%22258%22%20font-size%3D%229.5%22%20text-anchor%3D%22middle%22%20fill%3D%22currentColor%22%20opacity%3D%22.7%22%3EMorphology%20IR%20%E2%86%92%20Assembly%20IR%20%E2%86%92%20MJCF%3C%2Ftext%3E%3Crect%20x%3D%2243%22%20y%3D%22287%22%20width%3D%22274%22%20height%3D%2245%22%20rx%3D%225%22%20fill%3D%22%23638da5%22%20fill-opacity%3D%22.1%22%20stroke%3D%22%23638da5%22%2F%3E%3Ctext%20x%3D%22180%22%20y%3D%22305%22%20font-size%3D%2212%22%20font-weight%3D%22600%22%20text-anchor%3D%22middle%22%20fill%3D%22currentColor%22%3EGPU%20Physics%20%26amp%3B%20Task%20Environment%3C%2Ftext%3E%3Ctext%20x%3D%22180%22%20y%3D%22320%22%20font-size%3D%229.5%22%20text-anchor%3D%22middle%22%20fill%3D%22currentColor%22%20opacity%3D%22.7%22%3EMuJoCo%20Warp%20%2F%20Qualified%20Backend%3C%2Ftext%3E%3Crect%20x%3D%2243%22%20y%3D%22349%22%20width%3D%22274%22%20height%3D%2245%22%20rx%3D%225%22%20fill%3D%22%23638da5%22%20fill-opacity%3D%22.1%22%20stroke%3D%22%23638da5%22%2F%3E%3Ctext%20x%3D%22180%22%20y%3D%22367%22%20font-size%3D%2212%22%20font-weight%3D%22600%22%20text-anchor%3D%22middle%22%20fill%3D%22currentColor%22%3EController%20Optimization%3C%2Ftext%3E%3Ctext%20x%3D%22180%22%20y%3D%22382%22%20font-size%3D%229.5%22%20text-anchor%3D%22middle%22%20fill%3D%22currentColor%22%20opacity%3D%22.7%22%3EPPO%20%C2%B7%20C0%E2%80%93C3%20%C2%B7%20Scale-conditioned%20Policy%3C%2Ftext%3E%3Crect%20x%3D%2243%22%20y%3D%22411%22%20width%3D%22274%22%20height%3D%2245%22%20rx%3D%225%22%20fill%3D%22%23548f82%22%20fill-opacity%3D%22.1%22%20stroke%3D%22%23548f82%22%2F%3E%3Ctext%20x%3D%22180%22%20y%3D%22429%22%20font-size%3D%2212%22%20font-weight%3D%22600%22%20text-anchor%3D%22middle%22%20fill%3D%22currentColor%22%3EScientific%20Evaluation%3C%2Ftext%3E%3Ctext%20x%3D%22180%22%20y%3D%22444%22%20font-size%3D%229.5%22%20text-anchor%3D%22middle%22%20fill%3D%22currentColor%22%20opacity%3D%22.7%22%3EFunction%20%C2%B7%20Learnability%20%C2%B7%20Robustness%3C%2Ftext%3E%3Cpath%20d%3D%22M180%2084%20v16%22%20stroke%3D%22%23849ba4%22%20marker-end%3D%22url\(%23msarrow\)%22%2F%3E%3Cpath%20d%3D%22M180%20146%20v16%22%20stroke%3D%22%23849ba4%22%20marker-end%3D%22url\(%23msarrow\)%22%2F%3E%3Cpath%20d%3D%22M180%20208%20v16%22%20stroke%3D%22%23849ba4%22%20marker-end%3D%22url\(%23msarrow\)%22%2F%3E%3Cpath%20d%3D%22M180%20270%20v16%22%20stroke%3D%22%23849ba4%22%20marker-end%3D%22url\(%23msarrow\)%22%2F%3E%3Cpath%20d%3D%22M180%20332%20v16%22%20stroke%3D%22%23849ba4%22%20marker-end%3D%22url\(%23msarrow\)%22%2F%3E%3Cpath%20d%3D%22M180%20394%20v16%22%20stroke%3D%22%23849ba4%22%20marker-end%3D%22url\(%23msarrow\)%22%2F%3E%3Cpath%20d%3D%22M317%20371%20H343%20V309%20H318%22%20stroke%3D%22%23638da5%22%20stroke-width%3D%221.7%22%20fill%3D%22none%22%20marker-end%3D%22url\(%23msarrow\)%22%2F%3E%3Cpath%20d%3D%22M43%20434%20H13%20V45%20H34%22%20stroke%3D%22%23548f82%22%20stroke-width%3D%221.7%22%20fill%3D%22none%22%20marker-end%3D%22url\(%23msarrow\)%22%2F%3E%3Cpath%20d%3D%22M180%20456%20V474%22%20stroke%3D%22%23849ba4%22%20marker-end%3D%22url\(%23msarrow\)%22%2F%3E%3Ctext%20x%3D%22180%22%20y%3D%22488%22%20font-size%3D%2213%22%20font-weight%3D%22600%22%20text-anchor%3D%22middle%22%20fill%3D%22%23548f82%22%3EF-MCC%3C%2Ftext%3E%3Ctext%20x%3D%22180%22%20y%3D%22501%22%20font-size%3D%2210%22%20text-anchor%3D%22middle%22%20fill%3D%22currentColor%22%20opacity%3D%22.7%22%3EEvolved%20Morphology%20%2B%20Learned%20Intelligence%3C%2Ftext%3E%3C%2Fsvg%3E)

## 下一步行动
[x] 研究目标与边界：分形形态发生、形态计算、主动运动及虚实耦合
[x] 三种形态家族：Fractofusus、Radial、Charnia，以及后续 Hybrid
[x] 基本运动原语：RCP 与辅助连接体系
[x] 递归深度：2–3层
[x] 数学生成语法：三个种子的严格生成规则与局部递归规则
[x] 物理接口规范：端部、中间接口、尺度规格与合法组合
[x] 数学到物理映射：MGU、MEU 和递归子结构之间的映射
[x] 形态进化规则：遗传、分化、生长、剪枝与跨家族杂交
[ ] 硬件参数及验证规范：暂定参数、台架测量、系统辨识
[x] 仿真训练规范：MJX、Playground 式虚实耦合及双优化
[x] 实验评价体系：Level 0–7任务、鲁棒性及非分形对照

## 当前困难
~~找到合适的分形结构或者他们的组合，因为需要让他们运动起来，那动态的变化如何做到是需要考虑的

机械部分的实际架构？


## 相关笔记与资料

- [论文](paper-plan-and-lit-review.md)：项目目标与十七篇文献清单
- [触手夹爪球机器人结构设计](tentacle-gripper-sphere-design.md)：三条触手的要求、半椭球→半碗包络与「中心卷线轮 + 自锁」保持方案，可接上文「机械部分的实际架构？」
## 重要决策
不用分形做递归，因为深度是有限的
分形树与 L-System方向的分形更适合作为原型
<!-- 可选属性：start_date、due_date、priority、parent_project。 -->
## 💡思路
手表链条？
~~寒武纪生物

我有个不成熟的想法，考虑到价格和灵活性美观度等因素，我们或许可以打印一级二级三级连合的部件，其弹性系数可能与粗细、材料相关，只要在不同局部区域做各自处理，或许也能达到想要的效果。