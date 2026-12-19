---
title: Cohorts and retention curves in SQL
slug: cohorts-and-retention-curves
objective: Build monthly cohort retention matrices in PostgreSQL and diagnose whether a retention curve flattens.
minutes: 50
---

## Why blended averages hide retention decay

A dashboard tracking only monthly active users (MAU) or a single blended retention average mixes mature accounts with brand-new signups. Tripling ad spend in October lifts headline MAU for two months even if every incoming wave churns faster than the one before. That **leaky bucket** masked by acquisition only becomes visible when you group users into **cohorts**.

A **cohort** groups users who shared an entry milestone (signup or activation) in the same calendar bucket and tracks them across **relative elapsed periods**: **D1, D7, and D30** for daily consumer or mobile apps; **W1, W4, and W12** for weekly work tools; and **M0, M1, M3, and M6** for monthly B2B SaaS workflows.

## Reading a cohort matrix and curve flattening

| Cohort | Size | M0 | M1 | M2 | M3 |
|---|---|---|---|---|---|
| **2026-01** | 400 | 100.0% | 46.0% | 34.0% | 32.0% |
| **2026-02** | 480 | 100.0% | 49.0% | 38.0% | 37.0% |
| **2026-03** | 520 | 100.0% | 54.0% | 43.0% | — |

Read every cohort matrix along **three axes**:

- **Horizontal (across a row):** tracks one cohort aging over time and shows whether its retention curve stabilizes.
- **Vertical (down a column):** compares the same relative period (`M1` or `D30`) across older and newer cohorts to verify whether product changes truly improved retention.
- **Diagonal:** aligns the same calendar month across cohorts, exposing seasonality, outages, or pricing shocks.

Plotting a row over time surfaces three diagnostic shapes: a **flattening curve** leveling off parallel to the horizontal axis (for example, holding steady around 32–37%) signals durable product-market fit for a retained core; a **curve decaying toward zero** reveals no lasting habit; a **smile curve** that dips and later rebounds reflects seasonality or strong resurrection loops.

- ✗ **Right-censoring bias:** averaging `M3` retention across cohorts that signed up five weeks ago artificially depresses long-term retention.
- ✗ **Counting raw events instead of distinct users:** one power user logging thirty sessions in `M1` does not offset twenty users who never came back.
- ✓ **Fixed cohort-size denominator:** dividing distinct active users in each offset by every user registered in that cohort, including users with zero subsequent activity.

## Monthly cohort retention in PostgreSQL

To compute the matrix in PostgreSQL, calculate each cohort's fixed size first (`TO_CHAR(DATE_TRUNC('month', signup_date), 'YYYY-MM')`), join valid activity rows (`a.activity_date >= u.signup_date`), and compute calendar-month offsets with exact year-and-month arithmetic so year boundaries stay accurate:

```sql
((EXTRACT(YEAR FROM a.activity_date) - EXTRACT(YEAR FROM u.signup_date)) * 12
 + (EXTRACT(MONTH FROM a.activity_date) - EXTRACT(MONTH FROM u.signup_date)))::int AS month_offset
```

Group by `(cohort_month, month_offset)` using `COUNT(DISTINCT a.user_id)`, then divide by `cohort_size` multiplied by `100.0`.

:::callout[Flatten the curve first, then lift its height]{type="tip"}
If your retention curve keeps decaying toward zero between `M3` and `M6`, pouring budget into acquisition or onboarding polish only postpones churn. Fix recurring core value until the tail flattens; once it holds steady, activation gains lift the entire curve.
:::
