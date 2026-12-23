---
title: dbt v2/Fusion architecture and ELT layers
slug: dbt-v2-fusion-architecture-and-elt-layers
objective: Structure ELT projects in dbt v2/Fusion by choosing the right layer, dependency macro, and materialization for each model.
minutes: 50
---

## The real-world situation

Nuria leads data engineering at a supermarket chain. Analytics depended on 140 stored procedures that ran every night in an order only one person knew. The mapping of ERP order statuses ("P", "PG", "CAN") was copied into eleven different procedures, and when the ERP added the "DEV" status, three reports treated it as paid and eight ignored it.

Leadership approved a move to dbt. The temptation was to translate each procedure into a model and finish as fast as possible. Nuria knew that would only move the same mess into a new tool. Before writing a line, Nuria defined where each kind of logic should live.

## The concept

### From ETL to governed ELT with dbt

In an **ELT** *pipeline*, ingestion tools load raw data into the *warehouse* untransformed. **dbt** handles the transformation by running SQL versioned in Git: each `.sql` file defines a model (`SELECT`) that dbt materializes as a view or table in the order of its dependency graph (**DAG**).

### dbt v1 and dbt v2

Since September 2026, dbt is a single engine with two versions. **dbt v1** is dbt Core, the Python implementation. **dbt v2**, formerly Fusion, is a full rewrite in **Rust**, now generally available, that parses large projects up to ten times faster. Both keep the **Apache 2.0** license.

The practical difference in dbt v2 is that it **understands SQL**: it analyzes it before sending it to the *warehouse* and catches missing columns, incompatible types and broken references without spending compute or waiting for the run to fail. That speeds up development, but it does not replace data tests.

### The three project layers

| Layer | Prefix | Role | Allowed input | Typical materialization |
|---|---|---|---|---|
| **Staging** | `stg_` | 1:1 cleanup per source table: names, types and time zones | Only `source()` | `view` |
| **Intermediate** | `int_` | Complex joins, deduplication and reusable pre-aggregations | Only `ref()` | `ephemeral` or `view` |
| **Marts** | `fct_`, `dim_` | Star schema ready for BI and final consumption | Only `ref()` | `table` or `incremental` |

In **staging**, systems are not joined and KPIs are not computed: each model mirrors a single raw table, cleaned. **Intermediate** concentrates logic shared by several *marts*.

### `source()` and `ref()`: the DAG as a contract

Never write physical names (`FROM raw.orders`). **`source('erp', 'pedidos')`** reads raw tables declared in YAML, decouples the physical schema and enables freshness checks. **`ref('stg_erp__pedidos')`** links models, builds the DAG and resolves the schema per environment (`dev`, `ci`, `prod`).

### Choosing the materialization

- **`view`:** no storage and always current; slow when many heavy views are chained.
- **`ephemeral`:** injected as a CTE into the child model without creating an object; useful for steps nobody queries.
- **`table`:** fast reads; fully rebuilt on every run.
- **`incremental`:** processes only new or changed rows in large facts; requires idempotent design.

## Worked example

Nuria started with the most used source, ERP orders, and created `stg_erp__pedidos` as a view: columns renamed, cents converted to euros and statuses translated once into `paid`, `pending`, `cancelled` and `returned`. The eleven procedures that copied the mapping now read that model with `ref()`.

The partial-payment logic, needed by three *marts*, went to `int_pagos_por_pedido`. The final *mart* ended up short and readable:

```sql
{{ config(materialized='table') }}

WITH pedidos AS (
  SELECT * FROM {{ ref('stg_erp__pedidos') }}
),
pagos AS (
  SELECT * FROM {{ ref('int_pagos_por_pedido') }}
)
SELECT p.pedido_id, p.cliente_sk, p.fecha_pedido,
       COALESCE(pg.total_pagado, 0) AS total_pagado
FROM pedidos p
LEFT JOIN pagos pg ON pg.pedido_id = p.pedido_id
```

With dbt v2, a colleague who wrote `p.fecha_creacion` instead of `p.fecha_pedido` saw the error in the editor before running anything. Three months later, when the ERP added the "REE" status (partial refund), the change was made in a single staging model and every report picked it up at once.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Reading `source()` directly in several *marts* | Duplicated, diverging cleanup rules | Clean once in staging and use `ref()` |
| Joining systems in staging | Layers that mix responsibilities | Joins in intermediate |
| Hard-coded physical names in SQL | Models that cannot switch environments | Always `source()` and `ref()` |
| Everything materialized as `table` | Unnecessary cost and run time | Views in staging, tables in *marts* |
| Relying on static analysis for quality | Undetected duplicates and orphans | Data tests and contracts |

## Professional judgment

A migration to dbt is a chance to redesign, not a translation. Every business rule should have a single home in the DAG; if you see it repeated, it is in the wrong layer.

Choose the materialization by usage patterns and cost, not by habit. And use dbt v2's SQL comprehension to catch errors earlier, knowing it validates the structure of the SQL, not whether the data is correct.

## Checklist

- [ ] Each raw table has a single staging model.
- [ ] Only staging uses `source()`; everything else uses `ref()`.
- [ ] Shared logic lives in intermediate.
- [ ] *Marts* follow the star schema with `fct_` and `dim_` prefixes.
- [ ] Each model has a justified materialization.
- [ ] There are no hard-coded physical names in the SQL.

:::callout[Key idea]{type="key"}
Layers give each rule a single home: staging cleans, intermediate combines and *marts* serve. `source()` and `ref()` turn the DAG into a contract, and dbt v2 catches SQL errors before running, but data quality still has to be tested.
:::
