---
name: self-loop
tagline: A clean Git merge can still break your app. Catch the pair that conflicts and ship the rest.
github: https://github.com/X32Studio/self-loop
status: v6.3.0 · MITNC-1.0
glyph: OSS
cover: /assets/self-loop.webp
locale: en
featured: true
order: 1
visibility: public
tags:
  - v6.3.0
  - Mode-1 Kernel
  - MITNC-1.0
  - 4Q
---

**Self-Loop v6.3.0 (Occam Razor Mode-1 Kernel · MITNC-1.0)** tests the exact Git tree behind each commit in clean isolated checkouts, clusters shared root causes through the Failure Matrix with collateral sweeps, and isolates colliding patch sets before promotion.

Released under the **MIT + NO CLAUDE License (MITNC-1.0)** with **0 npm runtime dependencies** (Node.js >= 22.14.0). Git plumbing and `node:sqlite` WAL handle verification, closed-loop outcome telemetry, and storage.

In `v6.3.0` (`80c1e67`), the most specific matching subdomain in `domains.json` owns each covered file. Each subdomain can declare its public `entry` and permitted dependencies in `allowDeps`. Self-Loop asks you to split cross-domain work by default.

`pack` and `dispatch` list repeated filename stems in `@DOMAINS` across declared domain and adapter roots. The scan excludes conventional names such as Rust’s `lib.rs`.

If two directories already contain `runner.mjs`, the pair passes the name check. Adding that filename to a third directory triggers `homonym-growth`. The three gates, `check --strict`, `selfcheck` and `admit`, also enforce domain ownership, `layerRules` and dependency restrictions, and flag increases in deep imports or the size of dependency cycles.

The Dec 25 `v6.x` baseline recorded a **51.5% reduction in production source** (`17,485 → 8,483` lines across `12` modules), `24` CLI commands and the retirement of Mode 2. The kernel retains a single lexer in `src/schema.mjs` and rejects unclosed `.lean` block comments. `self-loop init` scaffolds the three-state `agnosticPolicy` gate (`configured`, `exempt: true`, or `unconfigured`). The last state triggers warnings in `status`, `check`, `dispatch`, and `pack`. Builder and Reviewer context packs and `SKILL.md` (4,493 bytes) carry the same rules. GitHub Actions passed **252 fast tests** and **4 × 20,000-round soak tests** on both Node 22.14.0 and Node 24.x.
