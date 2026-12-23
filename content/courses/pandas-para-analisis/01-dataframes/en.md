---
title: DataFrames, selection and filters
slug: dataframes-selection-and-filters
objective: Use loc, iloc and boolean masks to select and filter DataFrame rows and columns, respecting pandas 3 Copy-on-Write.
minutes: 50
---

## The real-world situation

Marta, an analyst at a hardware store chain, receives a CSV with 1.2 million sales every Monday and opens it in Excel, which takes minutes to load and sometimes crashes. Marta's manager asks for sales above €1,000 in the North and South regions for the last quarter, with VAT calculated. Marta decides to try pandas. The first script "works," but the report says there are no negative amounts when there are: Marta had tried to fix them with a chained assignment that, in pandas 3, modifies nothing. The mistake produces no clear message, and the report reaches leadership with wrong data.

## The concept

**pandas** is Python's standard library for tabular data. The current version is **3.1** (October 2026). Its two building blocks are:

- **Series:** a column with an index.
- **DataFrame:** a table of named columns, each with its own type (`int64`, `float64`, `str`, `datetime64`…).

```python
import pandas as pd

sales = pd.read_csv("sales.csv", parse_dates=["date"])
sales.head()       # first rows
sales.info()       # columns, types and non-null values
sales.describe()   # statistics for numeric columns
sales.shape        # (rows, columns)
```

**Selecting:**

| You want… | Code |
|---|---|
| One column (Series) | `sales["amount"]` |
| Several columns | `sales[["region", "amount"]]` |
| Rows and columns **by label** | `sales.loc[0:9, ["region", "amount"]]` (includes 9) |
| Rows and columns **by position** | `sales.iloc[0:10, 0:3]` (excludes 10, like Python) |

**Filtering with boolean masks.** A mask is a Series of `True` and `False`, one per row:

```python
big_north = sales[(sales["region"] == "North") & (sales["amount"] > 1000)]
```

- Masks combine with `&` (and), `|` (or) and `~` (not), **never** with `and` or `or`, and each condition goes **in parentheses**.
- `sales["region"].isin(["North", "South"])` filters by a list of values.
- `sales.query("amount > 1000 and region == 'North'")` is a readable alternative.
- `sales["date"].between("2026-07-01", "2026-09-30")` filters a range, with both ends included.

**What changed in pandas 3 (January 2026) and 3.1:**

- **Copy-on-Write is the only mode.** Every selection behaves as a copy, so the chained assignment `sales[sales["amount"] < 0]["amount"] = 0` **does not modify** `sales`. The right way is a single operation with `loc`: `sales.loc[sales["amount"] < 0, "amount"] = 0`.
- **Dedicated text type:** text columns are inferred as `str` instead of `object`. Code that found text columns by checking `dtype == object` stops working.
- **Expressions with `pd.col()`:** they replace many `lambda` functions. `sales.assign(with_vat=pd.col("amount") * 1.21)` is equivalent to `sales.assign(with_vat=lambda d: d["amount"] * 1.21)`.
- **`DataFrame.select` (3.1):** picks and computes columns in a single call: `sales.select("region", "amount", with_vat=pd.col("amount") * 1.21)`.
- **`inplace` on its way out (3.1):** methods such as `dropna`, `drop_duplicates` or `sort_values` warn if you use `inplace=True`. Reassign the result: `sales = sales.dropna()`.

## Worked example

Marta rewrites the script step by step:

```python
sales = pd.read_csv("sales.csv", parse_dates=["date"])
sales.info()                                   # 1,200,000 rows, amount float64

sales.loc[sales["amount"] < 0, "amount"] = 0   # 1. fix in a single operation

in_quarter = sales["date"].between("2026-07-01", "2026-09-30")
in_region = sales["region"].isin(["North", "South"])
is_big = sales["amount"] > 1000
print(is_big.sum())                            # 2. how many big sales: 18,432

report = (
    sales[in_quarter & in_region & is_big]     # 3. combine the masks
    .select("date", "region", "product", "amount",
            with_vat=pd.col("amount") * 1.21)  # 4. vectorized calculation
    .sort_values("amount", ascending=False)
)
print(len(report))                             # 5. check the size: 4,107 rows
```

Each mask has a name that explains the business rule, can be counted with `.sum()` and can be reused. The VAT calculation works on the whole column: across a million rows it takes milliseconds, while a loop with `iterrows()` would take minutes. Before delivering, Marta checks that `report["amount"].min()` is above 1000 and that only the two requested regions appear.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Chained assignment `df[m]["col"] = x` | In pandas 3 it does not modify the original DataFrame | `df.loc[m, "col"] = x` |
| Combining masks with `and` / `or` | `ValueError: The truth value of a Series is ambiguous` | `&`, `\|` and `~` with parentheses |
| Forgetting parentheses around each condition | `&` precedence produces wrong comparisons | `(cond1) & (cond2)` |
| Confusing `loc` and `iloc` | A row at the edges is lost or duplicated | `loc` by label (includes the end), `iloc` by position |
| Looping over rows with `iterrows()` | Scripts hundreds of times slower | Vectorized operations on columns |
| Detecting text with `dtype == object` | Fails in pandas 3, where text is `str` | `pd.api.types.is_string_dtype(col)` |

## Professional judgment

A professional analyst **inspects before filtering**: `info()`, `shape` and `describe()` reveal wrong types, nulls and extreme values before they contaminate a report. They **name their masks**, because each one is a business rule someone will review. They check the **size of the result** after each filter: a report with zero rows, or with every row, usually signals a type error, such as comparing a date with a mistyped string. And to migrate old code to pandas 3, they follow the project's own advice: move to 2.3 first, clear every warning and only then upgrade. When a file does not fit comfortably in memory, read only the columns you need with `usecols` instead of loading it whole. Finally, they keep the selection code short and readable, because the next person to maintain it will need to understand each business rule at a glance.

## Checklist

- [ ] I inspected the data with `info()`, `shape` and `describe()` before filtering.
- [ ] I combined conditions with `&`, `|` and `~`, each in parentheses.
- [ ] I modified values with `loc` in a single operation, without chained assignments.
- [ ] I named the masks that represent business rules.
- [ ] I used vectorized operations instead of looping over rows.
- [ ] I checked the row count and the extreme values of the result.

:::callout[Key idea]{type="key"}
In pandas 3, every selection is a copy: modify with `loc` in a single operation, filter with named masks and always check the size of the result.
:::
