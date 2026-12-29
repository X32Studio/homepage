---
name: self-loop
tagline: Git 合并零冲突，数据却读不出来。找出互相撞车的两个补丁，让其余改动先走。
github: https://github.com/X32Studio/self-loop
status: 开源 · v6.1.3 · MITNC-1.0
glyph: OSS
cover: /assets/self-loop.webp
locale: zh
featured: true
order: 1
visibility: public
tags:
  - v6.1.3
  - 单一确定性内核
  - MITNC-1.0
  - 4Q
---

**Self-Loop v6.1.3（奥卡姆剃刀单一内核 · MITNC-1.0）** 在隔离的洁净 Git 索引中还原每次提交并执行验证，通过故障矩阵将同源根因聚合并触发连带清扫，在晋升前自动隔离互相冲突的补丁集合。

采用 **MIT + NO CLAUDE License（MITNC-1.0）** 许可，**0 个 npm 运行时依赖**（需 Node.js >= 22.14.0），基于 Git 底层命令与 `node:sqlite` WAL 完成洁净验证、闭环结果遥测与存储。

在 `v6.1.3`（`37faffe`）中，如果同一合并列车里后续的 `PROVEN` 提交覆盖了已退役任务改过的文件，且没有未解决的 `sham-verification` 质疑，`promote` 可在快进合并时保留该祖先提交。原任务仍为 `RETIRED`，其变更 ID 不计入 `promotedIds`。每次晋升时，`promoteClaims` 对 `verifiedHead` 上的共享决策见证探针按 ID 去重，并按 `--jobs` 限制并发数。

12 月 25 日的 `v6.x` 基线记录了 **51.5% 的生产源码减幅**（`17,485 → 8,483` 行，`12` 模块、`24` 命令，退役 Mode 2 双控制面）。内核沿用 `src/schema.mjs` 中的统一词法器，遇到未闭合的 `.lean` 块注释即拒绝放行。`self-loop init` 默认生成三态 `agnosticPolicy` 配置骨架（`configured`、`exempt: true`、`unconfigured`），未配置时在 `status`、`check`、`dispatch` 和 `pack` 中告警。Builder、Reviewer 上下文包和 `SKILL.md`（4,493 字节）沿用同一套对象无关规则。GitHub Actions 在 Node 22.14.0 和 24.x 上均通过 **250 项快速测试**与 **4 项各跑 20,000 轮的耐久测试**。
