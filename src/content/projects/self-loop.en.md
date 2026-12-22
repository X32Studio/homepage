---
name: self-loop
tagline: A clean Git merge can still break your app. Catch the pair that conflicts and ship the rest.
github: https://github.com/X32Studio/self-loop
status: Open source · v4.0.2 · MITNC-1.0
glyph: OSS
cover: /assets/self-loop.webp
locale: en
featured: true
order: 1
visibility: public
tags:
  - v4.0.2
  - Four-Pillars Kernel
  - MITNC-1.0
  - 4Q
---

**Self-Loop v4.0.2 (Four-Pillars Kernel · 4Q · MITNC-1.0)** tests the exact Git tree behind each commit. On a 25-ticket replay, grouping reports by root cause cut agent calls from a baseline of 75 to **10 (−86.7%)**. The kernel isolated the two incompatible patches and verified 19 others. Four were already fixed.

Released under the **MIT + NO CLAUDE License (MITNC-1.0)** with **0 npm runtime dependencies** (Node.js >= 22.14.0). Git plumbing and `node:sqlite` WAL handle verification, closed-loop outcome telemetry, and storage. Release `v4.0.2` (`ca5681f`) passed **453 fast tests** and **7 × 20,000-round soak tests** on GitHub Actions CI, plus a post-push `self-loop push --wait-ci` reaction gate.
