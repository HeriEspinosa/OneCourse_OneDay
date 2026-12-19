---
title: The 5 DORA metrics, the SPACE framework and Goodhart's Law
slug: dora-metrics-and-space-framework
objective: Diagnose team delivery health using the 5 DORA metrics and the SPACE framework without triggering gaming under Goodhart's Law.
minutes: 50
---

## Why naive engineering metrics backfire

Measuring engineering by lines of code, story points, or commit counts warps behavior: it rewards bloated diffs, artificial task splitting, and neglecting long-term architecture. To diagnose a delivery system with empirical rigor, modern engineering leaders pair the **5 DORA metrics** (delivery system health) with the **SPACE framework** (multidimensional developer productivity and sustainability).

## The 5 current DORA metrics

DORA research (Google Cloud) established that speed and stability reinforce each other: elite teams improve both by shrinking batch sizes and automating testing and deployment. Beyond the classic four metrics, the fifth metric—**Deployment Rework Rate**—exposes the hidden capacity lost to unplanned firefighting in production.

| DORA metric | Axis | What it measures | What degradation signals |
|---|---|---|---|
| **Deployment Frequency** | Throughput | How often a team successfully ships changes to production | Oversized batches, release fear, or manual approval gates |
| **Lead Time for Changes** | Throughput | Elapsed time from commit to running in production | Review bottlenecks, slow CI pipelines, or cross-team coupling |
| **Failed Deployment Recovery Time** | Stability | Time to restore service after a **failed deployment** (distinct from unrelated outages) | Manual rollbacks, missing feature flags, or poor observability |
| **Change Fail Rate** | Stability | Percentage of deployments causing production failure or degradation | Flaky tests, tight module coupling, or missing canary rollouts |
| **Deployment Rework Rate** | Stability | Share of **unplanned** deployments shipped to fix bugs or incidents | Active technical debt quietly consuming planned roadmap capacity |

**Change Fail Rate** and **Deployment Rework Rate** complement each other: when a single bad release triggers four emergency hotfix deployments to stabilize production, Change Fail Rate flags the faulty release while Deployment Rework Rate reveals how much total deployment capacity vanished into reactive rework.

## The SPACE framework: five dimensions of productivity

Even healthy DORA numbers can mask heroics and silent burnout. The **SPACE framework** (Forsgren et al.) closes that blind spot by combining metrics across **at least three dimensions**, blending automated system telemetry with lightweight team perception surveys:

- **Satisfaction and well-being:** developer satisfaction with tools, cognitive load, and early burnout indicators.
- **Performance:** customer and business outcomes (reliability, adoption, retention), never raw code output.
- **Activity:** counts of observable actions (PRs, deploys, reviews); meaningful only alongside other dimensions.
- **Communication and collaboration:** code review turnaround, onboarding clarity, and cross-squad flow.
- **Efficiency and flow:** uninterrupted focus time, CI reliability, and low handoff friction.

## Goodhart's Law and responsible measurement

**Goodhart's Law** states that *"when a measure becomes a target, it ceases to be a good measure."* Turning DORA or activity metrics into **individual leaderboards** or bonus criteria breaks collaboration: engineers split trivial changes into dozens of PRs, avoid messy refactoring or mentoring, and under-report incidents to keep Change Fail Rate artificially low.

- `✗` Publishing a weekly engineer leaderboard by merged PRs and tying quarterly bonuses to individual Lead Time.
- `✓` Reviewing the 5 DORA metrics alongside a quarterly SPACE pulse (focus time, CI friction, well-being) at squad level to fund systemic improvements.

:::callout[Diagnose systems, never rank individuals]{type="warning"}
DORA and SPACE measure the health of a **sociotechnical system** at the team or value-stream level. The moment an Engineering Manager turns them into an individual scorecard, both team trust and data integrity collapse.
:::
