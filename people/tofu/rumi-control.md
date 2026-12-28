---
id: 4e13a793-0f21-4d41-854a-891b956288b4
title: Rumi 四足机器人控制与实机部署手记
type: note
state: draft
owner: tofu
project: thesis
kind: personal
created: 2026-12-28
updated: 2026-12-28
sources: [rumi2026]
---

# Rumi 四足机器人控制与实机部署手记

[返回个人笔记](README.md) · [Rumi 文献卡片](../../literature/rumi2026/传感器与执行器受限条件下低成本舵机四足机器人的仿真到实机策略迁移.md)

## 第 1 页 · 从速度指令到关节目标角

第 1–7 项对照传统步态规划与 Rumi 的策略控制，记录单腿关节、动作缩放、训练与部署流程、姿态四元数和 MJCF 标签。

![第 1 页：四足机构与控制流程对照](assets/rumi-control-1.jpg)

## 第 2 页 · 从执行器辨识到实机控制循环

第 8–12 项记录电机动力学、训练环境与奖励、系统辨识和域随机化，并梳理从加载策略到读取编码器的过程。

![第 2 页：电机动力学、仿真迁移与实机部署](assets/rumi-control-2.jpg)
