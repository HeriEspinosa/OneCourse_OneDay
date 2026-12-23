---
title: Cohorts and retention curves in SQL
slug: cohorts-and-retention-curves
objective: Build monthly cohort retention matrices in PostgreSQL and diagnose whether a retention curve flattens.
minutes: 50
---

## The real-world situation

Irene leads product at Cuadra, an accounting SaaS for small businesses. In November, the dashboard shows record monthly active users (MAU): +18% in three months. The board celebrates. Irene suspects something: campaign spend tripled in September, and the support team says many new customers leave after their first month-end close. A single MAU figure mixes three-year-old accounts with signups from two weeks ago. If each new cohort leaves faster than the one before, the growth is a leaky bucket that acquisition is covering up.

## The concept

**Cohort.** A group of users who shared an entry event (signup or activation) in the same calendar period and are tracked across **relative periods** from their entry. The cadence depends on the product's natural usage: D1, D7 and D30 for daily consumer apps; W1, W4 and W12 for weekly work tools; M0, M1, M3 and M6 for monthly B2B SaaS.

**Retention matrix.** Each row is a cohort and each column a relative period. The value is the share of the cohort still active in that period:

| Cohort | Size | M0 | M1 | M2 | M3 |
|---|---|---|---|---|---|
| 2026-06 | 400 | 100% | 46% | 34% | 32% |
| 2026-07 | 480 | 100% | 49% | 38% | 37% |
| 2026-08 | 520 | 100% | 54% | 43% | — |

It is read in **three directions**:

- **Horizontal (row):** the life of one cohort. It shows whether the curve stabilizes.
- **Vertical (column):** the same relative period across cohorts. It shows whether product changes improved retention.
- **Diagonal:** the same calendar month across cohorts. It exposes global incidents, outages or seasonality.

**Curve shapes.** A curve that **flattens** (for example, steady around 32–37%) means a segment found lasting value: there is product-market fit in that segment. A curve that **decays to zero** means no habit forms. A **smile** curve, which drops and then rises again, reveals seasonal cycles or effective reactivation.

**Fixed denominator.** Each period's retention is always divided by the cohort's **initial size**, including users who never came back.

**Computing it in PostgreSQL.** Get the cohort with `DATE_TRUNC('month', signup_date)`, join activity after signup and compute the month offset with year and month arithmetic, which works across year boundaries:

```sql
((EXTRACT(YEAR FROM a.activity_date) - EXTRACT(YEAR FROM u.signup_date)) * 12
 + (EXTRACT(MONTH FROM a.activity_date) - EXTRACT(MONTH FROM u.signup_date)))::int AS month_offset
```

Then group by `(cohort, month_offset)`, count `COUNT(DISTINCT a.user_id)` and divide by the cohort size multiplied by `100.0`.

## Worked example

Irene builds the monthly matrix for the last nine months, defining "active" as "posted at least one accounting entry in the month." What Irene finds:

1. **Vertical reading.** M1 for the September and October cohorts (the campaign ones) is 31% and 29%, versus 49% for earlier cohorts. MAU growth came from volume, not quality.
2. **Horizontal reading.** Pre-campaign cohorts flatten around 37% from M3. There is a loyal core.
3. **Diagonal reading.** Every cohort drops 4 points in August: that is small-business seasonality, not a product problem.
4. **Segmentation.** Irene splits the campaign cohorts by channel: those arriving through social media ads retain 18% at M2; those referred by accounting firms, 52%.

Irene's recommendation to the board: move half the social media budget to the accounting-firm referral program and improve the first month-end close, which is where new customers are lost. Irene also changes the dashboard: the top line becomes M3 retention by cohort, with MAU as secondary information.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Looking only at MAU or a blended retention figure | Acquisition hides that each cohort leaves sooner | Compare cohorts at the same relative period |
| Averaging M3 with cohorts that have not reached M3 | Right-censoring bias inflates apparent churn | Exclude cells for periods that are not closed |
| Counting events instead of users | One very active user offsets twenty who left | `COUNT(DISTINCT user_id)` per period |
| Changing the denominator every month | Retention looks better than it is | Always divide by the initial size |
| Defining "active" as logging in | Measures visits, not value | Use the product's core action |
| Picking a cadence that does not match usage | A monthly app looks like a failure at D7 | Match periods to the natural frequency |

## Professional judgment

A careful professional distrusts totals and asks for cohorts. Before building the matrix, they decide what being active means and choose a cadence that matches the product's natural usage. They read the table in all three directions and separate product effects from seasonality and from shifts in the channel mix. They know the first goal is to flatten the curve: if it keeps decaying to zero, better activation or ads only delay churn. Once it is flat, every activation improvement lifts the whole curve. And they present cohort retention visually and simply, because it is the figure that best predicts the health of the business.

## Checklist

- [ ] "Active" is defined by the product's core action.
- [ ] The cadence (daily, weekly or monthly) matches natural usage.
- [ ] The denominator is always the cohort's initial size.
- [ ] Cells for periods that are not closed are excluded from averages.
- [ ] The matrix is read horizontally, vertically and diagonally.
- [ ] Cohorts are segmented by channel, plan or segment before drawing conclusions.
- [ ] The dashboard shows retention by cohort, not just MAU.

:::callout[Key idea]{type="key"}
Cohorts separate acquisition-driven growth from real retention. First flatten the curve to secure a loyal core; after that, every activation improvement lifts the whole curve.
:::
