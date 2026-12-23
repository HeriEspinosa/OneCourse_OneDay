---
title: 'Star schema: facts, dimensions, and grain'
slug: star-schema-facts-dimensions-grain
objective: Design queries over a star schema respecting the fact table grain to prevent fan-out duplication.
minutes: 50
---

## The real-world situation

Hugo is a data analyst at Almacenes Sierra, a home appliance retail chain. The leadership committee received two reports on the same Monday: the sales report said the north region had billed 4.2 million in the quarter, and the returns report, joined with sales, said 6.8 million. Nobody had sold more; the second query joined sales with returns by product and store before grouping, and each sale was repeated as many times as that product had returns in that store.

The error was not in the data but in the mental model. Nobody had declared what one row of each table represented, so nobody knew which joins were safe. Hugo proposed starting there: define the grain of each fact table and combine them only through shared dimensions.

## The concept

### Why the star schema still matters

Operational (OLTP) databases are normalized to avoid write anomalies. For analytics, that design forces long chains of expensive, brittle joins. **Kimball dimensional modeling** solves it with a **star schema**: a central **fact** table with measurable events surrounded by denormalized **dimension** tables that provide business context.

| Feature | Fact table (`fct_`) | Dimension table (`dim_`) |
|---|---|---|
| **Purpose** | Record events or measurements | Describe the who, what, where and when |
| **Key columns** | Foreign surrogate keys and metrics | Surrogate key (`_sk`), natural key and attributes |
| **Typical volume** | Millions of narrow rows | Hundreds to millions of wide rows |
| **Change** | Grows with every event | Changes when attributes are updated |

Unlike the snowflake schema, which normalizes dimensions again, the star keeps a single `JOIN` hop between facts and each dimension. The SQL is simpler and the risk of multiplying rows is lower.

### Defining the grain and classifying metrics

The **grain** states in one exact sentence what a fact row represents: *one line item within an order*, never something vague like *sales*. Every metric must match that grain. Storing the order shipping cost in a line-grain table makes `SUM(shipping_cost)` count the same shipment once per item in the order.

When aggregating, distinguish three kinds of metrics:

- **Additive:** can be summed across any dimension (`units`, `net_amount`).
- **Semi-additive:** can be summed across stores or accounts, but not over time (`daily_balance`, `stock`).
- **Non-additive:** ratios and percentages (`margin_pct`); never average precomputed percentages: sum numerator and denominator and divide at the end.

### Conformed dimensions and surrogate keys

A **conformed dimension** (`dim_products`, `dim_stores`, `dim_date`) is shared across business processes such as sales, returns and inventory, so reports from different areas reconcile. Its **surrogate keys**, sequential integers or deterministic *hashes*, insulate the *warehouse* from recycled ERP identifiers and make it possible to keep history.

### The fan-out trap and the safe cross

**Fan-out** happens when a join multiplies rows because the right side is not unique for the join key. The typical case is joining two fact tables of different grain. The safe pattern, called *drill-across*, pre-aggregates each fact table to the common grain of the conformed dimensions and joins at the end.

## Worked example

Hugo declared the grains: `hechos_ventas` has one row per *receipt* line and `hechos_devoluciones` one row per returned item. Counting rows confirmed the problem: after the direct `JOIN`, 1.2 million sales lines became 1.9 million.

```sql
WITH ventas AS (
  SELECT t.region, p.categoria, SUM(v.importe_neto) AS ingresos_brutos
  FROM hechos_ventas v
  JOIN dim_tiendas t   ON t.tienda_sk   = v.tienda_sk
  JOIN dim_productos p ON p.producto_sk = v.producto_sk
  GROUP BY t.region, p.categoria
),
devoluciones AS (
  SELECT t.region, p.categoria, SUM(d.importe) AS importe_devuelto
  FROM hechos_devoluciones d
  JOIN dim_tiendas t   ON t.tienda_sk   = d.tienda_sk
  JOIN dim_productos p ON p.producto_sk = d.producto_sk
  GROUP BY t.region, p.categoria
)
SELECT v.region, v.categoria, v.ingresos_brutos,
       COALESCE(d.importe_devuelto, 0) AS importe_devuelto
FROM ventas v
LEFT JOIN devoluciones d
  ON d.region = v.region AND d.categoria = v.categoria;
```

With drill-across, the north region went back to 4.2 million gross and 0.3 million returned. Hugo added a check to the process: the fact row count must be the same before and after joining dimensions. Hugo also found that regional margin was computed by averaging store margins and changed it to total margin over total sales.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Joining two fact tables before grouping | Silently inflated amounts | Pre-aggregate each and join at the common grain |
| Not declaring the grain | Nobody knows which joins are safe | One grain sentence per fact table |
| Order metrics in a line-level table | Sums repeated per item | Each metric in the table of its grain |
| Averaging percentages | Incorrectly weighted results | Sum numerator and denominator |
| Using ERP identifiers as keys | History breaks when identifiers are recycled | Surrogate keys in dimensions |

## Professional judgment

Before writing a query, ask what the grain of each table is and whether the join preserves it. If you cannot answer, the resulting figure is not reliable, however reasonable it looks.

Invest in conformed dimensions: they are what lets finance, sales and operations talk about the same numbers. And distrust any report you cannot reconcile with another that uses the same dimensions.

## Checklist

- [ ] Every fact table has its grain stated in one sentence.
- [ ] Metrics live in the table of their grain.
- [ ] I distinguish additive, semi-additive and non-additive metrics.
- [ ] Shared dimensions are conformed and use surrogate keys.
- [ ] I never join two fact tables directly.
- [ ] I check that the fact row count does not change when joining dimensions.

:::callout[Key idea]{type="key"}
The grain rules. After joining a fact table with its dimensions, its row count must be identical; if it grows, there is fan-out. To combine processes, pre-aggregate each fact table to the common grain and join at the end.
:::
