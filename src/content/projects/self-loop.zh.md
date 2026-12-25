---
name: self-loop
tagline: Git 合并零冲突，数据却读不出来。找出互相撞车的两个补丁，让其余改动先走。
github: https://github.com/X32Studio/self-loop
status: 开源 · v6.1.2 · MITNC-1.0
glyph: OSS
cover: /assets/self-loop.webp
locale: zh
featured: true
order: 1
visibility: public
tags:
  - v6.1.2
  - 单一确定性内核
  - MITNC-1.0
  - 4Q
---

**Self-Loop v6.1.2（奥卡姆剃刀单一内核 · MITNC-1.0）** 在隔离的洁净 Git 索引中还原每次提交并执行验证，通过故障矩阵将同源根因聚合并触发连带清扫，在晋升前自动隔离互相冲突的补丁集合。

采用 **MIT + NO CLAUDE License（MITNC-1.0）** 许可，**0 个 npm 运行时依赖**（需 Node.js >= 22.14.0），基于 Git 底层命令与 `node:sqlite` WAL 完成洁净验证、闭环结果遥测与存储。`v6.1.2`（`6756c47`）延续 `v6.x` 奥卡姆剃刀瘦身架构——砍掉 **51.5% 生产源码**（`17,485 → 8,483` 行，`12` 模块、`24` 命令）、退役 Mode 2 双控制面并将三套词法器统一至 `src/schema.mjs`（`SKILL.md`：4,493 字节）——将 `agnosticPolicy` 门禁升级为三态（`configured`、`exempt: true`、`unconfigured`；`self-loop init` 默认生成骨架，未配置时跨 `status` / `check` / `dispatch` / `pack` 显式告警），补齐未闭合 `.lean` 块注释 fail-closed 扫描，并将对象无关原则同步写入 Builder 与 Reviewer 上下文包及 `SKILL.md` 契约，在 GitHub Actions Node 22.14.0 / 24.x 全矩阵通过 **250 项快速测试**与 **4 项各跑 20,000 轮的耐久测试**。
