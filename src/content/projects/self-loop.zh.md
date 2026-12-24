---
name: self-loop
tagline: Git 合并零冲突，数据却读不出来。找出互相撞车的两个补丁，让其余改动先走。
github: https://github.com/X32Studio/self-loop
status: 开源 · v6.0.0 · MITNC-1.0
glyph: OSS
cover: /assets/self-loop.webp
locale: zh
featured: true
order: 1
visibility: public
tags:
  - v6.0.0
  - 单一确定性内核
  - MITNC-1.0
  - 4Q
---

**Self-Loop v6.0.0（奥卡姆剃刀单一内核 · MITNC-1.0）** 在隔离的洁净 Git 索引中还原每次提交并执行验证，通过故障矩阵将同源根因聚合并触发连带清扫，在晋升前自动隔离互相冲突的补丁集合。

采用 **MIT + NO CLAUDE License（MITNC-1.0）** 许可，**0 个 npm 运行时依赖**（需 Node.js >= 22.14.0），基于 Git 底层命令与 `node:sqlite` WAL 完成洁净验证、闭环结果遥测与存储。大版本 `v6.0.0`（`16b5240`）大幅砍掉 **53.0% 生产源码**（`17,485 → 8,224` 行，`17 → 12` 模块）、**50.4% 测试代码**（`14,560 → 7,215` 行），并将命令从 `36 → 24`——彻底退役 Mode 2 自治调度器消除双控制面分叉，将三套词法器统一收敛至 `src/schema.mjs` 单一真值（`SKILL.md`：4,383 字节），并在 GitHub Actions Node 22.14.0 / 24.x 全矩阵通过 **237 项快速测试**与 **4 项各跑 20,000 轮的耐久测试**。
