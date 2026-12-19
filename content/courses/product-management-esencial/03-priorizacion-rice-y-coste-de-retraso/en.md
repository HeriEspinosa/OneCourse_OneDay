---
title: Prioritization with RICE, Cost of Delay, and WSJF
slug: prioritization-rice-and-cost-of-delay
objective: Prioritize initiatives by calculating RICE and WSJF scores from Cost of Delay and spot false-precision biases.
minutes: 50
---

## RICE: balancing reach, impact, confidence, and effort

When dozens of candidate initiatives compete for limited engineering capacity, prioritizing by gut feel or whoever spoke loudest erodes focus. **RICE** (popularized by Intercom) compares competing bets toward a shared goal through four explicit factors:

`RICE = (Reach × Impact × Confidence) / Effort`

- **Reach:** real number of users or events affected in a fixed time window (for example, per quarter), grounded in product telemetry.
- **Impact:** expected effect per affected user on the target metric, using a bounded scale: `3` (massive), `2` (high), `1` (medium), `0.5` (low), and `0.25` (minimal).
- **Confidence:** strength of supporting evidence as a decimal (`1.0` high with solid data, `0.8` medium, `0.5` low). Anything below `0.5` belongs in discovery, not build.
- **Effort:** total product, design, and engineering work in a consistent unit (commonly person-months).

Worked example: Initiative A reaches 2,000 users/quarter with impact `2`, confidence `80%` (`0.8`), and effort `4` person-months → `(2000 × 2 × 0.8) / 4 = 800`. Initiative B reaches 600 users with impact `3`, confidence `50%` (`0.5`), and effort `1` → `900`. B ranks higher due to small effort, yet its `0.5` confidence flags a need to validate before coding.

## Cost of Delay (CoD) and WSJF

RICE does not directly model **time urgency**. Don Reinertsen formalized **Cost of Delay (CoD)** as the economic value lost per unit of time (such as USD/week) by waiting to deliver an initiative—whether from missed revenue, churn, or compliance penalties. To maximize cumulative economic value delivered over time, sequence independent work by **CD3** (*Cost of Delay Divided by Duration*):

`CD3 = Cost of Delay (USD/week) / Duration (weeks)`

When monetary estimates are hard to quantify, teams frequently use the relative form known as **WSJF** (*Weighted Shortest Job First*):

`WSJF = (Business Value + Time Criticality + Risk Reduction or Enablement) / Job Size`

| Framework | Best suited for | Captures urgency | Primary failure mode |
|---|---|---|---|
| **RICE** | Comparing product improvements backed by user telemetry | Not directly | Inflating `Impact` or `Confidence` without evidence |
| **CD3 / WSJF** | Sequencing queues with deadlines, revenue decay, or enablers | Yes (CoD and time criticality) | Underestimating duration or mixing inconsistent scales |

## When NOT to blindly trust a scoring formula

A prioritization score exists to **expose assumptions for structured debate**, never to run on autopilot. Four failure modes punish blind adherence to rankings:

- ✗ **False precision and gaming:** nudging `Impact` from `1` to `2` doubles the score with zero new evidence.
- ✗ **Endless quick-win bias:** dividing by tiny effort values (`0.25`) pushes trivial tweaks ahead of core strategic bets.
- ✗ **Platform enablers and security debt:** foundational architecture or security fixes score low on immediate user reach yet unlock everything else on the roadmap.
- ✓ **Senior practice:** filter by product strategy first, ring-fence capacity for platform health and discovery, and apply RICE or WSJF only across comparable bets.

:::callout[When two scores sit within 15%, stop tuning decimals]{type="warning"}
A narrow gap between two scores falls well inside estimation noise. Rather than arguing whether impact is `1.5` or `2`, run a lightweight experiment to raise confidence or shrink duration uncertainty.
:::
