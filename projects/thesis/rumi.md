---
title: "Rumi：低成本四足机器人的搭建与仿真迁移"
type: idea
state: proposed
project: thesis
owner: ""
created: "2026-12-28"
updated: "2026-12-28"
sources: [rumi2026]
---

# Rumi：低成本四足机器人的搭建与仿真迁移

[搭建入口](https://vishcomestrue.github.io/rumi-open-source-quadruped/#build) · [硬件与部署](https://github.com/vishcomestrue/rumi-open-source-quadruped/blob/956794447672bf3c2b1d629815014313ae51e109/README.md) · [训练代码](https://github.com/vishcomestrue/rumi-mjlab/tree/719d56c35db786bbc1b2e5044fae43fd97eb7dc7/src) · [返回文献库](../../literature/README.md)

> 阅读草稿，待人工复核。作者 Vishwanath R 在项目页给出了 2026 年 IIT Jodhpur 硕士论文的引用（`rumi2026`）。下文依据项目页和固定版本源码，未核对学位论文全文，也未实机复现。

## 核心主张与假设

Rumi 先测一个带负载的真实关节，再让仿真关节回放同一组指令，最后比较整机动作。这个顺序能帮助我们区分两个问题：控制策略给出的目标是否合理，以及执行器能否跟上目标。

**项目假设**：对我们的卷曲夹爪，先辨识带负载的驱动响应，可能比只用舵机标称参数更准确地预测闭合时间。四足机器人的结果不能直接证明这一点。

## 搭建与复现顺序

| 环节 | Rumi 的做法 | 复现时先核对什么 |
| --- | --- | --- |
| 机械结构 | PLA 打印机身，每腿用 3 个 MX-64，分别驱动髋侧摆、髋俯仰和膝关节 | 对照 CAD、URDF 和 MuJoCo 模型检查关节轴向、零位与限位 |
| 通信与感知 | 树莓派 4 经 U2D2 连接 12 个舵机，部署总线为 4 Mbaud，BNO-080 提供姿态信息 | 分开检查关节回读顺序与 IMU 坐标系 |
| 单关节辨识 | 记录扫频和阶跃响应，用 CMA-ES 拟合等效惯量、阻尼及摩擦损失 | 用未参与拟合的轨迹比较位置误差与响应滞后 |
| 整机对照 | 真机与仿真回放相同的逆运动学指令，叠加查看运动 | 分别比较关节轨迹和足端偏差，留意对齐方式 |
| 训练与部署 | 在 MuJoCo 中用 PPO 分别训练速度跟踪和起身策略，树莓派以 50 Hz 运行策略 | 先按部署说明做无硬件试运行，再单独验证 IMU；记录每个控制周期耗时 |

依据：`rumi2026` 项目页 [The Robot、Approach、Build Your Own Rumi](https://vishcomestrue.github.io/rumi-open-source-quadruped/#build)，[部署说明第 169–218 行](https://github.com/vishcomestrue/rumi-open-source-quadruped/blob/956794447672bf3c2b1d629815014313ae51e109/README.md#L169-L218)，训练任务 [速度跟踪](https://github.com/vishcomestrue/rumi-mjlab/tree/719d56c35db786bbc1b2e5044fae43fd97eb7dc7/src/rumi_velocity) 和 [起身](https://github.com/vishcomestrue/rumi-mjlab/tree/719d56c35db786bbc1b2e5044fae43fd97eb7dc7/src/rumi_getup)。表中第三列为复现建议。

## 支持证据与复现细节

**位置和速度的权重需要显式指定。** 项目页 Stage 1 说明最终拟合把速度误差权重设为零。脚本默认值却是 `None`，省略参数时会按数据计算权重。要对照网页所述设置，应显式指定 `--vel-weight 0`，并把速度误差另列为评价指标。见 [损失函数第 174–195 行](https://github.com/vishcomestrue/rumi-open-source-quadruped/blob/956794447672bf3c2b1d629815014313ae51e109/sim2real/sysid_load/sysid_load.py#L174-L195) 和 [参数解析及权重计算第 313–365 行](https://github.com/vishcomestrue/rumi-open-source-quadruped/blob/956794447672bf3c2b1d629815014313ae51e109/sim2real/sysid_load/sysid_load.py#L313-L365)。

**整机叠加展示有边界。** 项目页 Stage 2 以共同地面为参考对齐足端。由此可以观察相对姿态差异，但不能仅凭画面重合推断全局位移误差很小。见 [项目页 Stage 2](https://vishcomestrue.github.io/rumi-open-source-quadruped/#build)。

## 反对证据与风险

- [视频与失败案例](https://vishcomestrue.github.io/rumi-open-source-quadruped/) 中的 0.5 m/s 是仿真速度指令，不能当成实机测得的稳定速度。起身演示从坐姿开始，不能据此推断任意翻倒姿态都能恢复。
- 作者报告大俯仰角下的姿态估计误差、舵机带宽与回差都会影响实机动作。作者没有系统比较其他电机，低成本优势仍需结合物料清单评估。
- 对夹爪而言，拉索松弛、导向摩擦和软体变形可能比电机本身更影响末端轨迹。建议结合[螺旋夹爪与接触压力研究](../../literature/README.md)区分驱动误差和接触误差。

## 最小验证实验与可证伪预测

固定一套夹爪、预紧量与负载，用同一批未参与拟合的开合指令比较两种模型。基线使用标称参数，对照组使用带载辨识参数。同步记录目标角、实际角和指尖位置，比较关节角均方根误差、指尖闭合时间误差和反向运动时的延迟。

若关节误差降低但指尖闭合时间没有改善，说明仅校准执行器不足以解释末端误差。下一步应单独测量拉索传动与软体结构。TODO：确定样机、数据版本和测量方法后建立实验记录。

## 引用

Vishwanath R，*Sim-to-Real Policy Transfer on a Low-Cost Servo Quadruped under Sensor and Actuator Constraints*，Indian Institute of Technology Jodhpur，2026。来源为[作者项目页 Citation](https://vishcomestrue.github.io/rumi-open-source-quadruped/)，条目见 [references.bib](../../references.bib)。
