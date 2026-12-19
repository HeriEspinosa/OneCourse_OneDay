---
title: SLIs, SLOs and error budgets
slug: sli-slo-and-error-budgets
objective: Calculate SLIs, 30-day error budgets and burn rates to enforce SRE release policies.
minutes: 50
---

## Why 100% is the wrong target

Targeting 100% availability is almost always counterproductive. Every extra "nine" multiplies architectural complexity, cloud spend and release friction—and the user's own network and device fail far more often than 99.999%. In **Site Reliability Engineering (SRE)**, reliability is managed as a **shared budget** negotiated between product and engineering rather than an absolute ideal.

## SLI, SLO and SLA: three distinct layers

Blurring these three definitions produces noisy alerts or unsustainable customer promises:

| Concept | What it defines | Concrete example | Audience |
|---|---|---|---|
| **SLI** (*Indicator*) | Quantitative measure of user experience | `non-5xx valid requests ÷ valid requests × 100` | Engineering teams |
| **SLO** (*Objective*) | Internal target over a rolling window | "≥ 99.9% valid requests without 5xx over 30 days" | Engineering & product |
| **SLA** (*Agreement*) | Legal contract with financial remedies | "≥ 99.5% monthly or 10% invoice credit" | Customers & legal |

Your **SLO must always be stricter than your SLA** so you detect degradation and recover well before breaching external contracts. A well-scoped SLI excludes invalid traffic (such as expected client 401/404 responses) when measuring server availability, and pairs availability with latency SLIs (`requests < 250 ms ÷ valid requests`) to catch severe slowdowns even when HTTP status codes stay 200.

## Error budgets and burn rate

The **error budget** is the acceptable margin of failure across the SLO window: `Error Budget = 1 − SLO`. Over a **30-day window** (43,200 minutes or 720 hours), that budget translates directly into equivalent outage minutes:

| 30-day SLO | Error budget (%) | Allowed downtime in 30 days |
|---|---|---|
| 99.0% | 1.0% | 432 min (7 h 12 min) |
| 99.5% | 0.5% | 216 min (3 h 36 min) |
| 99.9% | 0.1% | 43.2 min |
| 99.95% | 0.05% | 21.6 min |
| 99.99% | 0.01% | 4.32 min |

**Burn rate** measures how fast you are spending that budget relative to the sustainable baseline:

```text
burn_rate = observed_error_rate / (1 - SLO)
hours_to_exhaust_budget = 720 / burn_rate   (30-day window)
```

A burn rate of **1** consumes 100% of the budget exactly at day 30. A burn rate of **14.4** spends **2% of the monthly budget in a single hour** (exhausting it completely in 50 hours). With a 99.9% SLO (0.1% budget), a 1% server error rate means burning at **10×**.

## Error budget policies and DORA metrics

An error budget without pre-agreed consequences is decorative. A written **Error Budget Policy** agreed by product and SRE defines objective actions once the budget reaches zero (or a single outage burns over 20%): feature releases pause—except P0 and security fixes—and sprint capacity shifts to resilience, automated testing and progressive delivery.

This ties directly into the **five DORA metrics** (*Deployment Frequency*, *Lead Time for Changes*, *Failed Deployment Recovery Time*, *Change Fail Rate* and *Deployment Rework Rate*): burning your budget through faulty releases or unplanned rework signals weak release safeguards, not a reason to ship less often by hand.

## Common antipatterns

- ✗ Using "CPU < 70%" as a primary SLI → ✓ Measure user-facing outcomes (checkout success, p95 latency).
- ✗ Setting the internal SLO equal to the contractual SLA → ✓ Leave safety headroom (e.g., 99.95% SLO for a 99.9% SLA).
- ✗ Debating budget rules during an active outage → ✓ Agree on the Error Budget Policy before going live.

:::callout[Prefer event-based SLIs]{type="key"}
Compute SLIs as a ratio of events (`good / valid`) rather than raw uptime minutes: five minutes of downtime at peak traffic hurts a hundred times more users than five minutes at 4:00 AM.
:::
