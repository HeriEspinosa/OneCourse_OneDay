---
title: Usability testing and finding evaluation
slug: usability-testing-and-evaluation
objective: Design usability tests with realistic tasks, behavioral metrics, severity ratings, and proper sample sizes.
minutes: 50
---

## Realistic tasks without interface clues

A usability test observes whether people can accomplish real goals on a prototype (for example, in Figma) or a live product. The most frequent mistake is copying exact UI labels into the prompt, turning the session into dictation instead of testing discoverability.

- ✗ **Task leaking UI labels:** "Go to Settings > Billing and click 'Change card' to save your new Visa."
- ✓ **Realistic, clue-free task:** "Your team's corporate card expires this week; make sure next month's subscription charges the new card ending in 4821."

Every scenario must be **realistic, actionable, and verifiable** with clear success criteria. Qualitative moderated tests rely on the **think-aloud protocol** to surface expectations before each click; however, narrating slows performance, so **summative** time-on-task benchmarks must run silently.

## Moderated versus unmoderated testing

| Criterion | Moderated (live) | Unmoderated (remote async) |
|---|---|---|
| **Best artifacts** | Early Figma prototypes or complex multi-step workflows | Live products or stable, self-contained prototypes |
| **Depth** | Live follow-up probes when users hesitate or get stuck | Limited strictly to pre-written tasks and questions |
| **Speed and scale** | Scheduling overhead; ideal for 5–8 sessions per round | Fast for 20–50+ participants and quantitative benchmarks |
| **Main risk** | Subtle moderator bias if you rescue users too quickly | Ambiguous prompts or broken prototype links waste the sample |

## Behavioral metrics and severity ratings

Aligned with **ISO 9241-11** (effectiveness, efficiency, and satisfaction), track three core behavioral metrics:

- **Task completion rate:** percentage of participants who finish unassisted (`completed / attempts × 100`), distinguishing direct success, indirect success, and failure.
- **Time on task:** report the **median** (or geometric mean) across completed attempts only, because a single outlier stall skews the arithmetic average.
- **Error rate:** wrong clicks, dead-end paths, or failed form submissions.

To prioritize fixes with engineering, score each issue using **Nielsen's severity scale (0–4)** across frequency, impact, and persistence: **0** not a usability problem, **1** cosmetic, **2** minor, **3** major (high priority, causes serious friction), and **4** catastrophic (blocks task completion; fix before shipping).

## The real nuance behind the 5-user rule

Jakob Nielsen and Thomas Landauer's binomial model (1993) estimates the probability of catching a usability problem with per-user occurrence probability `p` across `n` independent participants:

```text
P(detect at least once) = 1 - (1 - p)^n
```

At `p = 0.31` (their original benchmark average), 5 users surface roughly **84%** of high-frequency problems **within a single homogeneous user group** during **formative iterative testing** (test 5 → fix → test 5 again). It does not mean 5 users fit every study:

- **Quantitative benchmarks** with meaningful confidence intervals typically require **20 to 40+ participants**.
- Products with **distinct roles** (such as buyers and admins) require 3 to 5 users **per distinct segment**.
- Lower-frequency flaws (`p = 0.10`) only have a **41%** chance of appearing in a 5-user round.

:::callout[Three rounds of 5 beat one monolithic study of 15]{type="key"}
In formative testing, split your budget into short iterations: testing 5 users, fixing severity 3 and 4 issues, and re-testing both verifies the fixes and exposes secondary issues previously hidden behind earlier blockers.
:::
