# tofu 的个人笔记

[毕业设计项目总览](../../projects/thesis/README.md) · [团队文献库](../../literature/README.md) · [成员工作区](../README.md)

## 分形机器人与控制

- [分形机器人研究构想与生成规则](fractal-morphology-research-notes.md) — 从 Frond 的连接规则读起，了解如何生成 MJCF 模型，以及哪些假设需要通过分层任务验证。
- [F-MCC 技术规范 v1.0](fmcc-master-technical-spec-v1.md) — 查阅形态与控制协同设计的数学定义、软件架构、训练接口和实验规范。

## 四足机器人与实机部署

- [Rumi 四足机器人控制与实机部署手记](rumi-control.md) — 两页手写原稿，附团队文献卡片入口。
  - [第 1 页 · 从速度指令到关节目标角](assets/rumi-control-1.jpg) — 传统步态规划与策略控制、动作缩放、四元数和 MJCF。
  - [第 2 页 · 从执行器辨识到实机控制循环](assets/rumi-control-2.jpg) — 电机动力学、域随机化、PPO 训练和传感器初始化。

## 夹爪设计与抓取

- [触手夹爪球机器人结构设计](tentacle-gripper-sphere-design.md) — 查看设计要求、结构草图、项目进度和形态保持方案。
- [机器人抓取规划与控制手记](grasp-planning-and-control.md) — 两页手写原稿，可直接查看原图。
  - [第 1 页 · 从视觉识别到抓取执行](assets/grasp-control-1.jpg) — 手指自由度、正逆运动学、MuJoCo 仿真与力矩控制。
  - [第 2 页 · 步态、避障与形态进化](assets/grasp-control-2.jpg) — 支撑相与摆动相、贝塞尔轨迹、动力系统避障与适应度函数。

## 论文与文献

[论文计划与 17 篇文献阅读笔记](paper-plan-and-lit-review.md) 记录了项目早期目标、阶段进展和阅读要点。文献整理时间早于 2026-12-25，后续收录请查阅[团队文献库](../../literature/README.md)。

## 协作与来源

本目录由 [tofu](https://github.com/tofuliuo) 维护，其他成员默认只读，建议请通过 PR 评论提出。这里的研究草稿仍需核验。形成团队结论时，请按[证据约定](../../_meta/conventions.md)补充来源，整理至 `ideas/` 或[毕业设计项目](../../projects/thesis/README.md)。

2026-12-25 从旧库 `02 Notes/毕设` 迁入四篇笔记，保留原文与中文标题，统一文件名、归属和状态字段。迁入时将 17 个 PDF 引用改为指向文献库，复制 11 张原文引用的图片到 `assets/`，并将内部链接改为相对路径。
