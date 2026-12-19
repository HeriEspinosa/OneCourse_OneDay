---
title: Stickiness (DAU/MAU), churn, GRR, and NRR in SaaS
slug: stickiness-churn-and-nrr
objective: Calculate and interpret stickiness (DAU/MAU), logo vs. revenue churn, GRR, and NRR to assess SaaS product health.
minutes: 45
---

## Stickiness: what DAU/MAU actually measures

**Stickiness** measures how consistently monthly users return on a daily basis: `DAU / MAU × 100%`, where **DAU** is the monthly average of daily active users and **MAU** is unique active users in that same month. A 20% ratio means the average monthly user engages about 6 days per month; 50% corresponds to roughly 15 days.

For this ratio to remain meaningful, define **active user** around a core value action (sending a message, editing a file, running a query)—never passive logins or push-notification opens. Always interpret the ratio against the product's **natural usage frequency**: 50%+ is common for daily messaging apps, 20–30% is strong for B2B workflow SaaS, while an annual tax platform can legitimately show 4% DAU/MAU and should monitor **WAU/MAU** or annual renewal instead.

- ✗ **Benchmarking DAU/MAU across unrelated categories:** demanding chat-app stickiness from monthly payroll software triggers counterproductive nudges.
- ✗ **Inflating DAU with passive triggers:** counting email opens or background app refreshes destroys the habit signal.
- ✓ **Matching cadence to the core job:** pairing `DAU/MAU` (or `WAU/MAU`) with an active-days distribution (L7/L28 curve).

## Logo churn versus revenue churn

**Logo churn** (customer churn) measures the share of starting accounts that cancel during the period: `churned_logos / starting_logos × 100%` (new customers added mid-period stay out of both numerator and denominator). **Gross revenue churn** measures recurring revenue lost from cancellations plus downgrades (contraction) divided by starting MRR.

Tracking both side by side uncovers structural risk. High logo churn with low revenue churn signals friction among small self-serve accounts; low logo churn paired with high revenue churn warns that high-ACV accounts are leaving or shrinking, endangering core cash flow. Keep compounding in mind as well: 5% monthly churn does not mean 60% annual loss, yet it still wipes out nearly **46%** of your starting customer base in twelve months (`1 − (1 − 0.05)^12 = 45.96%`).

## GRR and NRR: durability versus revenue expansion

Both **GRR** (*Gross Revenue Retention*) and **NRR** (*Net Revenue Retention*) track strictly the **existing cohort paying at the start of the period**, always excluding new-logo MRR.

| Metric | Formula on the starting cohort | Cap | What it diagnoses | B2B SaaS benchmark |
|---|---|---|---|---|
| **GRR** | `(Start_MRR − Contraction − Churn) / Start_MRR × 100` | 100% | Pure durability of base revenue without expansion help | 85–95%+ |
| **NRR** | `(Start_MRR + Expansion − Contraction − Churn) / Start_MRR × 100` | Uncapped | Net compounding of the installed base (*net negative churn* above 100%) | 100–120%+ |

An NRR above 100% means seat expansion, usage growth, and upsells more than offset churn and downgrades—allowing the business to grow even with zero new sales. Even so, high NRR never justifies ignoring falling GRR: rapid expansion from a handful of large accounts can mask widespread retention decay until expansion inevitably slows.

:::callout[Never include new-logo revenue in GRR or NRR]{type="warning"}
Adding MRR from newly acquired customers into the numerator turns a cohort retention metric into blended top-line growth and completely hides whether existing accounts are churning away.
:::
