---
name: self-loop
tagline: Git 合并零冲突，数据却读不出来。找出互相撞车的两个补丁，让其余改动先走。
github: https://github.com/X32Studio/self-loop
status: 开源 · v5.2.1 · MITNC-1.0
glyph: OSS
cover: /assets/self-loop.webp
locale: zh
featured: true
order: 1
visibility: public
tags:
  - v5.2.1
  - 统一控制面
  - MITNC-1.0
  - 4Q
---

**Self-Loop v5.2.1（统一控制面 · 状态模型检验 · MITNC-1.0）** 从洁净索引还原每次 Git 提交，逐项验证。重放 25 张工单时，按根因去重后，智能体调用从基准的 75 次降到 **10 次（−86.7%）**。内核隔离了 2 个冲突补丁，验证通过 19 张，另外 4 张早已修好。

采用 **MIT + NO CLAUDE License（MITNC-1.0）** 许可，**0 个 npm 运行时依赖**（需 Node.js >= 22.14.0），基于 Git 底层命令与 `node:sqlite` WAL 完成洁净验证、闭环结果遥测与存储。`v5.2.1`（`653cc6d`，承接 `v5.2.0` `6951ca7`）在 `partitionContestedChanges` 统一反敷衍与复核留观分区，新增直连源码 BFS 状态机模型检验、双向防霍桑身份脱敏与 Wave-0 可执行验证脚本 `@FIXTURES` 自动发现（`SKILL.md` 瘦身至 4,370 字节），清理已退役 `v3`/`v4` CI 分支配置，并在 GitHub Actions Node 22.14.0 / 24.x 全矩阵通过 **460 项快速测试**与 **7 项各跑 20,000 轮的耐久测试**。
