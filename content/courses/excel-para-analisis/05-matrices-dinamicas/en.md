---
title: Dynamic arrays and LET
slug: dynamic-arrays-and-let
objective: Build reports that update themselves with FILTER, UNIQUE, SORT and LET, and resolve spill errors.
minutes: 50
---

## The real-world situation

Natalia, a marketing analyst, maintains a weekly report with the ten best-selling products in each region. Every Monday, Natalia copies the data, applies a filter, sorts, copies the result to another sheet and formats it. If someone adds sales late, everything has to be redone. Last week, Natalia copied the wrong region's filter, and the South team worked for three days with the North's list. Natalia wants a report where changing the region in one cell updates everything instantly, with no copying or pasting.

## The concept

In Microsoft 365 and Excel 2021 and later, a formula can return **several values** that **spill** into the neighboring cells. These are **dynamic arrays**:

| Function | What it does |
|---|---|
| `FILTER` | Returns the rows that meet a condition |
| `UNIQUE` | Returns the distinct values of a list |
| `SORT` | Sorts a range by one of its columns |
| `SORTBY` | Sorts a range based on another range |
| `TAKE` | Keeps the first or last rows |
| `SEQUENCE` | Generates a list of numbers |

**How they behave:**

- You write the formula in **one cell**, and the result takes up as many cells as it needs. If the data changes, the size of the result changes on its own.
- If any cell in the spill area is not empty, the **`#SPILL!`** error appears: you must clear the space.
- To refer to the whole result, use the **`#` operator**: if the list starts in `F2`, `F2#` is the entire spilled range, whether it grows or not.
- Conditions are combined by multiplying (AND) or adding (OR): `(Sales[Region]="South")*(Sales[Channel]="Web")`.

**LET** names intermediate results inside a formula, so you do not repeat calculations and the formula stays readable:

```text
=LET(data, FILTER(Sales, Sales[Region]=B1), SORT(data, 4, -1))
```

`GROUPBY` and `PIVOTBY` bring this logic to aggregations: summaries by group that recalculate on their own.

## Worked example

Natalia builds the report on a new sheet. In `B1`, Natalia adds a drop-down list of regions created with data validation from `=UNIQUE(Sales[Region])`.

In `A4`, Natalia writes a single formula:

```text
=LET(
  region, B1,
  rows, Sales[Region]=region,
  summary, GROUPBY(FILTER(Sales[Product], rows), FILTER(Sales[Amount], rows), SUM, 0, 0),
  TAKE(SORT(summary, 2, -1), 10)
)
```

Step by step: `rows` flags the sales for the chosen region; `summary` adds up the amount per product using only those rows, with no headers or totals; finally, the formula sorts by the second column, the amount, from highest to lowest and keeps the first ten. Each LET name can be checked separately by returning it as the final result.

For the top 10 total, Natalia uses `=SUM(INDEX(A4#,,2))`, which sums the second column of the spilled range. Changing `B1` from North to South updates everything. Natalia checks the result against a PivotTable filtered to South: they match.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Copying and pasting filtered results every week | They go stale, and manual errors creep in | Use FILTER and SORT on the source Table |
| Leaving data below a spilling formula | `#SPILL!` appears | Keep free space for the result |
| Referencing the result with a fixed range | When it grows, new rows are left out | Use the `#` operator |
| Repeating the same calculation several times in a formula | It is slow and hard to read | Name the steps with LET |
| Not handling the no-results case | FILTER returns an error when nothing matches | Use its third argument, such as "No sales" |
| Sharing the file with older Excel versions | The formulas do not work | Check the recipient's Excel version |

## Professional judgment

A sound analyst replaces copy-and-paste processes with formulas that update on their own, because every manual step is a chance for error. They keep space free for spilled results, refer to them with `#` and use LET so anyone can read the formula step by step. They handle the no-data case and validate the result against a PivotTable or a known total. Before sharing, they check that recipients use a compatible version. And if an artificial intelligence assistant suggests a complex array formula, they break it down with LET until they understand every step. Finally, they place inputs such as the selected region in a clearly marked cell at the top of the sheet, so anyone using the report knows exactly what to change and what will update.

## Checklist

- [ ] I replaced manual filters and copies with FILTER, SORT and TAKE.
- [ ] There is free space for every spilled result.
- [ ] I refer to results with the `#` operator.
- [ ] Long formulas use LET with clear names.
- [ ] FILTER has a value for the no-results case.
- [ ] I validated the result against a PivotTable or a known total.
- [ ] I checked that recipients have a compatible version.

:::callout[Key idea]{type="key"}
Dynamic arrays turn a manual filter, sort and copy process into a single formula that updates itself. Keep space for the spill, use `#` to refer to the result and LET to keep the formula readable.
:::
