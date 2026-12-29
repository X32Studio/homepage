---
name: self-loop
tagline: A clean Git merge can still break your app. Catch the pair that conflicts and ship the rest.
github: https://github.com/X32Studio/self-loop
status: Open source · v6.1.3 · MITNC-1.0
glyph: OSS
cover: /assets/self-loop.webp
locale: en
featured: true
order: 1
visibility: public
tags:
  - v6.1.3
  - Mode-1 Kernel
  - MITNC-1.0
  - 4Q
---

**Self-Loop v6.1.3 (Occam Razor Mode-1 Kernel · MITNC-1.0)** tests the exact Git tree behind each commit in clean isolated checkouts, clusters shared root causes through the Failure Matrix with collateral sweeps, and isolates colliding patch sets before promotion.

Released under the **MIT + NO CLAUDE License (MITNC-1.0)** with **0 npm runtime dependencies** (Node.js >= 22.14.0). Git plumbing and `node:sqlite` WAL handle verification, closed-loop outcome telemetry, and storage.

In `v6.1.3` (`37faffe`), `promote` can keep an ancestor commit when a later `PROVEN` commit in the same train overwrites its files. This fast-forward path requires the retired claim to have no unresolved `sham-verification` challenge. The claim stays `RETIRED` and its change ID stays out of `promotedIds`. At `verifiedHead`, `promoteClaims` deduplicates shared decision witness probes by ID and uses `--jobs` to bound parallelism.

The Dec 25 `v6.x` baseline recorded a **51.5% reduction in production source** (`17,485 → 8,483` lines across `12` modules), `24` CLI commands and the retirement of Mode 2. The kernel retains a single lexer in `src/schema.mjs` and rejects unclosed `.lean` block comments. `self-loop init` scaffolds the three-state `agnosticPolicy` gate (`configured`, `exempt: true`, or `unconfigured`). The last state triggers warnings in `status`, `check`, `dispatch`, and `pack`. Builder and Reviewer context packs and `SKILL.md` (4,493 bytes) carry the same rules. GitHub Actions passed **250 fast tests** and **4 × 20,000-round soak tests** on both Node 22.14.0 and Node 24.x.
