---
title: Activation funnels and drop-off analysis in SQL
slug: activation-funnels-sql
objective: Calculate activation funnels in PostgreSQL with step-to-step and overall conversion rates to pinpoint drop-off.
minutes: 50
---

## Defining the activation milestone without confusing it with signup

The **activation milestone** is the first moment a new user experiences core product value within a bounded window (for example, their first 7 days). Creating an account or confirming an email only signals intent; activation happens when a user completes the action that separates Day-30 retained users from one-time visitors.

Separating **setup** from **activation** prevents false progress. Uploading a profile avatar adds friction without delivering value; creating a first project and generating a first report proves the product solved an actual job. A reliable activation milestone satisfies two criteria: it is observable in event telemetry and strongly predicts downstream retention.

- ✗ **Counting raw events instead of distinct users:** if one user creates five projects, step 2 can exceed 100% of step 1.
- ✗ **Ignoring chronological order:** crediting a user who fired step 3 during a backfill before ever completing signup distorts real conversion.
- ✓ **Anchoring on distinct users and chronological progression:** requiring each step to occur on or after the earliest qualifying date of the previous step.

## Strict sequential funnels versus open funnels

| Approach | How each stage is counted | Best used for | Main risk |
|---|---|---|---|
| **Strict sequential funnel** | Includes only users who completed every prior step in chronological order (`date_k >= date_k-1`) | Onboarding, checkout, and guided workflows | Requires tracking the earliest qualifying timestamp per stage |
| **Open funnel** | Counts distinct users who fired each event independently during the period | Exploring non-linear feature adoption | Masks broken onboarding paths and out-of-order jumps |

To decide where to focus engineering effort first, always compute **two rates** per stage:

- **Overall conversion** (`stage_users / step_1_users`): shows cumulative survival from entry through that milestone.
- **Step-to-step conversion** (`stage_users / previous_stage_users`): isolates friction at that specific handoff.

Consider 1,000 signups: 650 finish setup (65% step-to-step), 260 create their first report (40% step-to-step, 26% overall), and 130 invite a teammate (50% step-to-step, 13% overall). Although 13% looks smallest at the bottom, the steepest relative drop happens between setup and the first report (a 60% drop-off).

## Reproducible SQL pattern in PostgreSQL

In PostgreSQL, build sequential funnels with **chained CTEs**: the first CTE finds each user's earliest date (`MIN(event_date)`) for step 1; each subsequent CTE joins events for the next stage filtering `e.event_date >= prev.t` and again takes `MIN(e.event_date)`. Finally, stack stage counts with `UNION ALL` and compute both rates with window functions (`FIRST_VALUE` and `LAG`).

```sql
WITH step1 AS (
  SELECT user_id, MIN(event_date) AS t1
  FROM events
  WHERE event_name = 'signup'
  GROUP BY user_id
),
step2 AS (
  SELECT s1.user_id, MIN(e.event_date) AS t2
  FROM step1 s1
  JOIN events e
    ON e.user_id = s1.user_id
   AND e.event_name = 'activated'
   AND e.event_date >= s1.t1
  GROUP BY s1.user_id
)
SELECT
  (SELECT COUNT(*) FROM step1) AS step1_users,
  (SELECT COUNT(*) FROM step2) AS step2_users;
```

Watch three PostgreSQL details: multiply by `100.0` (never integer `100`) to avoid integer truncation, guard every denominator with `NULLIF(denominator, 0)` wrapped in `COALESCE(..., 0)` when a stage has zero users, and sort explicitly by numeric step order.

:::callout[Watch out for duplicate events and division by zero]{type="warning"}
In production telemetry, users routinely trigger the same event multiple times and newer cohorts can have zero users at the final stage. Taking `MIN(event_date)` per user and guarding divisions with `NULLIF` keeps funnel rates accurate without crashing dashboards.
:::
