---
name: self-loop
tagline: Git 合并零冲突，数据却读不出来。找出互相撞车的两个补丁，让其余改动先走。
github: https://github.com/X32Studio/self-loop
status: 开源 · v5.2.3 · MITNC-1.0
glyph: OSS
cover: /assets/self-loop.webp
locale: zh
featured: true
order: 1
visibility: public
tags:
  - v5.2.3
  - 统一控制面
  - MITNC-1.0
  - 4Q
---

**Self-Loop v5.2.3（统一控制面 · 作用域收敛验证 · MITNC-1.0）** 从洁净索引还原每次 Git 提交，逐项验证。重放 25 张工单时，按根因去重后，智能体调用从基准的 75 次降到 **10 次（−86.7%）**。内核隔离了 2 个冲突补丁，验证通过 19 张，另外 4 张早已修好。

采用 **MIT + NO CLAUDE License（MITNC-1.0）** 许可，**0 个 npm 运行时依赖**（需 Node.js >= 22.14.0），基于 Git 底层命令与 `node:sqlite` WAL 完成洁净验证、闭环结果遥测与存储。`v5.2.3`（`7260086`）移除 `verifyConsolidationDominance` 硬编码的 15 秒超时限制以尊重各探针自身的 `timeoutMs` 配置，通过共享 `scopesIntersect` 与 `execProbe` 按作用域筛选常驻探针（空 `reads` 与 `readsUnsound` 维持严格 fail-closed），并对齐纯测试 `--subtract` 在晋升波次中的 `netTestTokens` 减重判定（`SKILL.md`：4,370 字节）；在 GitHub Actions Node 22.14.0 / 24.x 全矩阵通过 **465 项快速测试**与 **7 项各跑 20,000 轮的耐久测试**。
