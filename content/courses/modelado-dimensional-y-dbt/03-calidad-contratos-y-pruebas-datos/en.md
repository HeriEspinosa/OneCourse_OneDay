---
title: Data quality, tests, and model contracts
slug: data-quality-tests-and-model-contracts
objective: Implement data quality tests and contracts in dbt and SQL to catch duplicates, nulls, and orphan references before publication.
minutes: 50
---

## The real-world situation

Sofía is an *analytics* engineer at a ticketing platform. One Friday, the revenue dashboard showed 30% more sales than the day before. Marketing had already celebrated the campaign when finance spotted the problem: a re-export from the order system had duplicated 18,000 rows in `stg_pedidos`. The join with customers multiplied the amounts and the *mart* was published with inflated figures.

That same week, another team changed the type of `importe` from numeric to text in a model feeding three dashboards. Nobody noticed until the charts came up empty. Neither error was hard to detect; nobody had simply written the checks.

## The concept

### How data tests work in dbt

In dbt, a **data test** is a `SELECT` query that looks for rows that **violate** a rule. If it returns zero rows, it passes; if it returns any, it fails and shows exactly the problem records. Every assumption about the data becomes an automatic check on *pull requests* and on every production run.

### The four essential generic tests

| Test | What it checks | Failure it prevents |
|---|---|---|
| `not_null` | No `NULL` in the column | Lost keys or incomplete metrics |
| `unique` | No repeated values in the key | Grain duplication and fan-out in joins |
| `relationships` | Every value exists in the parent table | Orphan foreign keys (*warehouses* rarely enforce `FK`) |
| `accepted_values` | Values within a closed catalog | New statuses that break filters and KPIs |

For composite keys, use `dbt_utils.unique_combination_of_columns` or a deterministic surrogate key with `unique` and `not_null`.

### Singular tests and severity

When a rule spans columns or tables (*no paid order may have an amount less than or equal to zero*), write it as a **singular test**: a `.sql` file in `tests/` that returns only the offending rows.

Use **`severity: error`** for critical invariants (grain uniqueness, non-null keys, referential integrity) to stop propagation. Keep **`severity: warn`** or the `warn_if` and `error_if` thresholds for alerts that must not block.

### Model contracts and versions

Tests validate **content** after the model is built. **Contracts** (`contract: { enforced: true }`) validate the **interface**: column names, types and constraints at build time. If a change drops a column or turns `numeric` into `text`, the build fails before it breaks consumers. For public models (`access: public`), combine contracts with **versions** to migrate consumers without outages.

```yaml
models:
  - name: fct_pedidos
    config:
      contract:
        enforced: true
    columns:
      - name: pedido_id
        data_type: int
        constraints: [{ type: not_null }]
        data_tests: [unique, not_null]
      - name: cliente_id
        data_type: int
        data_tests:
          - not_null
          - relationships:
              arguments:
                to: ref('dim_clientes')
                field: cliente_id
      - name: estado
        data_type: text
        data_tests:
          - accepted_values:
              arguments:
                values: ['pagado', 'pendiente', 'cancelado']
```

### `dbt build` versus `run` then `test`

Running a full `dbt run` and then `dbt test` publishes first and checks later. **`dbt build`** runs and tests each node in order: if a `severity: error` test fails in staging, child models are skipped and corrupt data never reaches the *marts*.

## Worked example

Sofía added `unique` and `not_null` to `pedido_id` in `stg_pedidos` and `relationships` against `dim_clientes`. When the re-export was reproduced in development, the uniqueness test failed on the 18,000 duplicated rows and `dbt build` skipped `fct_pedidos`: the dashboard would have kept the previous day's data instead of showing false figures.

For statuses, `accepted_values` caught the new `reembolsado` (refunded) status the following month, which the *mart* would otherwise have silently excluded from net revenue. For the model feeding the dashboards, Sofía enforced the contract and declared it `access: public`. When the other team changed a type again, their *pull request* failed in CI with a clear message and the conversation happened before deploying, not after.

Sofía also wrote a singular test: no `pagado` (paid) order with `importe <= 0`. The first run found 42 test orders that had leaked in from the ticketing system's pre-production environment.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Full `dbt run` with `dbt test` at the end | Corrupt data published before it is detected | `dbt build` |
| Grain keys without `unique` and `not_null` | Duplicates that multiply amounts | Both tests on every join key |
| `severity: error` on statistical alerts | CI blocked by noise | `warn` or thresholds for non-critical checks |
| Shared models without a contract | Type changes that break dashboards | Contracts and versions on public models |
| Tests nobody reviews when they warn | Warnings ignored out of habit | An owner and an action for every warning |

## Professional judgment

Test the assumptions that, if they fail, change a business decision: grain, keys, status catalogs and amounts. You do not need to test every column; you do need to test the ones holding up the figures someone will present.

Distinguish between breaking and warning. A duplicate in the grain key must stop publication; a 5% drop in daily volume deserves a warning with an owner, not a block.

## Checklist

- [ ] Every grain key has `unique` and `not_null`.
- [ ] Foreign keys have `relationships`.
- [ ] Status fields have `accepted_values`.
- [ ] Cross-column rules are singular tests.
- [ ] Public models have contracts and versions.
- [ ] I use `dbt build` in CI and production.
- [ ] Every test has a deliberately chosen severity.

:::callout[Key idea]{type="key"}
Tests check content and contracts check shape. With `dbt build`, a critical failure in staging stops publication before corrupt data reaches a dashboard, and a contract makes the breaking change fail in the *pull request*, not in production.
:::
