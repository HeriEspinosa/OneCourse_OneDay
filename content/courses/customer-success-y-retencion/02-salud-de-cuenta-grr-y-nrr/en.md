---
title: Account health models, churn signals, GRR, and NRR
slug: account-health-grr-and-nrr
objective: Design an account health score using leading churn signals and calculate Logo Churn, GRR, and NRR on installed cohorts.
minutes: 50
---

## Leading indicators versus lagging indicators

A non-renewal notice thirty days before contract end or a low NPS survey in month eleven are **lagging indicators**: they report damage that occurred months earlier, after budgets were already reallocated. Effective Customer Success runs on **leading indicators** that surface renewal risk 60 to 120 days ahead of decision time:

- **Adoption and depth drop:** sustained decline in active seats relative to purchased licenses (for instance, utilization sliding below 60%), shrinking usage of value-generating workflows, or stagnation in entry-level features.
- **Sponsorship loss:** internal champion departure or role change, executive sponsor skipping business reviews, mergers, or sudden budget freezes.
- **Support and product friction:** unresolved critical tickets (P1/P2), SLA breaches, repeated escalations, or stalled core integrations.
- **Relationship disengagement:** repeatedly cancelled check-ins or inability to tie platform output to current executive priorities.

## Building an account health score without "watermelon" accounts

A **Customer Health Score** (0–100 or Red/Amber/Green) blends weighted dimensions tied to historical renewal outcomes—such as adoption (35%), realized value (25%), executive sponsorship (20%), and support friction (20%)—paired with hard **override rules**. Without overrides, portfolios hide **watermelon accounts**: green on the outside (strong daily logins from junior analysts) and red on the inside (the sponsoring VP just resigned and two P1 incidents remain unresolved).

- ✗ **Relying solely on CSM gut feel or end-user NPS:** rep optimism and high scores from non-buyers conceal executive churn risk.
- ✗ **Averaging signals without overrides:** allowing a 95 usage score to mask a 0 sponsorship score hides cancellation until renewal week.
- ✓ **Back-testing weights every six months and binding scores to playbooks:** calibrate inputs against actual churn history and trigger dated, owner-assigned playbooks whenever an account flips amber or red.

## Logo Churn, GRR, and NRR: strict cohort finance

Every recurring retention metric tracks **exclusively the cohort of customers active at the start of the period**. New-logo ARR and new accounts acquired during the period are always excluded.

| Metric | Formula on starting cohort | Cap | What it diagnoses | B2B SaaS benchmark |
|---|---|---|---|---|
| **Logo Churn** | `Churned accounts / Starting accounts × 100` | 100% | Breadth of customer loss regardless of contract size | <5–10% annual (enterprise <5%) |
| **Gross Revenue Churn** | `(Contraction + Churn) / Starting ARR × 100` | 100% | Pure recurring revenue leakage before expansion (`100% − GRR`) | <5–15% annual |
| **GRR** | `(Starting ARR − Contraction − Churn) / Starting ARR × 100` | **100%** | Core revenue durability without upsell help | 85–95%+ |
| **NRR** | `(Starting ARR + Expansion − Contraction − Churn) / Starting ARR × 100` | Uncapped | Net installed-base growth (*net negative churn* when >100%) | 105–120%+ |

Reading **NRR without GRR** is a classic executive trap: a 115% NRR can disguise a GRR sliding to 80% when a few large accounts expand seats while smaller accounts churn. The moment expansion budgets tighten, the underlying retention crack hits revenue all at once.

:::callout[Never mix new-logo ARR into GRR or NRR]{type="warning"}
Adding new-business ARR to the numerator turns a cohort retention metric into headline growth and conceals whether your existing customer base is quietly shrinking.
:::
