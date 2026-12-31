---
name: self-loop
tagline: Git 合并零冲突，数据却读不出来。找出互相撞车的两个补丁，让其余改动先走。
github: https://github.com/X32Studio/self-loop
status: v7.1.1 · MITNC-1.0
glyph: OSS
cover: /assets/self-loop.webp
locale: zh
featured: true
order: 1
visibility: public
tags:
  - v7.1.1
  - 单一确定性内核
  - MITNC-1.0
  - 4Q
---

**Self-Loop v7.1.1（奥卡姆剃刀单一内核 · MITNC-1.0）** 在隔离的洁净 Git 索引中还原每次提交并执行验证，通过故障矩阵将同源根因聚合并触发连带清扫，在晋升前自动隔离互相冲突的补丁集合。

采用 **MIT + NO CLAUDE License（MITNC-1.0）** 许可，**0 个 npm 运行时依赖**（需 Node.js >= 22.14.0），基于 Git 底层命令与 `node:sqlite` WAL 完成洁净验证、闭环结果遥测与存储。

在 `v7.1.1`（`334e5d4`）中，`self-loop check --diagnose` 从 12 个维度检查架构与验证流程，包括模块耦合和循环依赖。即使 12 项检查全部通过，报告仍可能建议拆分过大的文件。

计算生产代码指标前，Self-Loop 现在会跳过 Rust 中标有 `#[cfg(test)]`、`#[test]` 或 `#[tokio::test]` 等测试属性的代码段。测试里的 `.unwrap()` 不再计入 `prodUnwraps`。启用 `zeroMock` 后，仍会检查测试代码中的 mock。

在 `domains.json` 中启用 `strict: true` 后，开发智能体可以在任务包的 `@DIAGNOSIS` 中看到所属模块配置的 `maxFileLines` 行数上限。在命令行回归测试中，文件超过上限后，`selfcheck` 和 `admit` 都拒绝了这次改动。把代码拆到同一模块的两个文件中后，两项检查都通过了。

Self-Loop 从 Cargo 清单以及 Rust、JavaScript、TypeScript、Python 和 Lean 4 的导入语句中提取依赖关系。在 `domains.json` 中启用 `strict: true` 后，子域省略 `allowDeps` 就不能依赖其他域。内核逐条检查跨域导入是否绕过公开入口 `entry`。删掉一处违规导入、再新增一处，总数没变，新增的那一处仍会触发 `domain-deep-import-growth`。

重复定义同一事实、验证造假等五类违规共用两次整改机会。违规一经核实，内核就会阻止 `promote`。同一任务中，针对同一提交的多次违规报告只计一次。修复须由另一家供应商的模型独立复审。两次整改后仍违规，系统保留工作树并移交主控智能体裁决。

12 月 25 日的 `v6.x` 基线记录了 **51.5% 的生产源码减幅**（`17,485 → 8,483` 行，`12` 模块、`24` 命令，退役 Mode 2 双控制面）。

内核沿用 `src/schema.mjs` 中的统一词法器，遇到未闭合的 `.lean` 块注释即拒绝放行。`self-loop init` 默认生成三态 `agnosticPolicy` 配置骨架（`configured`、`exempt: true`、`unconfigured`），未配置时在 `status`、`check`、`dispatch` 和 `pack` 中告警。

v7.1.1 的 `SKILL.md` 为 4,466 字节。GitHub Actions 在 Node 22.14.0 和 24.x 上均通过 **259 项快速测试**与 **4 项各跑 20,000 轮的耐久测试**。
