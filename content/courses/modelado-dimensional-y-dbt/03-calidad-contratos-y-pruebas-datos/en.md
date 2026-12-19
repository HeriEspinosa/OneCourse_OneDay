---
title: Data quality, tests, and model contracts
slug: data-quality-tests-and-model-contracts
objective: Implement data quality tests and contracts in dbt and SQL to catch duplicates, nulls, and orphan references before publication.
minutes: 50
---

## How data tests work in dbt

In dbt, a **data test** is a `SELECT` query written to find rows that **violate** an assertion. If the query returns **zero rows**, the test passes; if it returns one or more rows, the test fails and surfaces the exact offending records.

This turns every assumption about your warehouse data into an automated check that runs in Pull Requests (CI) and on every production build.

## The four core generic tests

dbt ships with four built-in generic tests you declare in YAML on any column:

| Test | What it checks | Failure it prevents |
|---|---|---|
| `not_null` | No `NULL` values in the column | Missing keys or incomplete metrics |
| `unique` | No repeated values in the key | Broken grain and silent fan-out traps in joins |
| `relationships` | Every value exists in a parent table | Orphan foreign keys (cloud warehouses rarely enforce `FK`s) |
| `accepted_values` | Values stay inside a closed list | Undocumented backend statuses breaking filters and KPIs |

For composite primary keys, test the full combination (such as `dbt_utils.unique_combination_of_columns`) or hash it into a deterministic surrogate key tested with `unique` and `not_null`.

## Singular tests and severity levels

When a business rule spans multiple columns or tables—for example, *no paid order may have an amount less than or equal to zero*—write it as a **singular test**: a standalone `.sql` file in `tests/` that selects only failing rows.

Keep **`severity: error`** on critical invariants (grain uniqueness, non-null keys, referential integrity) so bad data cannot propagate downstream. Reserve **`severity: warn`** or thresholds (`warn_if`, `error_if`) for non-blocking statistical anomalies.

## Model contracts and versions

Data tests validate **row values** after a model builds; **model contracts** (`contract: { enforced: true }`) enforce the **schema interface** (exact column names, data types, and constraints such as `not_null`) at build time. If a refactor drops a column or silently casts `numeric` to `text`, the build fails immediately before breaking downstream dashboards or consumer models. For shared models (`access: public`), pair contracts with explicit `versions` to migrate consumers safely.

```yaml
models:
  - name: fct_orders
    config:
      contract:
        enforced: true
    columns:
      - name: order_id
        data_type: int
        constraints: [{ type: not_null }]
        data_tests: [unique, not_null]
      - name: customer_id
        data_type: int
        data_tests:
          - not_null
          - relationships:
              arguments:
                to: ref('dim_customers')
                field: customer_id
      - name: status
        data_type: text
        data_tests:
          - accepted_values:
              arguments:
                values: ['paid', 'pending', 'cancelled']
```

## Execution order across the DAG

- **✗ Anti-pattern:** running `dbt run` across the whole project and calling `dbt test` afterward. If `stg_orders` receives duplicate rows, marts and dashboards are already overwritten with inflated numbers before the alert fires.
- **✓ Safe pattern:** run **`dbt build`**, which executes and tests each node in topological order; when an error-severity test fails in staging, dbt automatically skips downstream models.

:::callout[Testing the grain is non-negotiable]{type="warning"}
Every model participating in a `JOIN` must declare at least `unique` and `not_null` on its grain key. Without those two tests, a silent duplicate in staging can multiply revenue metrics across the entire company.
:::
