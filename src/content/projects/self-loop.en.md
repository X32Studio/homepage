---
name: self-loop
tagline: A clean Git merge can still break your app. Catch the pair that conflicts and ship the rest.
github: https://github.com/X32Studio/self-loop
status: Open source · v5.2.3 · MITNC-1.0
glyph: OSS
cover: /assets/self-loop.webp
locale: en
featured: true
order: 1
visibility: public
tags:
  - v5.2.3
  - Single Control Plane
  - MITNC-1.0
  - 4Q
---

**Self-Loop v5.2.3 (Single Control Plane · Scoped Consolidation · MITNC-1.0)** tests the exact Git tree behind each commit. On a 25-ticket replay, grouping reports by root cause cut agent calls from a baseline of 75 to **10 (−86.7%)**. The kernel isolated the two incompatible patches and verified 19 others. Four were already fixed.

Released under the **MIT + NO CLAUDE License (MITNC-1.0)** with **0 npm runtime dependencies** (Node.js >= 22.14.0). Git plumbing and `node:sqlite` WAL handle verification, closed-loop outcome telemetry, and storage. Release `v5.2.3` (`7260086`) removes the hardcoded 15s timeout clamp in `verifyConsolidationDominance` to honor each probe's configured `timeoutMs`, scopes standing probe evaluation via `scopesIntersect` (keeping empty-`reads` and `readsUnsound` probes fail-closed) through a shared `execProbe` helper, aligns test-only `--subtract` promotion checks with `netTestTokens` parity (`SKILL.md`: 4,370 bytes), and passed **465 fast tests** and **7 × 20,000-round soak tests** across Node 22.14.0 and Node 24.x on GitHub Actions CI.
