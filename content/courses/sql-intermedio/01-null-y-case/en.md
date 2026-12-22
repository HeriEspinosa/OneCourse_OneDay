---
title: NULL logic, COALESCE, and CASE classification
slug: null-and-case
objective: Handle NULL values with COALESCE and IS NULL and classify rows using SQL CASE expressions.
minutes: 50
---

## Real-world situation

You are a data analyst at a 450-person software company. Human Resources asks for the annual total-compensation report (`salary + bonus`) grouped into three pay tiers (`high`, `mid`, `base`) ahead of merit reviews. You write a quick `salary + bonus` query with a `CASE` block, export the CSV, and send it over.

An hour later, the compensation lead flags a major discrepancy: 140 employees who received no bonus—stored as `bonus = NULL`—showed up with `total_income = NULL` and dropped straight into the `base` tier even when their fixed salary exceeded `4500`. The culprit is **SQL three-valued logic**, where `NULL` never means zero or empty string: it means **unknown**.

## The concept

In SQL, **`NULL`** denotes a missing or unknown value and follows **three-valued logic** (*true*, *false*, *unknown*):

1. **Contagious arithmetic and concatenation:** almost any arithmetic expression involving `NULL` evaluates to `NULL`. That is why `4200 + NULL` yields `NULL`, never `4200`.
2. **Comparisons evaluate to *unknown*:** `bonus = NULL`, `bonus != NULL`, and even `NULL = NULL` never return *true*; inside a `WHERE` clause, both *false* and *unknown* filter the row out. Always test missingness with **`IS NULL`**, **`IS NOT NULL`**, or—when comparing two nullable columns in PostgreSQL—**`IS DISTINCT FROM`**.
3. **`COALESCE(a, b, ...)`:** returns the **first non-`NULL` argument** from left to right. Writing `salary + COALESCE(bonus, 0)` explicitly turns a missing bonus into `0` before addition.
4. **`CASE WHEN ... THEN ... ELSE ... END` expressions:** evaluate branches **top to bottom** and return the **first matching branch** (short-circuit evaluation). If no `WHEN` matches and you omit `ELSE`, `CASE` silently returns `NULL`.

Keep one critical aggregation rule in mind as well: `SUM`, `AVG`, `MIN`, `MAX`, and `COUNT(column)` **ignore `NULL` values**, whereas `COUNT(*)` counts every row. Consequently, `AVG(bonus)` averages only employees who got a bonus, while `AVG(COALESCE(bonus, 0))` averages across the entire workforce.

## Worked example

Let's compute each employee's total income and pay tier without losing anyone who has `bonus IS NULL`, sorting deterministically with an `id` tiebreaker:

```sql
SELECT
  id,
  name,
  salary + COALESCE(bonus, 0) AS total_income,
  CASE
    WHEN salary + COALESCE(bonus, 0) >= 4000 THEN 'high'
    WHEN salary + COALESCE(bonus, 0) >= 2800 THEN 'mid'
    ELSE 'base'
  END AS tier
FROM employees
ORDER BY total_income DESC, id;
```

Notice three production-grade details in this query:

- The `WHEN` thresholds run in **strictly descending order** (`>= 4000` before `>= 2800`): putting `>= 2800` first would trap a `4500` earner inside `'mid'` forever because `CASE` stops at the first match.
- `COALESCE(bonus, 0)` protects **both** the projected column and the `CASE` condition (or you compute it once inside a CTE so the expression is never duplicated), preventing `4200 + NULL >= 4000` from evaluating to *unknown* and falling into `ELSE 'base'`.
- `ORDER BY total_income DESC, id` guarantees deterministic row ordering on ties; remember also that in PostgreSQL `ORDER BY col DESC` sorts `NULL` first by default, so whenever a sortable column can remain `NULL`, add `NULLS LAST` explicitly.

## Common mistakes and antipatterns

| Mistake | How to spot it | How to fix it |
| --- | --- | --- |
| Filtering with `WHERE bonus = NULL` or `WHERE bonus != NULL` | Query returns zero rows even though both null and non-null rows exist | Use `WHERE bonus IS NULL` or `WHERE bonus IS NOT NULL` |
| Adding nullable columns directly (`salary + bonus`) | High earners without bonuses show `total_income = NULL` and fall into `ELSE` | Wrap every nullable numeric column with `COALESCE(bonus, 0)` before arithmetic |
| Ordering `CASE` thresholds backward (`>= 2800` above `>= 4000`) | Zero rows ever classify as `'high'` despite exceeding 4000 | Order `WHEN` conditions from most restrictive to least restrictive (or write bounded ranges) |
| Omitting `ELSE` in a classification `CASE` | Unexpected `NULL` labels show up in downstream BI dashboards | Always include an explicit `ELSE` branch (`ELSE 'base'` or `ELSE 'unknown'`) |
| Writing `NOT IN (SELECT col FROM other)` when the subquery can return `NULL` | Outer query returns zero rows with no error message | Filter `WHERE col IS NOT NULL` in the subquery or prefer `NOT EXISTS` |

## Professional judgment

Never replace `NULL` with `0` on autopilot without asking **what `NULL` means in the business domain**. For an optional bonus column, `NULL` legitimately means "no bonus paid" (`0` in total pay). For a 1-to-5 customer satisfaction score, however, `NULL` means "did not respond"—coercing it to `0` would artificially tank your team's satisfaction average.

Whenever a non-trivial `COALESCE` calculation repeats across multiple `SELECT` expressions and `CASE` branches, compute it once inside a CTE or PostgreSQL `LATERAL` subquery. Keeping business arithmetic in a single definition prevents bugs where someone updates the projected column formula yet forgets to update the `CASE` threshold right beneath it.

## Checklist

- [ ] You checked which schema columns allow `NULL` before writing arithmetic or filter predicates.
- [ ] You test missing values with `IS NULL` / `IS NOT NULL` (never `= NULL` or `!= NULL`).
- [ ] Nullable columns are wrapped in `COALESCE` before sums, ratios, or `CASE` comparisons.
- [ ] `CASE` branches are ordered from highest to lowest specificity and close with an explicit `ELSE`.
- [ ] You verified tiebreakers in `ORDER BY` and how `NULL` affects `AVG` and `COUNT`.

:::callout[Key takeaway]{type="key"}
In SQL, `NULL` means **unknown**, not zero—handle missing data explicitly with `IS NULL` and `COALESCE`, and structure every `CASE` with properly ordered thresholds and an explicit `ELSE`.
:::
