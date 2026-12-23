---
title: groupby, merge and pivot_table
slug: groupby-merge-and-pivot-table
objective: Summarize and combine tables with groupby, named aggregations, validated merge and pivot_table.
minutes: 50
---

## The real-world situation

Clara, an analyst at a beverage distributor, prepares the sales report by customer segment. Clara joins the orders table with the customers table, groups by segment and gets a total of €4.9 million. The real order total is €3.2 million. After checking, Clara discovers that the customers table had 140 repeated customers because the CRM stores one row for every change of address. The `merge` silently multiplied those customers' orders, and the report overstated the weight of the hospitality segment by 50%. Leadership had already started reassigning sales reps based on that figure.

## The concept

**Split, apply, combine.** `groupby` does in pandas what `GROUP BY` does in SQL or a PivotTable in Excel: it **splits** rows into groups, **applies** a function to each group and **combines** the results.

```python
summary = (
    sales
    .groupby("region", as_index=False)
    .agg(
        orders=("order_id", "count"),
        customers=("customer_id", "nunique"),
        total=("amount", "sum"),
        avg_ticket=("amount", "mean"),
    )
    .sort_values("total", ascending=False)
)
```

**Named aggregations** (`new_column=("column", "function")`) produce clear columns, ready for a report. Common functions: `sum`, `mean`, `median`, `count` (counts non-null values), `size` (counts rows), `nunique` (distinct values), `min` and `max`. To add a group figure to each row without reducing the table, use `transform`: `sales["share_of_region"] = sales["amount"] / sales.groupby("region")["amount"].transform("sum")`.

**Combining tables with merge:**

```python
enriched = sales.merge(customers, on="customer_id", how="left", validate="many_to_one")
```

| `how` | Result |
|---|---|
| `inner` | Only rows with a match in both tables |
| `left` | Every row from the left; without a match, new columns are `NaN` |
| `outer` | Every row from both |
| `left_anti` (pandas 3) | Left rows **without** a match on the right |

`validate="many_to_one"` checks that each `customer_id` appears **only once** in `customers` and raises an error otherwise. With `indicator=True`, pandas adds the `_merge` column, which shows whether each row came from both tables or only one.

**Relationship types.** Before joining, ask how many rows in each table correspond to one row in the other. In a **one-to-one** relationship (`one_to_one`), each key appears once on both sides. In **many-to-one** (`many_to_one`), the fact table, such as orders, repeats the key, and the lookup table, such as customers, does not. In **many-to-many**, both tables repeat the key, and the result multiplies rows: it almost always means a prior aggregation is missing or the wrong key was chosen. Declaring the relationship with `validate` turns that question into an automatic check.

**pivot_table, the PivotTable in code:**

```python
sales.pivot_table(index="region", columns="month", values="amount",
                  aggfunc="sum", fill_value=0, margins=True)
```

Rows, columns, values and function: the same areas as an Excel PivotTable, but reproducible and versionable. With `margins=True` it adds row and column totals.

**New in pandas 3:** when grouping by a categorical column, `observed=True` is now the default, so only categories that have data appear.

## Worked example

Clara rebuilds the report, protecting each step:

```python
source_total = orders["amount"].sum()               # 3,214,560.00

customers["customer_id"].duplicated().sum()         # 140 repeated customers
unique_customers = (customers.sort_values("signup_date")
                    .drop_duplicates("customer_id", keep="last"))

enriched = orders.merge(unique_customers, on="customer_id",
                        how="left", validate="many_to_one", indicator=True)
assert len(enriched) == len(orders)                 # the left join adds no rows
print(enriched["_merge"].value_counts())            # 62 orders with no CRM customer

by_segment = (enriched
              .fillna({"segment": "No segment"})
              .groupby("segment", as_index=False)
              .agg(total=("amount", "sum"), orders=("order_id", "count")))
assert round(by_segment["total"].sum(), 2) == round(source_total, 2)
```

The two `assert` checks stop the script if the `merge` duplicates rows or the total does not match. Clara keeps the latest version of each customer, reports the 62 orders without a customer instead of hiding them, and the hospitality share drops from 41% to 27%. Leadership postpones reassigning sales reps until the corrected figures have been reviewed.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| `merge` without `validate` on duplicated keys | Multiplied rows and inflated totals | `validate="many_to_one"` and deduplicate first |
| Using `inner` without thinking | Orders without a CRM customer disappear | `left` with `indicator=True` and review `_merge` |
| Confusing `count` with `size` | Different counts when there are nulls | `size` for rows, `count` for non-null values |
| Averaging group averages | An incorrectly weighted result | Recompute from the detail data |
| Keys with different types (`"0012"` vs `12`) | The `merge` finds no matches | Unify the key type before joining |
| Not comparing the final total with the source | Invisible errors until someone decides based on them | `assert` on the total after each step |

## Professional judgment

Every `merge` is a hypothesis about how two tables relate: "each order has a single customer." A professional **declares** it with `validate` instead of assuming it. After each join or aggregation, they **compare totals and row counts** with the source data and leave those checks in the code so they also run next month. Rows that find no match are information: orders without a customer may reveal a CRM problem more important than the report itself. And when a summary repeats every month, `to_csv` or `to_excel` delivers it to the business team, and the same script regenerates it with new data in seconds. When a summary will feed other reports, they also document which table is the source of truth for each column, so nobody joins the same data twice by mistake.

## Checklist

- [ ] I used named aggregations to get clear columns.
- [ ] I checked that the lookup table's key has no duplicates.
- [ ] I declared the expected relationship with `validate` on every `merge`.
- [ ] I reviewed unmatched rows with `indicator=True`.
- [ ] I compared the row count and total with the source data.
- [ ] I unified the key types before joining.

:::callout[Key idea]{type="key"}
Every merge is a hypothesis about the data: declare it with `validate`, review what finds no match and check that the final total matches the source.
:::
