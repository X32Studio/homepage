---
name: self-loop
tagline: A clean Git merge can still break your app. Catch the pair that conflicts and ship the rest.
github: https://github.com/X32Studio/self-loop
status: v7.1.1 · MITNC-1.0
glyph: OSS
cover: /assets/self-loop.webp
locale: en
featured: true
order: 1
visibility: public
tags:
  - v7.1.1
  - Mode-1 Kernel
  - MITNC-1.0
  - 4Q
---

**Self-Loop v7.1.1 (Occam Razor Mode-1 Kernel · MITNC-1.0)** tests the exact Git tree behind each commit in clean isolated checkouts, clusters shared root causes through the Failure Matrix with collateral sweeps, and isolates colliding patch sets before promotion.

Released under the **MIT + NO CLAUDE License (MITNC-1.0)** with **0 npm runtime dependencies** (Node.js >= 22.14.0). Git plumbing and `node:sqlite` WAL handle verification, closed-loop outcome telemetry, and storage.

In `v7.1.1` (`334e5d4`), `self-loop check --diagnose` reports on 12 aspects of architecture and verification, including module coupling and dependency cycles. The report can recommend splitting a large file even when all 12 checks pass.

Before computing production metrics, Self-Loop now skips Rust items marked `#[cfg(test)]`, `#[test]` or a namespaced test attribute such as `#[tokio::test]`. A call to `.unwrap()` in a test no longer increases `prodUnwraps`. With `zeroMock` enabled, Self-Loop still checks test code for mocks.

With `strict: true` in `domains.json`, the `@DIAGNOSIS` section of a builder’s task shows the configured `maxFileLines` limit for the relevant domain. In the CLI regression test, `selfcheck` and `admit` both reject a file that crosses that limit. Both pass after the code is split into two files in the same domain.

Self-Loop traces dependencies through Cargo manifests and imports in Rust, JavaScript, TypeScript, Python and Lean 4. With `strict: true` in `domains.json`, a subdomain that omits `allowDeps` cannot depend on another domain. Self-Loop checks each new cross-domain import against the public `entry`. Deleting one deep import and adding another keeps the count flat. The new one still triggers `domain-deep-import-growth`.

Five categories of violations, including conflicting sources of truth and sham verification, now share a two-strike rule. A confirmed violation blocks `promote`. Repeated findings on the same commit count once per claim. A fix requires independent review by a model from another vendor. If both repair attempts fail, Self-Loop preserves the worktree and escalates the case to the host agent.

The Dec 25 `v6.x` baseline recorded a **51.5% reduction in production source** (`17,485 → 8,483` lines across `12` modules), `24` CLI commands and the retirement of Mode 2.

The kernel retains a single lexer in `src/schema.mjs` and rejects unclosed `.lean` block comments. `self-loop init` scaffolds the three-state `agnosticPolicy` gate (`configured`, `exempt: true`, or `unconfigured`). The last state triggers warnings in `status`, `check`, `dispatch`, and `pack`.

In v7.1.1, `SKILL.md` is 4,466 bytes. GitHub Actions passed **259 fast tests** and **4 × 20,000-round soak tests** on both Node 22.14.0 and Node 24.x.
