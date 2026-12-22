---
title: Running totals and period comparisons with SUM OVER and LAG
slug: running-totals-lag
objective: Calculate running totals and period-over-period deltas using SQL SUM OVER and LAG window functions.
minutes: 55
---

## Real-world situation

You work on the financial controls team at a fintech company. Treasury requests an account ledger statement showing, alongside every chronologically ordered entry, two essential figures: the **running balance** after each movement and the **period-over-period delta** compared to the immediately preceding movement for that same account.

Solving this in legacy SQL with a `SELF JOIN` (`t2.id <= t1.id`) scales quadratically at `O(n²)`: on 200,000 ledger entries, the query stalls for minutes and starves shared database CPU. Modern SQL computes both figures in a single linear pass using **framed window aggregates (`SUM() OVER (...)`)** and offset functions (**`LAG` / `LEAD`**).

## The concept

Beyond ranking (`ROW_NUMBER`), window functions excel at **ordered series analysis** without self-joins via two complementary tools:

1. **Cumulative window aggregates (`SUM`, `AVG`, `COUNT` over an explicit frame):**
   ```sql
   SUM(amount) OVER (
     PARTITION BY account
     ORDER BY id
     ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
   )
   ```
   - `PARTITION BY account` maintains an isolated running balance per account (resetting cleanly for every new account).
   - `ORDER BY id` sets the chronological sequence inside each partition.
   - `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` declares the **window frame**: sum strictly from the partition's first row through the current row. Writing `ROWS` explicitly (rather than relying on SQL's default `RANGE` frame) avoids a notorious pitfall: under `RANGE`, two rows sharing the same sort key both display their combined sum instead of progressing row by row.

2. **Row-offset navigation (`LAG` and `LEAD`):**
   - **`LAG(amount, 1)`** reads `amount` from the **previous row** in the same partition (returning `NULL` on the first row unless you provide a third fallback argument like `LAG(amount, 1, 0)`).
   - **`LEAD(amount, 1)`** peeks at the **next row** (ideal for computing time until next event or next renewal date).
   - The period-over-period delta is simply `amount - LAG(amount) OVER (PARTITION BY account ORDER BY id)`. Because each account's opening entry has no predecessor, `NULL` is the honest, unambiguous result.

## Worked example

Let's compute each account's running balance and delta versus the previous entry in `monthly_ledger`:

```sql
SELECT
  account,
  id,
  amount,
  SUM(amount) OVER (
    PARTITION BY account
    ORDER BY id
    ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
  ) AS running_total,
  amount - LAG(amount) OVER (
    PARTITION BY account
    ORDER BY id
  ) AS delta
FROM monthly_ledger
ORDER BY account ASC, id ASC;
```

Verify the numbers on a small ledger slice:

| `account` | `id` | `amount` | `running_total` | `delta` |
| --- | --- | --- | --- | --- |
| `north` | 1 | `100` | `100` | `NULL` |
| `north` | 3 | `150` | `250` | `50` |
| `south` | 2 | `200` | `200` | `NULL` |
| `south` | 4 | `120` | `320` | `-80` |

Notice how cleanly `PARTITION BY account` isolates `north` and `south`: the first entry for `south` (`id = 2`) starts fresh with `running_total = 200` and `delta = NULL`—never subtracting `north`'s entry even though `id = 1` came earlier globally. Negative deltas (`120 - 200 = -80`) and negative amounts (refunds) flow through naturally with zero special-case branching.

## Common mistakes and antipatterns

| Mistake | How to spot it | How to fix it |
| --- | --- | --- |
| Omitting `PARTITION BY account` in `SUM() OVER` or `LAG()` | The second account starts with the first account's balance and gets a bogus first `delta` | Include `PARTITION BY account` on **every** per-entity window expression |
| Writing `SUM(amount) OVER (PARTITION BY account)` with no `ORDER BY` | Every row shows the account's grand total instead of a step-by-step running sum | Add `ORDER BY id` together with `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` |
| Relying on the default `RANGE` frame when timestamps or dates tie | Two transactions on the same date jump to the same combined running total | Declare `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` and include a unique tiebreaker (`created_at, id`) |
| Supplying `LAG(amount, 1, 0)` when business needs to separate "no prior period" from "prior period was 0" | The opening period reports a fake `+100` jump as if the previous month earned `0` | Leave the opening row as `NULL` unless stakeholders explicitly require `0` |
| Writing `ROWS BETWEEN 3 PRECEDING AND CURRENT ROW` for a 3-period moving average | Averages 3 preceding rows **plus** the current row (4 rows total) | Use `ROWS BETWEEN 2 PRECEDING AND CURRENT ROW` for a true 3-row moving window |

## Professional judgment

When multiple expressions share the exact same partition and ordering (`SUM`, `LAG`, `AVG`), PostgreSQL supports the standard named **`WINDOW w AS (PARTITION BY account ORDER BY id)`** clause after `WHERE`/`GROUP BY`, letting you write `LAG(amount) OVER w` and `SUM(amount) OVER (w ROWS BETWEEN ...)` cleanly while guaranteeing the planner performs only a single sort pass.

Always stay alert for **calendar gaps** in time series: `LAG(revenue)` reads the **previous existing row**, not necessarily "last calendar month." If an account had zero orders in February, `LAG` on March reads January. Whenever missing periods must count as zero, generate a contiguous date spine first (using `generate_series` in PostgreSQL) and `LEFT JOIN` your transactions onto it before computing `LAG` or moving averages.

## Checklist

- [ ] Both `SUM() OVER` and `LAG()` specify matching `PARTITION BY` and `ORDER BY` clauses.
- [ ] Running totals declare an explicit `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` frame.
- [ ] The opening entry of every partition returns `NULL` for `delta` without leaking across accounts.
- [ ] Edge cases are tested: negative movements (refunds), single-entry accounts, and empty tables.
- [ ] The outer query ends with an explicit `ORDER BY account, id`.

:::callout[Key takeaway]{type="key"}
`SUM() OVER (PARTITION BY ... ORDER BY ... ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)` and **`LAG()`** compute running balances and period-over-period deltas in one clean linear pass—zero quadratic self-joins required.
:::
