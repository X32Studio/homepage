---
name: self-loop
tagline: Git 合并零冲突，数据却读不出来。找出互相撞车的两个补丁，让其余改动先走。
github: https://github.com/X32Studio/self-loop
status: v7.0.0 · MITNC-1.0
glyph: OSS
cover: /assets/self-loop.webp
locale: zh
featured: true
order: 1
visibility: public
tags:
  - v7.0.0
  - 单一确定性内核
  - MITNC-1.0
  - 4Q
---

**Self-Loop v7.0.0（奥卡姆剃刀单一内核 · MITNC-1.0）** 在隔离的洁净 Git 索引中还原每次提交并执行验证，通过故障矩阵将同源根因聚合并触发连带清扫，在晋升前自动隔离互相冲突的补丁集合。

采用 **MIT + NO CLAUDE License（MITNC-1.0）** 许可，**0 个 npm 运行时依赖**（需 Node.js >= 22.14.0），基于 Git 底层命令与 `node:sqlite` WAL 完成洁净验证、闭环结果遥测与存储。

在 `v7.0.0`（`4dbe7fc`）的回归测试中，一个补丁让 A 引用 B，另一个让 B 引用 A。两个补丁单独检查都通过。`admit` 检查合并后的代码时，保留先通过的补丁，以 `cycle-growth` 为由拦下第二个。

Self-Loop 从 Cargo 清单以及 Rust、JavaScript、TypeScript、Python 和 Lean 4 的导入语句中提取依赖关系。在 `domains.json` 中启用 `strict: true` 后，子域省略 `allowDeps` 就不能依赖其他域。内核逐条检查跨域导入是否绕过公开入口 `entry`。删掉一处违规导入、再新增一处，总数没变，新增的那一处仍会触发 `domain-deep-import-growth`。

重复定义同一事实、验证造假等五类违规共用两次整改机会。违规一经核实，内核就会阻止 `promote`。同一任务中，针对同一提交的多次违规报告只计一次。修复须由另一家供应商的模型独立复审。两次整改后仍违规，系统保留工作树并移交主控智能体裁决。

12 月 25 日的 `v6.x` 基线记录了 **51.5% 的生产源码减幅**（`17,485 → 8,483` 行，`12` 模块、`24` 命令，退役 Mode 2 双控制面）。

内核沿用 `src/schema.mjs` 中的统一词法器，遇到未闭合的 `.lean` 块注释即拒绝放行。`self-loop init` 默认生成三态 `agnosticPolicy` 配置骨架（`configured`、`exempt: true`、`unconfigured`），未配置时在 `status`、`check`、`dispatch` 和 `pack` 中告警。

v7.0.0 的 `SKILL.md` 为 4,479 字节。GitHub Actions 在 Node 22.14.0 和 24.x 上均通过 **256 项快速测试**与 **4 项各跑 20,000 轮的耐久测试**。
