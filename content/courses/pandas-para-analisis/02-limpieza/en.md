---
title: Data cleaning
slug: data-cleaning
objective: Clean a dataset by handling missing values, wrong types, inconsistent text and duplicates in a reproducible order.
minutes: 50
---

## The real-world situation

Iván, an analyst at an online sporting goods store, presents the monthly close: €1.84 million in sales. Finance, for the same period, gets €1.61 million. After an afternoon of checking, the causes appear: the system exported the 14th twice, so there are repeated orders; some amounts arrived as text with thousands commas ("1,200.75"), and the sum treated them inconsistently; and the region is written six different ways (" north ", "NORTH", "North"…), so the regional report splits sales into groups that do not exist. Nobody got the sum wrong: the mistake was not cleaning before summing.

## The concept

Real data arrives messy, and cleaning usually takes most of an analysis's time. The basic pandas tools are:

| Problem | pandas |
|---|---|
| Detect missing values | `df.isna().sum()` counts nulls per column |
| Drop or fill missing values | `dropna(subset=["amount"])` · `fillna({"region": "Unknown"})` |
| Text to number | `pd.to_numeric(col, errors="coerce")`: anything that cannot be converted becomes `NaN` |
| Text to date | `pd.to_datetime(col, format="%Y-%m-%d", errors="coerce")` |
| Normalize text | `col.str.strip().str.title()` |
| Duplicates | `df.drop_duplicates(subset=["order_id"], keep="first")` |
| Out-of-range values | `df[df["amount"].between(0, 50_000)]` |

**Cleaning is a recipe.** Each step depends on the previous one and must be repeatable with tomorrow's data. That is why it is written as a method chain that starts from the original file and never modifies it:

```python
clean = (
    raw
    .assign(amount=lambda d: pd.to_numeric(
        d["amount"].astype("str").str.strip().str.replace(",", ""), errors="coerce"))
    .dropna(subset=["amount"])
    .drop_duplicates(subset=["order_id"], keep="first")
    .assign(region=lambda d: d["region"].str.strip().str.title()
            .replace("", pd.NA).fillna("Unknown"))
)
```

**Order matters.** If you remove duplicates **before** discarding invalid amounts, you can keep the bad copy of an order and throw away the good one. That is why unusable rows are discarded first and deduplication comes after.

**Missing does not always mean zero.** An empty amount may be a free sale, an export error or data not yet available. Filling it with zero changes totals and averages; dropping it changes the order count. The decision is a business one, not a technical one, and it must be written down.

**In pandas 3**, text columns are of type `str`, and their missing values are always `NaN`. Also, `inplace=True` is on its way out: reassign the result instead of modifying in place.

## Worked example

Iván rewrites the cleaning as a recipe and **counts what each step does**:

```python
raw = pd.read_csv("sales_march.csv", dtype={"amount": "str"})
print(len(raw))                                 # 52,310 rows

step1 = raw.assign(amount=lambda d: pd.to_numeric(
    d["amount"].str.strip().str.replace(",", ""), errors="coerce"))
print(step1["amount"].isna().sum())             # 214 invalid amounts

step2 = step1.dropna(subset=["amount"])
step3 = step2.drop_duplicates(subset=["order_id"], keep="first")
print(len(step2) - len(step3))                  # 3,870 duplicates from the 14th

clean = step3.assign(region=lambda d: d["region"].str.strip().str.title()
                     .replace("", pd.NA).fillna("Unknown"))
print(clean["region"].value_counts())           # 4 regions + Unknown (37 rows)
print(round(clean["amount"].sum(), 2))          # 1,612,480.35
```

The total now matches finance's. Iván delivers the report with a note: "214 rows with unreadable amounts and 3,870 orders duplicated by a double export were discarded; 37 sales have no region." Reading the amount as text with `dtype={"amount": "str"}` prevents pandas from guessing different types depending on the file.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Cleaning by hand in Excel and saving over the file | The process cannot be repeated or reviewed | A recipe in code that starts from the original |
| Deduplicating before discarding invalid rows | The bad copy of an order is kept | `dropna` first, then `drop_duplicates` |
| `fillna(0)` on every amount | Distorted totals and averages | Decide with the business what missing means |
| `drop_duplicates()` without `subset` | Only removes rows identical in every column | Deduplicate by the business key |
| Dropping rows without counting them | Information is lost without anyone knowing | Record how many rows each step removes |
| `errors="ignore"` when converting | The column stays as text | `errors="coerce"` and review the `NaN` values |

## Professional judgment

A good analyst treats cleaning as part of the result, not a formality. They **never overwrite the original**: cleaning is code that runs again every month. They **count what they discard**: if 3,000 of 10,000 rows are removed, that is a finding to report, not a detail. They **decide with the business** what a missing value means and put it in writing. And they **validate against an external reference**: comparing the clean total with finance's figure or the source system is the cheapest and most effective proof that the recipe works. If a cleaning rule repeats across several reports, turn it into a tested function so every team cleans the same way. Finally, they keep a short cleaning log with the date, the rows removed and the reason, because months later it is the only way to explain why two reports disagree.

## Checklist

- [ ] I reviewed missing values, types and distinct values in each column before cleaning.
- [ ] I wrote the cleaning as a recipe that starts from the original file.
- [ ] I discarded unusable rows before deduplicating.
- [ ] I deduplicated by the business key, not by the whole row.
- [ ] I agreed with the business on what each missing value means.
- [ ] I counted the rows each step removes and reported it.
- [ ] I compared the clean total with an external reference.

In the practice, you will write this same recipe in plain Python, so you can see exactly what each pandas step does.

:::callout[Key idea]{type="key"}
Cleaning is a reproducible recipe: discard what is unusable, deduplicate by the business key, count what you remove and validate the total against an external reference.
:::
