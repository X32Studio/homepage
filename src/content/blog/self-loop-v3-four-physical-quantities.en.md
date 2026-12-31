---
title: "Two green builds, one broken read. Why Self-Loop v3.5.0 measures 4Q"
description: "Historical v3.5.0 field note (2026-12-16): two patches passed alone and broke reads. How the kernel isolates colliding changes (current release v7.1.1)."
pubDate: 2026-12-16
locale: en
postSlug: self-loop-v3-four-physical-quantities
tags: [self-loop, Warp Kernel, 4Q]
---

> **Release update (2026-12-31)** · This post preserves the 2026-12-16 `v3.5.0` experiment record. The historical 25-ticket replay script and `probe_rent` ledger belonged to `v3.5–v5.2.3` and were retired in `v6.x`. The Dec 25 baseline recorded a **51.5% reduction in production source** (`17,485 → 8,483` lines, 12 modules, 24 commands, Mode 2 retired). [`v7.1.1`](https://github.com/X32Studio/self-loop/releases/tag/v7.1.1) (`334e5d4`, `MITNC-1.0`) fixes how `self-loop check --diagnose` computes production metrics in its 12-axis report. It now excludes Rust items marked `#[cfg(test)]` or `#[test]` from those metrics. `zeroMock` still checks test code for mocks. Its `SKILL.md` is 4,466 bytes. CI passed 259 fast tests and 4 soak tests of 20,000 rounds each. In a `v7.1.1` checkout, run `npm test && ./bin/self-loop check --repo . --strict --docs --context --diagnose`.

Two AI agents passed their tests. Git merged their patches without a conflict. Then the application couldn’t read its own data.

We spent 20 minutes bisecting backward through a lockfile upgrade. The dependencies kept changing under the test. By the time we stopped, **0 of 174 commits** had advanced to the verified branch.

You can reproduce the shape of that failure in our [25-ticket replay](https://github.com/X32Studio/self-loop/blob/v5.2.3/test/e2e-replay-benchmark.test.mjs). One agent changes a cache writer to emit MessagePack. Another narrows the reader to JSON. The writer and reader live in different files. Each passes against its old counterpart. The smallest test that matters is a round trip. Can the reader open what the writer just saved?

## We priced the prompts first

We thought we could speed up delivery by shortening role prompts. Timing the whole run put a ceiling on that idea. The Reviewer and Judge together accounted for just 19.7% of elapsed time. Even deleting both roles entirely gave us only **1.24×** speedup. Most of the wait was still there.

So we put three models — Carbon, GPT and Claude — in an arena. To challenge an idea, bring a program that breaks it. To defend it, run that program.

One proposal used file access times (`atime`) to decide which tests to skip. The bet was that a file the test never appeared to read could change safely. That shortcut failed **7 of 8 scenarios**. Its own author withdrew it. Tracing reads with `strace` cost **2.5–4.0×** the runtime. We dropped that too.

That rule survived the experiment. In Self-Loop, a reviewer can leave a style note, but blocking a change takes a probe — an executable check that fails on the candidate and fails again on replay.

## What the Warp Kernel measures

When generating another patch costs almost nothing, four questions decide how much work gets through. Run `self-loop metrics` to see the **Four First-Principles Quantities (4Q)** for a repository.

### 1. Verification Throughput

**How many checks can we trust per second?** The kernel rebuilds the committed tree through a temporary Git index. A stale local build can’t turn the result green. Each receipt records what the check actually ran against, so unchanged inputs can reuse evidence.

When a batch fails, the merge train isolates the failing checks, the *red set*. It bisects only within the current lockfile epoch, where the dependency versions match. Without a known good baseline there, it pauses. Otherwise it sets the conflicting changes aside and reruns all applicable checks on the survivors together. That last step protects the round trip.

### 2. Intent Channel Bitrate

**How much of your decision reaches the code?** Suppose old cache entries still exist. Should we read both formats, or invalidate the cache? That’s a one-bit A/B choice for the owner. The answer can become a test or a boundary on what may change.

The metric counts the share of decisions backed by those checks or boundaries. The `@SEAMS` context compiler maps symbols to callers, including hooks easy to miss in a long prompt. Run `self-loop where <symbol>` to see its definition, consumers and obligations.

### 3. Contract Graph Width

**How many changes can proceed safely at once?** Freeze the public interface and the writer and reader can be built in parallel. The graph shows the widest parallel step and the serial path holding it back.

If one patch changes an export another pending patch relies on, the kernel checks the affected behavior again before admitting the change. That catches a broken agreement even when Git sees two unrelated edits.

### 4. Full-Lifecycle Cleanliness

**What will a check cost on round 20,000?** The `probe_rent` ledger tracks runtime, failures caught and unique faults detected. A check with no live decision behind it, no catches and no unique detections can move off the routine path after five green promotions. A later failure brings it back.

Merging tests requires `Kill_after ⊇ Kill_before`. If the old suite caught faults A and B, catching A and C still loses B. Equal counts would hide that loss. The kernel also rotates logs and truncates the SQLite WAL to keep retained history bounded. Setup cache cost stays O(1) as rounds accumulate.

## Replay 25 tickets in about three seconds

With Git and Node.js 22.5 or newer, run the following in a fresh directory. The three seconds cover the replay. Cloning and the full test suite take additional time.

```sh
git clone -b v5.2.3 https://github.com/X32Studio/self-loop.git && cd self-loop && node --no-warnings --test test/e2e-replay-benchmark.test.mjs && npm test
```

Four reports already passed on the starting commit and took zero agent calls. Fifteen more described just three underlying bugs. Those 15 and four independent fixes passed verification. The last two were the incompatible writer and reader.

That’s **19 verified, 4 already fixed and 2 isolated**. The replay counts 10 simulated agent calls against a baseline of roughly 75 or more. Measured against 75, that’s an **86.7% reduction**. The replay measures dispatch decisions, so you can reproduce it without a model key.

Self-Loop v3.5.0 uses 10,743 lines of code and zero npm dependencies. The fast suite runs 231 tests. Run `npm run test:soak` separately for six checks of 20,000 rounds each. When you read the benchmark output, look for the two isolated changes. Those are the ones that passed alone.
