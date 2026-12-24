---
name: self-loop
tagline: Git 合并零冲突，数据却读不出来。找出互相撞车的两个补丁，让其余改动先走。
github: https://github.com/X32Studio/self-loop
status: 开源 · v5.2.2 · MITNC-1.0
glyph: OSS
cover: /assets/self-loop.webp
locale: zh
featured: true
order: 1
visibility: public
tags:
  - v5.2.2
  - 统一控制面
  - MITNC-1.0
  - 4Q
---

**Self-Loop v5.2.2（统一控制面 · 反馈闭环 · MITNC-1.0）** 从洁净索引还原每次 Git 提交，逐项验证。重放 25 张工单时，按根因去重后，智能体调用从基准的 75 次降到 **10 次（−86.7%）**。内核隔离了 2 个冲突补丁，验证通过 19 张，另外 4 张早已修好。

采用 **MIT + NO CLAUDE License（MITNC-1.0）** 许可，**0 个 npm 运行时依赖**（需 Node.js >= 22.14.0），基于 Git 底层命令与 `node:sqlite` WAL 完成洁净验证、闭环结果遥测与存储。`v5.2.2`（`6de4b2b`）闭环 10 项多智能体实战并发反馈（活跃 builder 工作树保护、已退役未晋升声明驱逐、未核验 `owner_directive` 门禁可见化、`--supersedes` / `--allow-amend` 链下 `cleanupSeal` 稳定哈希、Rust 原始字符串词法与跨语言环境变量读取识别、窄 `--reads` 跨提交翻转自动退回全树缓存键），将 CI 收敛至单一 `main` 主干（`SKILL.md`：4,370 字节），并在 GitHub Actions Node 22.14.0 / 24.x 全矩阵通过 **463 项快速测试**与 **7 项各跑 20,000 轮的耐久测试**。
