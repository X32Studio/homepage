---
name: self-loop
tagline: A clean Git merge can still break your app. Catch the pair that conflicts and ship the rest.
github: https://github.com/X32Studio/self-loop
status: v6.2.0 · MITNC-1.0
glyph: OSS
cover: /assets/self-loop.webp
locale: en
featured: true
order: 1
visibility: public
tags:
  - v6.2.0
  - Mode-1 Kernel
  - MITNC-1.0
  - 4Q
---

**Self-Loop v6.2.0 (Occam Razor Mode-1 Kernel · MITNC-1.0)** tests the exact Git tree behind each commit in clean isolated checkouts, clusters shared root causes through the Failure Matrix with collateral sweeps, and isolates colliding patch sets before promotion.

Released under the **MIT + NO CLAUDE License (MITNC-1.0)** with **0 npm runtime dependencies** (Node.js >= 22.14.0). Git plumbing and `node:sqlite` WAL handle verification, closed-loop outcome telemetry, and storage.

In `v6.2.0` (`2daf102`), pure probes default to `shareable: true`. The kernel uses referential transparency to share one run across claims and decisions with the same `evidence_key`. A matching `PASS` receipt from `admit` can also satisfy `promote`.

Routine `promote` skips `soak`, `demoted` and superseded probes. `--full-sweep` includes the first two. When the candidate passes, eligible decision probes need no rerun on the previous `verifiedHead`.

For `--subtract` and `--retire`, `verifyCuts` can reuse a receipt issued on the exact commit being promoted, avoiding a redundant full-tree check. Settlement returns immediately if there are no `provisional` claims. Otherwise it reuses the current session’s verification cache.

`retire --probes` accepts exact IDs or a quoted wildcard such as `'prefix*'`. It deletes retired probes, receipts and watermarks from SQLite. An active claim blocks deletion of any probe it still needs.

The Dec 25 `v6.x` baseline recorded a **51.5% reduction in production source** (`17,485 → 8,483` lines across `12` modules), `24` CLI commands and the retirement of Mode 2. The kernel retains a single lexer in `src/schema.mjs` and rejects unclosed `.lean` block comments. `self-loop init` scaffolds the three-state `agnosticPolicy` gate (`configured`, `exempt: true`, or `unconfigured`). The last state triggers warnings in `status`, `check`, `dispatch`, and `pack`. Builder and Reviewer context packs and `SKILL.md` (4,493 bytes) carry the same rules. GitHub Actions passed **250 fast tests** and **4 × 20,000-round soak tests** on both Node 22.14.0 and Node 24.x.
