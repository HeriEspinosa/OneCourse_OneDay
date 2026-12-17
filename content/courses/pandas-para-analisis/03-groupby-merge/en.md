---
title: groupby, merge and pivot_table
slug: groupby-merge-and-pivot-table
objective: Summarize and combine tables with groupby, named aggregations, validated merge and pivot_table.
minutes: 45
---

## Split, apply, combine

`groupby` does in pandas what `GROUP BY` does in SQL or a PivotTable in Excel: it **splits** rows into groups, **applies** a function to each group and **combines** the results.

```python
summary = (
    sales
    .groupby("region", as_index=False)
    .agg(
        orders=("order_id", "count"),
        total=("amount", "sum"),
        avg_ticket=("amount", "mean"),
    )
    .sort_values("total", ascending=False)
)
```

**Named aggregations** (`new_column=("column", "function")`) produce clear columns, ready for a report. Common functions: `sum`, `mean`, `median`, `count` (counts non-null values), `size` (counts rows), `nunique` (distinct values), `min` and `max`.

## Combining tables: merge

```python
enriched = sales.merge(
    customers, on="customer_id", how="left", validate="many_to_one"
)
```

| `how` | Result |
|---|---|
| `inner` | Only rows matched in both tables |
| `left` | Every row from the left; without a match, new columns are `NaN` |
| `outer` | Every row from both |

`validate="many_to_one"` checks that each `customer_id` appears **only once** in `customers`. If there are duplicate customers, an unvalidated merge silently **multiplies rows** and totals come out inflated, one of the most frequent analysis bugs. After a valid `left` merge, the row count must equal the left table's.

## pivot_table: the PivotTable in code

```python
sales.pivot_table(index="region", columns="month", values="amount",
                  aggfunc="sum", fill_value=0)
```

Rows, columns, values and function: exactly the areas of an Excel PivotTable, but reproducible and versionable. Add `margins=True` to get row and column totals, and remember that combinations with no data appear as `NaN` unless you set `fill_value`.

When the summary is ready, `to_csv` or `to_excel` hands it to the business team, and the same script regenerates it next quarter with new data in seconds.

:::callout[Check the totals]{type="tip"}
After every `merge` or `groupby`, compare the total with the source data (`sales["amount"].sum()`). If it does not match, something was duplicated or lost along the way.
:::
