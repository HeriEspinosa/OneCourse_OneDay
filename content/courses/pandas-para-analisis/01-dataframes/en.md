---
title: DataFrames, selection and filters
slug: dataframes-selection-and-filters
objective: Filter rows and columns of a DataFrame with loc, iloc and boolean masks, respecting pandas 3 Copy-on-Write.
minutes: 40
---

## A programmable spreadsheet

**pandas** is Python's standard library for tabular data. Its two pieces:

- **Series:** a column with an index.
- **DataFrame:** a table of named columns, each with a type (`int64`, `float64`, `str`, `datetime64`…).

```python
import pandas as pd

sales = pd.read_csv("sales.csv", parse_dates=["date"])
sales.head()       # first rows
sales.info()       # columns, types and non-null counts
sales.describe()   # statistics of the numeric columns
```

## Selecting

| You want… | Code |
|---|---|
| One column (Series) | `sales["amount"]` |
| Several columns | `sales[["region", "amount"]]` |
| Rows and columns **by label** | `sales.loc[0:9, ["region", "amount"]]` (includes 9) |
| Rows and columns **by position** | `sales.iloc[0:10, 0:3]` (excludes 10, like Python) |

## Filtering with boolean masks

```python
big_north = sales[(sales["region"] == "North") & (sales["amount"] > 1000)]
```

- They combine with `&` (and), `|` (or) and `~` (not), **never** with `and` or `or`, and each condition goes **in parentheses**.
- `sales["region"].isin(["North", "South"])` filters by a list of values.
- `sales.query("amount > 1000 and region == 'North'")` is a readable alternative.

A mask is just a Series of `True` and `False` values, one per row. You can store it in a variable with a meaningful name (`is_big = sales["amount"] > 1000`), count it with `is_big.sum()` or reuse it in several filters.

## What changed in pandas 3.0 (January 2026)

- **Copy-on-Write is the only mode.** Every selection behaves like a copy, so the chained assignment `sales[sales["amount"] < 0]["amount"] = 0` **does not modify** `sales`. The right way is a single operation with `loc`:
  ```python
  sales.loc[sales["amount"] < 0, "amount"] = 0
  ```
- **Dedicated text type:** text columns are inferred as `str` instead of `object`. Code that found text columns by checking `dtype == object` stops working.

To migrate, the pandas team recommends moving to 2.3 first and removing every warning.

:::callout[Vectorize, do not loop]{type="tip"}
`sales["amount"] * 1.21` operates on the whole column in optimized code. A `for` loop with `iterrows()` over a million rows can be hundreds of times slower.
:::
