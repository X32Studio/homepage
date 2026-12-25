---
name: self-loop
tagline: A clean Git merge can still break your app. Catch the pair that conflicts and ship the rest.
github: https://github.com/X32Studio/self-loop
status: Open source · v6.0.1 · MITNC-1.0
glyph: OSS
cover: /assets/self-loop.webp
locale: en
featured: true
order: 1
visibility: public
tags:
  - v6.0.1
  - Mode-1 Kernel
  - MITNC-1.0
  - 4Q
---

**Self-Loop v6.0.1 (Occam Razor Mode-1 Kernel · MITNC-1.0)** tests the exact Git tree behind each commit in clean isolated checkouts, clusters shared root causes through the Failure Matrix with collateral sweeps, and isolates colliding patch sets before promotion.

Released under the **MIT + NO CLAUDE License (MITNC-1.0)** with **0 npm runtime dependencies** (Node.js >= 22.14.0). Git plumbing and `node:sqlite` WAL handle verification, closed-loop outcome telemetry, and storage. Release `v6.0.1` (`512ecf8`) builds on the `v6.x` Occam diet — **−53.0% production source** (`17,485 → 8,224` lines across `12` modules), `24` CLI commands, Mode 2 retired, and one canonical lexer in `src/schema.mjs` (`SKILL.md`: 4,383 bytes) — excludes declarative schema specs and governance meta-configs from `zombie-declaration` false positives (keeping real data/config files fail-closed), adds a permanent fixture-hygiene guard, and passed **239 fast tests** and **4 × 20,000-round soak tests** across Node 22.14.0 and Node 24.x on GitHub Actions CI.
