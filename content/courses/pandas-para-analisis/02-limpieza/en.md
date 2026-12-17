---
title: Data cleaning
slug: data-cleaning
objective: Clean a dataset by handling missing values, wrong types, inconsistent text and duplicates in a reproducible order.
minutes: 50
---

## 80% of the work

Real data arrives dirty: amounts written as text ("1,200.75"), regions with different spacing and casing (" north ", "SOUTH"), empty cells and orders repeated because an export ran twice. Analyzing without cleaning produces wrong totals with complete confidence.

## The pandas tools

| Problem | pandas |
|---|---|
| Detect missing values | `df.isna().sum()` counts nulls per column |
| Drop or fill missing values | `dropna(subset=["amount"])` · `fillna({"region": "Unknown"})` |
| Text to number | `pd.to_numeric(df["amount"].str.replace(",", ""), errors="coerce")`: whatever cannot be converted becomes `NaN` |
| Text to date | `pd.to_datetime(df["date"], format="%Y-%m-%d", errors="coerce")` |
| Normalize text | `df["region"].str.strip().str.title()` |
| Duplicates | `df.drop_duplicates(subset=["order_id"], keep="first")` |

## Order matters

A cleaning flow is a **recipe**: each step depends on the previous one and must be repeatable with tomorrow's data.

```python
clean = (
    raw
    .assign(amount=lambda d: pd.to_numeric(d["amount"].str.replace(",", ""), errors="coerce"))
    .dropna(subset=["amount"])
    .drop_duplicates(subset=["order_id"], keep="first")
    .assign(region=lambda d: d["region"].str.strip().str.title().replace("", pd.NA).fillna("Unknown"))
)
```

If you drop duplicates **before** discarding invalid amounts, you may keep an order's bad copy and throw away the good one. That is why unusable rows are discarded first and deduplication comes afterwards.

## Good practices

- **Never overwrite the original file:** cleaning is code you run again.
- **Count what you discard:** if 3,000 of 10,000 rows are removed, that is a finding to report, not a detail.
- **Decide with the business** what a missing value means: zero, unknown or an error?

In the practice you will write that same recipe in plain Python: that way you see exactly what each pandas step does.

:::callout[Chained methods read like a recipe]{type="tip"}
`assign`, `dropna`, `drop_duplicates` and `pipe` let you write cleaning as a chain of steps, without intermediate variables or in-place modifications, and they fit Copy-on-Write.
:::
