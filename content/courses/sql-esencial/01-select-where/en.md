---
title: Filter and sort with SELECT and WHERE
slug: select-and-where
objective: Filter rows with SELECT, WHERE, and exact boolean logic while returning a deterministic ORDER BY sequence.
minutes: 50
---

## Real-world situation

You work as a data analyst at an omnichannel retailer processing 45,000 orders a month across web, mobile app, and wholesale (`b2b`) accounts. Finance urgently requests a priority audit list of **paid** orders: every paid order whose total is **strictly greater than 100** or that belongs to the **`b2b`** channel (regardless of amount). A manager runs a quick query with `WHERE status = 'paid' AND total > 100 OR channel = 'b2b'`, and the report floods with cancelled and pending wholesale orders, inflating projected revenue by 28%. Mastering SQL boolean precedence, boundary comparisons, and deterministic sorting prevents costly production reporting errors.

## The concept

In a relational database like **PostgreSQL**, data lives in **tables** organized into rows (records) and strictly typed columns (`int`, `numeric`, `text`, `boolean`). SQL is **declarative**: rather than writing loops over rows, you specify the exact set of rows and columns you want, and the query planner decides how to retrieve them efficiently.

A selection query follows a clear logical evaluation sequence:

1. **`FROM`**: selects the source table.
2. **`WHERE`**: retains only rows for which the boolean predicate evaluates to `true`.
3. **`SELECT`**: projects only the requested columns (avoiding `SELECT *` in production code).
4. **`ORDER BY`**: sorts the final result; without it, PostgreSQL makes no guarantee that row order remains stable across runs.

Inside `WHERE`, three rules determine whether your filter is trustworthy:

- **Operator precedence:** `AND` binds tighter than `OR` (just like multiplication over addition). Whenever you mix both operators, **parentheses are mandatory** to make your logic unambiguous.
- **Comparison and boundary operators:** `>` excludes the threshold while `>=` includes it; `<>` (or `!=`) tests inequality; `IN ('web', 'app')` replaces repetitive `OR` chains on the same column; PostgreSQL `ILIKE` performs case-insensitive pattern matching.
- **Deterministic tie-breakers in `ORDER BY`:** whenever two rows can share the same sort value (such as `total`), append a unique key (`ORDER BY total DESC, id ASC`) so ordering never flips between executions.

## Worked example

Consider this `orders` table in PostgreSQL:

```sql
CREATE TABLE orders (
  id       int PRIMARY KEY,
  customer text NOT NULL,
  channel  text NOT NULL, -- 'web' | 'app' | 'b2b'
  total    numeric(10,2) NOT NULL,
  status   text NOT NULL  -- 'paid' | 'pending' | 'cancelled'
);
```

With five sample rows:

| id | customer | channel | total | status |
|---|---|---|---|---|
| 1 | Ana | web | 250.00 | paid |
| 2 | Luis | b2b | 80.00 | paid |
| 3 | Marta | b2b | 400.00 | cancelled |
| 4 | Diego | app | 100.00 | paid |
| 5 | Sofia | web | 250.00 | paid |

Writing `WHERE status = 'paid' AND total > 100 OR channel = 'b2b'` causes PostgreSQL to evaluate `(status = 'paid' AND total > 100) OR channel = 'b2b'`, letting row `3` (Marta, `b2b` yet `cancelled`) slip through.

The correct query wraps the `OR` clause in parentheses, enforces the strict `> 100` boundary (excluding Diego at `100.00`), and breaks the `250.00` tie by `id ASC`:

```sql
SELECT id, customer, channel, total
FROM orders
WHERE status = 'paid'
  AND (total > 100 OR channel = 'b2b')
ORDER BY total DESC, id ASC;
```

Exact output:

| id | customer | channel | total |
|---|---|---|---|
| 1 | Ana | web | 250.00 |
| 5 | Sofia | web | 250.00 |
| 2 | Luis | b2b | 80.00 |

Notice three checks passing at once: Marta (`cancelled`) is excluded, Diego (`100.00`) is excluded by the strict inequality, and Ana (`id = 1`) consistently precedes Sofia (`id = 5`).

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Mixing `AND` and `OR` in `WHERE` without parentheses | Rows with disallowed statuses (such as `cancelled`) leak in whenever they satisfy the right side of `OR` | Always group `OR` clauses in explicit parentheses: `A AND (B OR C)` |
| Confusing `>` with `>=` or `<` with `<=` | A boundary test case sitting right on the threshold (e.g., `100.00`) is wrongly included or dropped | Re-read whether the requirement specifies "greater than" (`>`) or "at least" (`>=`) |
| Wrapping string literals in double quotes `"paid"` | PostgreSQL throws `column "paid" does not exist` | Use single quotes `'paid'` for string values; double quotes are reserved for identifiers |
| Using `SELECT *` in production queries or APIs | Adding a new column breaks downstream consumers or transfers unnecessary payload | Explicitly list only the needed columns in the required order |
| Leaving out a tie-breaker column in `ORDER BY` | Back-to-back runs swap rows sharing the same `total`, causing flaky tests or UI jitter | Append the primary key at the end of `ORDER BY` (e.g., `ORDER BY total DESC, id ASC`) |

## Professional judgment

In production systems, **every SQL query is an interface contract**. Naming explicit columns in `SELECT` shields downstream apps and dashboards from schema changes and lets PostgreSQL leverage index-only scans when appropriate.

When filtering a single column against multiple allowed values, prefer `channel IN ('web', 'app')` over verbose `OR` chains: it reduces precedence mistakes and makes peer reviews faster. Also remember that PostgreSQL string equality (`=`) is case-sensitive (`'Paid' <> 'paid'`), so verify canonical status codes from the table schema before writing predicates.

Finally, mentally stress-test every query against four edge cases before shipping: a value sitting directly on the boundary, a row matching the `OR` branch while failing the main `AND` predicate, tied sort keys, and an empty matching set.

## Checklist

- [ ] Listed every required column explicitly in `SELECT` in the exact order requested.
- [ ] Wrapped all mixed `AND` / `OR` predicates inside explicit parentheses in `WHERE`.
- [ ] Double-checked boundary operators (`>` vs `>=`) and single quotes around string literals.
- [ ] Added a unique tie-breaker column (such as `id ASC`) at the end of `ORDER BY`.
- [ ] Verified behavior against boundary values, tied totals, disallowed statuses, and empty results.

:::callout[Key takeaway]{type="key"}
A production query never leaves edge cases to chance: use explicit parentheses when mixing `AND` and `OR`, verify boundary operators, and finish `ORDER BY` with a unique tie-breaker.
:::
