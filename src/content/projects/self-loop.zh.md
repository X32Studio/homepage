---
name: self-loop
tagline: Git 合并零冲突，数据却读不出来。找出互相撞车的两个补丁，让其余改动先走。
github: https://github.com/X32Studio/self-loop
status: v6.3.0 · MITNC-1.0
glyph: OSS
cover: /assets/self-loop.webp
locale: zh
featured: true
order: 1
visibility: public
tags:
  - v6.3.0
  - 单一确定性内核
  - MITNC-1.0
  - 4Q
---

**Self-Loop v6.3.0（奥卡姆剃刀单一内核 · MITNC-1.0）** 在隔离的洁净 Git 索引中还原每次提交并执行验证，通过故障矩阵将同源根因聚合并触发连带清扫，在晋升前自动隔离互相冲突的补丁集合。

采用 **MIT + NO CLAUDE License（MITNC-1.0）** 许可，**0 个 npm 运行时依赖**（需 Node.js >= 22.14.0），基于 Git 底层命令与 `node:sqlite` WAL 完成洁净验证、闭环结果遥测与存储。

`v6.3.0`（`80c1e67`）按 `domains.json` 中最具体的子域匹配规则确定文件归属。子域可分别声明公开入口 `entry` 和允许依赖的域 `allowDeps`。跨域任务默认按归属拆分。

`pack` 和 `dispatch` 扫描已声明的域和适配器根目录，在 `@DOMAINS` 中列出分散在多个目录的同名文件。扫描忽略扩展名，并排除 Rust 的 `lib.rs` 等约定名称。

假设基线中已有两个目录各含一个 `runner.mjs`。维持现状可以通过同名检查，在第三个目录新增同名文件就会触发 `homonym-growth`。`check --strict`、`selfcheck` 和 `admit` 还会检查源码归属、`layerRules` 分层规则和依赖限制，并拦截绕过公开入口的导入增多或依赖环扩大的改动。

12 月 25 日的 `v6.x` 基线记录了 **51.5% 的生产源码减幅**（`17,485 → 8,483` 行，`12` 模块、`24` 命令，退役 Mode 2 双控制面）。内核沿用 `src/schema.mjs` 中的统一词法器，遇到未闭合的 `.lean` 块注释即拒绝放行。`self-loop init` 默认生成三态 `agnosticPolicy` 配置骨架（`configured`、`exempt: true`、`unconfigured`），未配置时在 `status`、`check`、`dispatch` 和 `pack` 中告警。Builder、Reviewer 上下文包和 `SKILL.md`（4,493 字节）沿用同一套对象无关规则。GitHub Actions 在 Node 22.14.0 和 24.x 上均通过 **252 项快速测试**与 **4 项各跑 20,000 轮的耐久测试**。
