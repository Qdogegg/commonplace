---
title: "MorphoGen：利用大语言模型演化机器人形态"
original_title: "MorphoGen: Evolving Robot Morphologies with Large Language Models"
type: paper
state: reading
project: thesis
owner: ""
created: 2026-12-24
updated: 2026-12-27
citekey: morphogen2026
authors: []
year: 2026
venue: "ICLR 2026 (under review; anonymous PDF)"
sources: []
---

# MorphoGen：利用大语言模型演化机器人形态

- **英文原题**：MorphoGen: Evolving Robot Morphologies with Large Language Models
- **作者**：匿名投稿（双盲审稿 PDF）
- **年份 / 出处**：2026 · ICLR 2026 (under review; anonymous PDF)
- **PDF**：[paper.pdf](paper.pdf)

> AI 精读草稿，待人工复核。页码为 PDF 物理页码（从 1 起）并同时核对图号/表号；补充材料与代码未独立核对。

## 一句话贡献

提出 MorphoGen：把完整的 MuJoCo XML 直接作为基因型，让 LLM 在 critic 的文本反馈引导下对原始 XML 做语义变异与交叉，并用结构预训练和两阶段代理适应度降低控制器评估成本，在四个运动基准上进化出高性能且多样的形态。

## 研究问题

如何不受预定义图、语法或固定修改动作空间的限制，直接优化机器人的原始 XML 形态？目标为 $X^{*}=\arg\max_{X\in\Omega_X}L(X,\pi_X)$，其中 $L(X,\pi_X)$ 是 MuJoCo 中固定时间窗内从起点走过的欧氏距离，控制器 $\pi_X$ 必须为每个候选形态单独训练；作者认为现有演化或 RL 方法的中介表示与受限算子把搜索限制在狭窄子空间（第 1–3、5 页）。

## 方法

1. **表示与初始化。** 个体 $M$ 是一份完整 MuJoCo XML，显式定义骨架、关节与物理属性；基因 $G_k$ 是 XML 中具有语义的块，岛是若干个体，种群由多个岛组成。初始种群不从不加指导的随机结构开始，而用“结构预训练”：以专家设计或已有先进方法的高质量 XML 初始化，为 LLM 演化提供先验。这里并不是训练 LLM 的权重（第 4–5 页，§4.1–4.2）。
2. **亲本选择与 LLM 变异/交叉。** 每代做 comprehensive sampling，混合三种亲本来源：各岛适应度最高的精英；以 XML 树编辑距离 TED 衡量的、与其他个体结构差异大的个体；少量均匀随机个体。coding LLM 的提示含当前与采样形态的 XML、适应度、结构树、critic 的改进重点和演化历史；它可把一个亲本的 XML 改写成新变体（变异），也可把多个亲本的 XML 块合并成子代（交叉），并且只返回完整的新 XML。critic LLM 读取形态后给出针对某一方面（如肢长、体节、朝向）的具体文字建议及优缺点；作者称之为 gradient-like textual guidance，但这是自然语言反馈，不是数值梯度（第 4–6 页，§4.1–4.2；第 15–16 页，Appendix C）。
3. **控制器与适应度。** 对固定形态，用 RL 训练运动控制器 $\pi_C$；附录 B 说明采用 PPO，并沿用 T2A 的控制设置。Fitness 是 MuJoCo 中固定时间窗内从起点出发的欧氏位移。报告两组控制器：FC 只训练 0.3M 步，FTC 训练至收敛；主表每个骨架的分数由 6 个种子训练出的控制策略得到（第 5–6 页，§4.1、§5.1；第 7 页，Table 1；第 14 页，Appendix B）。
4. **两阶段代理适应度。** 先用初始形态得到基本控制器 $\pi_0$。阶段 1：每个新候选 $M_i$ 直接由 $\pi_0$ 控制，用 $F_i^1$ 做无需额外训练的快筛，低于阈值的结构被跳过；通过阈值的候选进入阶段 2：把 $\pi_0$ 在 $M_i$ 上微调若干步得 $\pi_i$，再算 $F_i^2$。最终代理适应度按这个条件两阶段流程给出；阈值、微调步数和初筛保留比例未报告（第 6 页，§4.2；第 17 页，Appendix F）。
5. **基准、基线与 backbone。** 在 MuJoCo 的 Hopper（2D Locomotion）、Ant（3D Locomotion）、Swimmer、Gap Crosser（Gap）四个环境评测；基线为 NGE、ESS、RGS、T2A、SARD、RoboMorph、RoboMoRe，LLM 类方法统一以 Qwen3 为 backbone。本文及 NGE/ESS/RGS 用 PPO 为固定骨架训练控制；T2A、SARD 同时优化形态与控制，作者称只取 T2A 优化前一半步数的参考结果来比较（第 6 页，§5.1；第 9 页，Fig. 8）。

## 关键证据（页码 / 图号）

| 问题 | 论文报告的观测 | 原文位置 |
| --- | --- | --- |
| 四个基准上相对强基线如何？ | Table 1 给 6 个控制器种子的均值±误差。FC（仅 0.3M 步）下 MorphoGen1 四项均第一：Hopper 2474.1±163.6、Ant 1560.4±110.3、Swimmer 1056.3±15.5、Gap 969.1±62.4。FTC（训练至收敛）为 7409.0±654.2、4740.6±282.6、1058.0±37.4、5652.7±280.5，除 Hopper 外均第一；Hopper 的 FTC 最高是 T2A 的 8130.4±1093.8。 | PDF 第 7 页，Table 1、§5.2；第 6 页，§5.1 |
| Critic 与结构预训练各有多重要？ | 去掉 critic LLM 或初始精英结构后，作者报告平均运动分数分别下降 50.5% 与 65.7%；无 critic 时 Gap 从 5652.7 降至 866.4（−84.7%）；无结构预训练时 Ant 只有完整框架的 28.2%。Fig. 7(b) 标注 2715.5（w/o Critic LLM）和 1344.8（w/o Structure Pretrain），与 Fig. 7(a) 的 Ant 消融柱相符。 | PDF 第 9 页，§5.4，Fig. 7 |
| 代理适应度的代价与收益？ | 典型代理评估约 2 分钟，从零训练最优控制器约 3 小时（作者称约 100 倍）。Table 5：无代理 40 次迭代约 108 h，Hopper/Ant/Swimmer 为 5796.0/3862.8/789.7；代理 40 次约 1.2 h，为 5018.3/3194.6/754.8；代理 100 次约 4 h，为 7409.0/4740.6/1058.0。作者称全预算比无代理的 overall performance 高 28.2%、每迭代少 96% 算力。 | PDF 第 17 页，Appendix F，Table 5 |
| Backbone 规模与 reasoning 有何影响？ | Qwen3 从 Large(235B) 缩至 Small(0.6B) 时，正文报 locomotion score 从 7409.0 降至 424.3（−94.3%）；Fig. 8(a) 另列 Mid(30B)，并在四环境分别比较。Fig. 8(b) 比较 Qwen、DeepSeek、Gemini 的 Thinking 与 Instant 变体，作者称 reasoning 模型明显更强，但未给逐项数字。 | PDF 第 9–10 页，§5.5，Fig. 8 |
| 形态是否多样、是否只是在复制初始解？ | Ant 中取各方法 top-5 形态算平均成对多样性：TED 为 MorphoGen 0.396、T2A 0.183、RoboMoRe 0；JSD（肢长分布）为 0.248、0.129、0.165。Table 3 的“最佳进化解 vs 初始基因型”TED 相似度为 Hopper 54.1%、Ant 22.6%、Swimmer 43.7%、Gap 35.1%，越低表示差异越大。 | PDF 第 17 页，Appendix E，Table 4；Table 3 |
| 初始基因型有多大影响？ | Table 2（rp 为 10% 随机扰动）：T2A 3858.7、T2A(rp) 3764.2、NGE 2478.5、NGE(rp) 2608.9、T2A+NGE 4740.6、T2A(rp)+NGE(rp) 4415.2。作者称扰动下下降有限，并强调初始基因型只是高层引导。Table 2 未注明环境；数值与 Ant-FTC 的 4740.6 吻合，应为 Ant 结果（推断）。 | PDF 第 16 页，Appendix D，Table 2；第 5 页，§4.2 |

## 局限与不确定性

- **作者自述的范围：仅仿真。** 所有评估都在 MuJoCo，fitness 只是固定时间窗内的位移；没有实物或 sim-to-real 实验。作者在讨论和伦理声明中把形态与控制协同进化、多个专用 LLM 协作列为未来工作（第 10–11 页）；所以第 7 页的“real-world applications”只是潜力表述，不是验证结果。
- **作者自述的依赖：高质量初始基因型。** Table 2 中 T2A、NGE、T2A+NGE 三种初始结构得到 3858.7、2478.5、4740.6 的不同最终分数（原文未注明环境，数值上应是 Ant）；结构预训练依赖专家或已有方法的先验，不能据此声称从零发现通用形态。作者也称初始基因型可能让演化走向很不同的解（第 16 页）。
- **核对发现：复现信息不足且稿件的评审状态有限。** 正文与附录没给主实验的岛数、每岛个体数、进化代数、阶段 1 阈值、微调步数及采样/解码参数，也未明说主配置的 Qwen3 规格；正文只写 Qwen3，而 Fig. 8 的档位是 235B/30B/0.6B，7409.0 与 Large 的 Hopper 柱一致，故“主结果用 235B”只是推断。稿件是匿名在审稿（第 1 页页眉），代码和超参数仅承诺将匿名发布（第 11 页），本次未独立核对。
- **核对发现：提升百分比的口径未对齐。** 摘要/引言称 >52.9%；第 7 页写 FTC 平均提升 57.5%（相对 state-of-the-art RL baselines）、至少 29.5%，又说受限基线平均性能仅为 MorphoGen 的 63.5%；第 8 页又写 FTC 平均提升 40.5%。这些数字的基线集合与加权方式原文未逐项说明，不能混用；其中 57.5% 与 $1/0.635-1\approx57.5\%$ 相符，可能对应受限基线口径。Table 5 的 28.2% 可按各环境相对提升取平均复算，但“每迭代少 96% 算力”若按表中总时长÷迭代数粗算，降幅约为 98.5%；Table 1 的“±”是标准差还是标准误也未注明（只有 6 seeds 的说明）。
- **比较协议的不确定性。** 作者称 T2A/SARD 只取 T2A 前一半优化步数的参考结果（第 6 页），但未给具体步数或如何统一到各任务；RoboMorph 基线只在 Ant 有报告值（FC 853.3±60.8，FTC 2842.3±353.4），其余为“/”；FTC 下 Hopper 的 T2A（8130.4）高于 MorphoGen1（7409.0）。因此“全面优于强基线”的概括不覆盖这些空项和例外（第 6–7 页，Table 1）。

## 对我们项目的可检验启发

## 下一步
