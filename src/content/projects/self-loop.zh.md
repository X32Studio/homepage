---
name: self-loop
tagline: Git 合并零冲突，数据却读不出来。找出互相撞车的两个补丁，让其余改动先走。
github: https://github.com/X32Studio/self-loop
status: v6.2.0 · MITNC-1.0
glyph: OSS
cover: /assets/self-loop.webp
locale: zh
featured: true
order: 1
visibility: public
tags:
  - v6.2.0
  - 单一确定性内核
  - MITNC-1.0
  - 4Q
---

**Self-Loop v6.2.0（奥卡姆剃刀单一内核 · MITNC-1.0）** 在隔离的洁净 Git 索引中还原每次提交并执行验证，通过故障矩阵将同源根因聚合并触发连带清扫，在晋升前自动隔离互相冲突的补丁集合。

采用 **MIT + NO CLAUDE License（MITNC-1.0）** 许可，**0 个 npm 运行时依赖**（需 Node.js >= 22.14.0），基于 Git 底层命令与 `node:sqlite` WAL 完成洁净验证、闭环结果遥测与存储。

`v6.2.0`（`2daf102`）将纯探针默认设为 `shareable: true`。利用纯探针的引用透明性，任务和决策可在证据键 `evidence_key` 相同时共用一次执行结果。`admit` 准入时签发的 `PASS` 回执也可供 `promote` 晋升时复用。

常规 `promote` 跳过 `soak`、`demoted` 和已被替代的探针。`--full-sweep` 会纳入前两类。候选提交通过后，符合条件的决策探针无需再到旧的 `verifiedHead` 上重跑。

对 `--subtract` 和 `--retire` 变更，`verifyCuts` 可复用在本次晋升的同一提交上签发的回执，省去重复的全树检查。没有待结算的 `provisional` 任务时，结算步骤直接返回。有任务时，沿用本轮验证会话的缓存。

`retire --probes` 支持按精确 ID 或带引号的前缀通配符（如 `'prefix*'`）匹配，从 SQLite 中物理删除退役探针、关联回执和水位记录。若活跃任务仍依赖该探针，内核会拒绝删除。

12 月 25 日的 `v6.x` 基线记录了 **51.5% 的生产源码减幅**（`17,485 → 8,483` 行，`12` 模块、`24` 命令，退役 Mode 2 双控制面）。内核沿用 `src/schema.mjs` 中的统一词法器，遇到未闭合的 `.lean` 块注释即拒绝放行。`self-loop init` 默认生成三态 `agnosticPolicy` 配置骨架（`configured`、`exempt: true`、`unconfigured`），未配置时在 `status`、`check`、`dispatch` 和 `pack` 中告警。Builder、Reviewer 上下文包和 `SKILL.md`（4,493 字节）沿用同一套对象无关规则。GitHub Actions 在 Node 22.14.0 和 24.x 上均通过 **250 项快速测试**与 **4 项各跑 20,000 轮的耐久测试**。
