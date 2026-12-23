---
title: Activation funnels and drop-off analysis in SQL
slug: activation-funnels-sql
objective: Calculate activation funnels in PostgreSQL with step-to-step and overall conversion rates to pinpoint drop-off.
minutes: 50
---

## The real-world situation

Diego is a product analyst at Facturo, an invoicing app for freelancers. The analytics tool dashboard says 70% of signups "create an invoice." Sales does not believe it: 80% of free accounts never send anything to a client. Diego finds out why. The dashboard counts an **open** funnel, so it includes users who created the sample invoice during the automatic import, before they even finished signing up. It also sums events rather than people: someone who creates five drafts counts five times. Leadership is about to invest in ads for "a funnel that already converts well."

## The concept

**Activation milestone.** The first time a new user gets the product's core value within a bounded window, such as their first 7 days. Signing up or confirming an email only shows intent. A good activation milestone meets two conditions: it is observable in the events and it is clearly correlated with later retention. **Setup** (completing a profile, uploading a logo) must be kept apart from **activation** (sending the first invoice to a client).

**Strict sequential funnel versus open funnel.**

| Approach | How each step is counted | When to use it | Risk |
|---|---|---|---|
| Strict sequential | Only users who completed every earlier step in order (`date_k >= date_k-1`) | Onboarding, checkout, guided flows | Requires defining the first valid date of each step |
| Open | Distinct users who fired each event in the period, separately | Exploring adoption of non-linear features | Hides broken paths and odd jumps |

**Two rates per step.** To decide where to act, always compute both:

- **Overall conversion** = users at the step ÷ users at step 1. It says what share of the cohort reaches that milestone.
- **Step-to-step conversion** = users at the step ÷ users at the previous step. It isolates the friction of that specific transition.

**The PostgreSQL pattern.** Chain CTEs: the first takes `MIN(date)` of step 1 per user; each following CTE joins the next step's events requiring `e.date >= previous_step.t` and takes `MIN(e.date)` again. Then combine the counts with `UNION ALL` and compute the rates with window functions (`FIRST_VALUE`, `LAG`).

```sql
WITH step1 AS (
  SELECT user_id, MIN(event_date) AS t1
  FROM events WHERE event = 'signup'
  GROUP BY user_id
),
step2 AS (
  SELECT s1.user_id, MIN(e.event_date) AS t2
  FROM step1 s1
  JOIN events e
    ON e.user_id = s1.user_id
   AND e.event = 'invoice_sent'
   AND e.event_date >= s1.t1
  GROUP BY s1.user_id
)
SELECT (SELECT COUNT(*) FROM step1) AS step1_users,
       (SELECT COUNT(*) FROM step2) AS step2_users;
```

Three technical details prevent false figures: multiply by `100.0`, not `100` (integer division), protect every denominator with `NULLIF(denominator, 0)` and `COALESCE(..., 0)`, and order explicitly by step number.

## Worked example

Diego rebuilds the October cohort funnel with four steps in strict order and a 7-day window:

| Step | Users | Overall | Step to step |
|---|---|---|---|
| 1. Signup | 1,000 | 100% | — |
| 2. Tax details completed | 650 | 65% | 65% |
| 3. First invoice created | 260 | 26% | 40% |
| 4. First invoice sent | 130 | 13% | 50% |

The lowest final figure is 13%, but the biggest relative drop is between steps 2 and 3: 60% of those who complete their tax details never create an invoice. Diego splits that step by the `platform` property and sees step-to-step conversion of 22% on mobile versus 51% on web. Session recordings show the tax selector does not fit on the screen.

With this data, the team changes plans: instead of buying ads, it fixes the mobile form and adds a prefilled invoice template. Diego documents the query, the definition of each step and the 7-day window so the next analysis is comparable.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Counting events instead of distinct users | A step can exceed 100% of the previous one | `COUNT(DISTINCT user_id)` or one row per user with `MIN(date)` |
| Ignoring time order | Steps that happened before signup get credited | Require `date >= previous step date` |
| Looking only at final conversion | It does not say which transition to fix | Also compute step-to-step conversion |
| Confusing setup with activation | Steps that deliver no value get celebrated | Validate the milestone against later retention |
| Mixing cohorts of different ages | Newcomers have not had time yet | Compare cohorts with the same closed window |
| Integer division in PostgreSQL | `130 / 1000` returns `0` | Multiply by `100.0` and use `NULLIF` |

## Professional judgment

A careful analyst never accepts a funnel without knowing how it is counted. They ask whether it is open or strict, whether it counts people or events and which window it uses. They define activation with retention data, not intuition, and keep setup apart from value. When presenting results, they show both rates and point to the transition with the largest relative drop, because that is usually where the cheapest lever is. Before proposing a fix, they segment by platform, channel or plan to check that the drop is not an average of different realities. And they keep the query versioned and commented, because a funnel that cannot be rerun is useless for measuring the effect of changes.

## Checklist

- [ ] The activation milestone is defined and checked against retention.
- [ ] The funnel is strictly sequential and uses a fixed time window.
- [ ] Each step counts distinct users with their first valid date.
- [ ] Both overall and step-to-step conversion are computed.
- [ ] Denominators are protected with `NULLIF` and multiplied by `100.0`.
- [ ] The largest drop is segmented before proposing fixes.
- [ ] The query is versioned with the definition of each step.

:::callout[Key idea]{type="key"}
A reliable funnel counts people, respects the order of steps and uses a fixed window. Step-to-step conversion shows where the biggest friction is, and that is usually where the most profitable improvement lies.
:::
