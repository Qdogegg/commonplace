---
title: "RoboMorph：利用大语言模型演化机器人形态"
original_title: "RoboMorph: Evolving Robot Morphology using Large Language Models"
type: paper
state: reading
project: thesis
owner: ""
created: 2026-12-24
updated: 2026-12-27
citekey: qiu2025-robomorph
authors:
  - "Kevin Qiu"
  - "Władysław Pałucki"
  - "Krzysztof Ciebiera"
  - "Paweł Fijałkowski"
  - "Marek Cygan"
  - "Łukasz Kuciński"
year: 2025
venue: "ICLR 2025 Workshop on Foundation Models in the Wild"
arxiv: "2407.08626"
sources: []
---

# RoboMorph：利用大语言模型演化机器人形态

- **英文原题**：RoboMorph: Evolving Robot Morphology using Large Language Models
- **作者**：Kevin Qiu；Władysław Pałucki；Krzysztof Ciebiera；Paweł Fijałkowski；Marek Cygan；Łukasz Kuciński
- **年份 / 出处**：2025 · ICLR 2025 Workshop on Foundation Models in the Wild
- **arXiv**：[2407.08626](https://arxiv.org/abs/2407.08626)
- **PDF**：[paper.pdf](paper.pdf)

> AI 精读草稿，待人工复核。页码为 PDF 物理页码（从 1 起）并同时核对图号/表号；补充材料与代码未独立核对。

## 一句话贡献

提出 RoboMorph：把模块化机器人设计写为遵循机器人语法的文本，由 GPT-4o 生成设计与推理，经编译器转成 MuJoCo XML、用 SAC 在 MJX 中训练控制器，并按适应度做带 best-shot prompting 的进化搜索，得到针对四种地形特化的机器人。

## 研究问题

给定地形，如何同时找到高适应度的模块化机器人形态 $D$ 与其控制策略 $\pi$？作者将目标写成 $D^{*}=\arg\max_{D}\max_{\pi}J(\pi,D)$：$D$ 包括骨架结构以及肢长、关节类型、末端执行器等，目标是对设计条件化的折扣累积奖励；由于同时搜索形态与控制代价高，作者把流程拆为交替的设计阶段与控制阶段，并检验 LLM 生成的设计能否随演化反馈逐步改进（第 2–3 页，式 (1)–(2)）。

## 方法

1. **表示与编译。** 每个设计是遵循 RoboGrammar 机器人语法的文本：先按结构规则从起始符号构造 body/limb，再按组件规则选参数；附录提示给出的组件取值包括 body 15 cm、limb 10–15 cm、膝 0–60°、肘 0–180°、末端 wheel/null（第 13–14 页，Appendix B）。文本由编译器转成 MuJoCo XML；作者称早期让 GPT-4 直接生成 XML 不可靠（第 4–5 页，§3.3）。
2. **提示与候选生成。** 用 GPT-4o 的 chat API 及默认设置。输入由 system prompt（语法规则和逐步推理要求）、固定 user prompt 与 few-shot 示例组成。初始 few-shot 由语法规则随机采样生成；之后把高分设计及其理由放入容量为 K 的队列，下一轮回填为示例，即作者所称的 best-shot prompting。作者有意不把适应度数值放进提示，因为观察到会让 LLM 过拟合既有设计、降低探索（第 4–5 页，§3.1–3.2；第 13 页，算法 2）。
3. **控制训练。** 每个 XML 在 MJX（JAX 版 MuJoCo）与 Brax 中用 SAC 从零训练控制策略；作者也试过 PPO，但称 SAC 在不同设计上更稳定。状态是各关节的位置与速度，动作是 (−1,1) 内的关节驱动，奖励是瞬时前向速度。策略与 critic 都是 [256,256] 全连接网络，用 ReLU、Adam，训练 1,000,000 次环境交互，batch size 256。搜索阶段关闭机器人各 body 间碰撞以加速，与 Robogrammar 比较时再启用；8 个设计并行训练于 8 块 NVIDIA A100-40GB（第 5–7 页，§3.4–4.1；第 16 页，Table 1）。
4. **适应度与进化更新。** 对每个设计，用其策略做 $N=128$ 次随机 rollout，先取每条轨迹的平均奖励，再对 128 条取平均作为适应度（式 (4)）；轨迹在 z 坐标超出预设健康范围或回合结束时终止。每代保留队列中最好的 top-k 设计及理由供下一轮 few-shot 使用，其余淘汰。主实验为 8 个随机种子 × 50 个演化代 × 每代 32 个设计，即每 seed 1,600 个设计；单 seed 约 200 GPU 小时（第 4 页，算法 1；第 6–7 页，§4.1）。
5. **地形与对照设置。** 四个地形为 Ridged（均匀凸脊，平均间距 2 m）、Flat（摩擦系数 1.0）、Frozen（摩擦系数 0.05）、Beams（上方悬空的横梁）。与 Robogrammar 的对照只覆盖 Ridged、Flat、Frozen：作者把其最佳设计重建为 XML，在本环境启用机体碰撞，并对每个设计以 RL 重新训练控制器，在 8 个种子上比较平均适应度；Beams 无 Robogrammar 结果（第 3 页，§2.2；第 8 页，§4.3；第 16 页，Fig. 7）。

## 关键证据（页码 / 图号）

| 问题 | 论文报告的观测 | 原文位置 |
| --- | --- | --- |
| 进化是否真的在改进设计？ | 主实验报告：每个地形上，8 个种子的种群最优适应度均值在 50 代内总体上升，并给出 95% CI（Fig. 4(a)）；最佳单 seed 曲线也呈台阶式上升（Fig. 4(b)）。读图第 50 代均值约为 Ridged≈490、Flat≈810、Frozen≈920、Beams≈940；正文未列末值数表，此四项为按图估读。 | PDF 第 7 页，Fig. 4；第 6–7 页，§4.1–4.2 |
| 与 Robogrammar 比结果如何？ | 开启机体碰撞、跨 8 seeds 比较时：Ridged 两者误差棒重叠（读图≈960 vs ≈940）；Flat 的差距最大（≈1230 vs ≈680）；Frozen 也更高（≈680 vs ≈510）；Beams 只有 RoboMorph（≈1070）。作者认为 Flat 的收益与轮式末端执行器有关。 | PDF 第 8 页，§4.3，Fig. 6 |
| 四个地形的最优形态一样吗？ | Ridged→长肢＋膝关节；Flat→短肢＋无驱动轮；Frozen→六足，上腿均有刚性关节；Beams→与 Flat 类似但肢体更短。作者只作定性描述，未给结构尺寸表或针对单个形态特征的分离消融。 | PDF 第 7 页，§4.2，Fig. 5；第 3 页，§2.2 |
| 搜索和评测的规模、训练预算？ | 8 seeds × 50 代 × 每代 32 个设计 ⇒ 每 seed 1,600 个设计（合计 12,800 次设计评测）；每设计训练 1,000,000 次环境交互、batch 256、网络 [256,256]，8 个设计并行占 8 块 A100-40GB，单 seed≈200 GPU 小时。适应度取 $N=128$ 次随机 rollout 的平均每步前向速度。 | PDF 第 6–7 页，§4.1，式 (3)–(4)；第 16 页，Table 1 |
| 哪些报告细节会影响复现？ | 主曲线给 8 seeds 的 95% CI，对照图给 8 seeds 的误差棒，但正文未见显著性检验。附录 Table 1 把 `num_envs` 列了两次（4096 和 1024），未解释区别；few-shot/top-k 数 K、GPT-4o 版本和解码参数未给数值。 | PDF 第 7–8 页，Fig. 4、Fig. 6；第 16 页，Table 1；第 4–5 页，§3.1–3.2 |

## 局限与不确定性

- **作者自述：对照不完全同管线。** Robogrammar 的最佳设计由作者手工重建为 XML，质量、尺寸等物理参数可能有出入；Robogrammar 原用 MPC、略有不同的奖励和 PyBullet，而这里用 model-free SAC、MJX，并为对照开启机体碰撞。因此 Fig. 6 与关闭碰撞的 Fig. 4(b) 在绝对适应度上不可直接比较，也不等于对 Robogrammar 原始结果的直接复现（第 8 页）。
- **作者自述：范围仍是单地形仿真。** 每个地形单独优化；作者没有证明同一形态能同时穿越多种地形，也未做真机或制造验证。更定制的提示、更广的环境以及形态与控制的联合生成都被列为未来工作（第 9 页）。
- **核对发现：复现参数有缺口。** 附录 Table 1 中 `num_envs` 同时为 4096 和 1024，未说明各自对应什么；保留示例数 K、GPT-4o 的版本/日期/解码参数未报告。正文提到 zero-shot 会产生不合语法的幻觉，但未报告无效输出比例（第 4–5、16 页）。
- **外推边界：适应度只代表仿真速度。** 指标是在 MJX 中、搜索时关闭机体碰撞后的平均前向速度；未测能耗、鲁棒性、可制造性或 sim-to-real。语法可行且仿真得分高，不等于已证明真实可部署（第 3、5–6 页）。
- **证据强度：缺组件消融和显著性检验。** 主结果只有 8 seeds 的 95% CI/误差棒；正文未见对 best-shot 示例、推理文本或去掉适应度数值的受控消融，因此不能把提升单独归因于 LLM 的设计先验（第 4–8 页）。

## 对我们项目的可检验启发

## 下一步
