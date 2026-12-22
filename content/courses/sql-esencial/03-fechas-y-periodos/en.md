---
title: Filter date ranges and periods in SQL
slug: date-ranges-and-periods
objective: Filter records by exact calendar periods using half-open date ranges and PostgreSQL date functions without losing boundary rows.
minutes: 50
---

## Real-world situation

You work as a data analyst at a SaaS company generating thousands of timestamped invoices every month. On April 1, accounting closes Q1 2026 and discovers a $184,000 shortfall compared with bank settlements. Auditing the reporting query uncovers `WHERE issued_at BETWEEN '2026-01-01' AND '2026-03-31'`. It is a textbook SQL trap: in PostgreSQL, `'2026-03-31'` without a time component defaults to **00:00:00**, silently dropping every invoice issued on March 31 between 00:00:01 and 23:59:59 from the quarterly close.

## The concept

PostgreSQL distinguishes two core temporal types: **`date`** (calendar year-month-day only) and **`timestamp`** / **`timestamptz`** (date plus time down to microsecond precision). The professional rule for filtering any calendar period—whether on `date` or `timestamp`—is a **half-open range**:

```sql
WHERE issued_at >= '2026-01-01'
  AND issued_at <  '2026-04-01'
```

A half-open range `[start, next_start)` includes the exact opening instant (`>= '2026-01-01 00:00:00'`) and excludes the first instant of the following period (`< '2026-04-01 00:00:00'`). It delivers four major advantages over `BETWEEN` and function-wrapped predicates:

1. **Zero lost end-of-day rows:** it captures `2026-03-31 23:59:59.999999` accurately regardless of sub-second precision.
2. **No month-length or leap-year mistakes:** February always ends at `< '2026-03-01'`—you never hardcode 28, 29, 30, or 31.
3. **Adjacent periods never overlap:** Q1 ends at `< '2026-04-01'` and Q2 begins at `>= '2026-04-01'`, so midnight rows are neither double-counted nor missed.
4. **Index-friendly (sargable):** unlike `WHERE EXTRACT(YEAR FROM issued_at) = 2026` or `WHERE issued_at::date BETWEEN ...`, keeping the raw column on the left side lets PostgreSQL use a B-tree index directly.

For formatting or deriving output columns inside `SELECT` (never blocking indexes in `WHERE`), PostgreSQL provides `TO_CHAR(issued_at, 'YYYY-MM')`, `DATE_TRUNC('month', issued_at)`, and `EXTRACT(MONTH FROM issued_at)`.

## Worked example

Consider this `invoices` table in a subscription platform:

```sql
CREATE TABLE invoices (
  id        int PRIMARY KEY,
  customer  text NOT NULL,
  issued_at timestamp NOT NULL,
  total     numeric(10,2) NOT NULL,
  status    text NOT NULL -- 'issued' | 'draft' | 'void'
);
```

Look at six boundary rows surrounding Q1 2026:

| id | customer | issued_at | total | status | In Q1 2026? |
|---|---|---|---|---|---|
| 1 | Alpha Inc | 2025-12-31 23:59:59 | 500.00 | issued | No (Q4 2025) |
| 2 | Beta LLC | 2026-01-01 00:00:00 | 320.00 | issued | Yes (exact start) |
| 3 | Gamma Co | 2026-02-14 11:30:00 | 450.00 | void | No (void status) |
| 4 | Delta Ltd | 2026-03-31 00:00:00 | 210.00 | issued | Yes |
| 5 | Epsilon | 2026-03-31 22:45:00 | 890.00 | issued | Yes (dropped by `BETWEEN`) |
| 6 | Zeta Corp | 2026-04-01 00:00:00 | 600.00 | issued | No (Q2 2026) |

The query retrieving issued Q1 2026 invoices alongside their `YYYY-MM` billing month, sorted chronologically with an `id` tie-breaker:

```sql
SELECT id, customer, TO_CHAR(issued_at, 'YYYY-MM') AS month, total
FROM invoices
WHERE status = 'issued'
  AND issued_at >= '2026-01-01'
  AND issued_at < '2026-04-01'
ORDER BY issued_at ASC, id ASC;
```

Exact output:

| id | customer | month | total |
|---|---|---|---|
| 2 | Beta LLC | 2026-01 | 320.00 |
| 4 | Delta Ltd | 2026-03 | 210.00 |
| 5 | Epsilon | 2026-03 | 890.00 |

Using `BETWEEN '2026-01-01' AND '2026-03-31'` would have silently omitted row `5` ($890.00 issued late on March 31). Furthermore, note how the `ORDER BY issued_at ASC, id ASC` clause guarantees that even when two invoices share the exact same second—such as batch billing jobs that fire simultaneously at midnight—the row ordering stays deterministic across repeated runs and pagination windows.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Using `BETWEEN '2026-01-01' AND '2026-03-31'` on a `timestamp` | Every row on the last day after `00:00:00` is missing from totals | Switch to a half-open range: `>= '2026-01-01' AND < '2026-04-01'` |
| Hardcoding `<= '2026-03-31 23:59:59'` as an upper bound | Sub-second records (`23:59:59.450000`) still slip past the filter | Always use strict `<` against the first day of the next period (`< '2026-04-01'`) |
| Filtering via `WHERE TO_CHAR(issued_at, 'YYYY-MM') = '2026-03'` or `EXTRACT(...)` | PostgreSQL performs a full sequential scan instead of using the index on `issued_at` | Keep the raw column unwrapped in `WHERE` with `>=` and `<`; format only in `SELECT` |
| Writing locale-dependent dates like `'04/01/2026'` | Depending on `DateStyle`, PostgreSQL reads either April 1 or January 4 | Always use ISO 8601 literals (`'YYYY-MM-DD'` or `'YYYY-MM-DD HH:MI:SS'`) |
| Using `<= '2026-04-01'` for Q1 and `>= '2026-04-01'` for Q2 | Exact midnight rows on April 1 are double-counted across both quarters | Apply `[start, next_start)` consistently across all reporting windows |

## Professional judgment

Even when a column is currently `date`, writing filters as **half-open ranges (`>= start AND < next_start`)** future-proofs your SQL if that column is later migrated to `timestamp` or `timestamptz`—nothing breaks and no end-of-day rows vanish.

For globally distributed applications, store timestamps as **`timestamptz`** (UTC under the hood) and agree explicitly with finance on the accounting time zone that defines day boundaries (for example, midnight `America/New_York` converted to UTC). Mixing local dates with naive timestamps shifts late-night orders into the wrong accounting month and creates hard-to-trace reconciliation differences between payment processors and your data warehouse.

When rolling up metrics by month or week, remember that `DATE_TRUNC('month', issued_at)` returns a timestamp truncated to the first day of that month, which keeps chronological sorting accurate, while `TO_CHAR(issued_at, 'YYYY-MM')` outputs a clean display string for dashboards and CSV exports. Keep both functions strictly in `SELECT` or `GROUP BY`—never wrapped around the filtered column inside `WHERE`.

Finally, keep the performance principle crisp: **format in `SELECT` for presentation, compare raw columns in `WHERE` for filtering**. That single discipline lets the same query scale from thousands to hundreds of millions of rows untouched.

## Checklist

- [ ] Used ISO 8601 (`'YYYY-MM-DD'`) for every date literal.
- [ ] Expressed the time window as a half-open range (`>= start AND < next_period_start`).
- [ ] Kept the date/timestamp column unwrapped in `WHERE` (no `TO_CHAR`, `EXTRACT`, or casts on the column).
- [ ] Tested all four boundaries: last second of prior period, start instant, last second of current period, and start of next period.
- [ ] Added a unique tie-breaker in `ORDER BY` for rows sharing an identical timestamp.

:::callout[Key takeaway]{type="key"}
Filter SQL date windows with half-open ranges (`>= start` and `< next_start`) and ISO 8601 literals: you never drop final-day timestamps and always keep indexes usable.
:::
