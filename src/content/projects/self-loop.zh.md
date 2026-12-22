---
name: self-loop
tagline: Git 合并零冲突，数据却读不出来。找出互相撞车的两个补丁，让其余改动先走。
github: https://github.com/X32Studio/self-loop
status: 开源 · v4.0.2 · MITNC-1.0
glyph: OSS
cover: /assets/self-loop.webp
locale: zh
featured: true
order: 1
visibility: public
tags:
  - v4.0.2
  - 四柱内核
  - MITNC-1.0
  - 4Q
---

**Self-Loop v4.0.2（四柱内核 · 4Q · MITNC-1.0）** 从洁净索引还原每次 Git 提交，逐项验证。重放 25 张工单时，按根因去重后，智能体调用从基准的 75 次降到 **10 次（−86.7%）**。内核隔离了 2 个冲突补丁，验证通过 19 张，另外 4 张早已修好。

采用 **MIT + NO CLAUDE License（MITNC-1.0）** 许可，**0 个 npm 运行时依赖**（需 Node.js >= 22.14.0），基于 Git 底层命令与 `node:sqlite` WAL 完成洁净验证、闭环结果遥测与存储。`v4.0.2`（`ca5681f`）在 GitHub Actions 全矩阵通过 **453 项快速测试**与 **7 项各跑 20,000 轮的耐久测试**，并内置 `self-loop push --wait-ci` 远端 CI 反应门禁。
