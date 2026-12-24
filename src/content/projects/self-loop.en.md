---
name: self-loop
tagline: A clean Git merge can still break your app. Catch the pair that conflicts and ship the rest.
github: https://github.com/X32Studio/self-loop
status: Open source · v6.0.0 · MITNC-1.0
glyph: OSS
cover: /assets/self-loop.webp
locale: en
featured: true
order: 1
visibility: public
tags:
  - v6.0.0
  - Mode-1 Kernel
  - MITNC-1.0
  - 4Q
---

**Self-Loop v6.0.0 (Occam Razor Mode-1 Kernel · MITNC-1.0)** tests the exact Git tree behind each commit in clean isolated checkouts, clusters shared root causes through the Failure Matrix with collateral sweeps, and isolates colliding patch sets before promotion.

Released under the **MIT + NO CLAUDE License (MITNC-1.0)** with **0 npm runtime dependencies** (Node.js >= 22.14.0). Git plumbing and `node:sqlite` WAL handle verification, closed-loop outcome telemetry, and storage. Major release `v6.0.0` (`16b5240`) cuts **53.0% of production source** (`17,485 → 8,224` lines across `17 → 12` modules), **50.4% of test code** (`14,560 → 7,215` lines), and `36 → 24` CLI commands — retiring the Mode 2 autonomous runner to eliminate dual-control-plane divergence, unifying three separate lexers into one canonical multi-language lexer in `src/schema.mjs` (`SKILL.md`: 4,383 bytes), and passing **237 fast tests** and **4 × 20,000-round soak tests** across Node 22.14.0 and Node 24.x on GitHub Actions CI.
