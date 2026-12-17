---
title: PivotTables
slug: pivottables
objective: Summarize thousands of rows with a PivotTable and calculate the same aggregation by hand to validate the result.
minutes: 45
---

## Answering questions in seconds

"How much did we sell by region and month?" With 20,000 rows, writing formulas for each combination is slow and fragile. A **PivotTable** (Insert → PivotTable) summarizes the data by dragging fields into four areas:

| Area | What it does | Example |
|---|---|---|
| **Rows** | One group per distinct value | Region |
| **Columns** | Splits each group into columns | Month |
| **Values** | What gets aggregated: sum, count, average… | Sum of Amount |
| **Filters** | Limits the data of the whole table | Channel = Web |

Under the hood it does the same as a SQL `GROUP BY`: it groups by the row and column values and applies an aggregate function to each group.

## Good practices

- **The source must be a Table** (`Ctrl+T`). That way, when you add new rows, a refresh is enough.
- **Refresh.** A PivotTable does **not** recalculate by itself when the data changes: right-click → *Refresh*, or *Data → Refresh All*.
- **Check the values function.** If the column has blank cells or text, Excel suggests **Count** instead of **Sum**; a report with counts instead of amounts is a classic mistake.
- **Group dates** by month, quarter or year from the date field itself.
- **Show values as** "% of grand total" or "% of row total" answers relative-weight questions without extra formulas.
- In Microsoft 365, the `GROUPBY` and `PIVOTBY` functions perform similar aggregations through formulas that recalculate on their own.

## Validate before presenting

A good analyst checks that the grand total matches `=SUM(Sales[Amount])` and verifies one specific cell by hand with `SUMIFS`. If it does not match, the usual culprit is a mistyped value ("North" and "north ") or rows outside the source range.

In the practice you will program the aggregation a PivotTable performs, to understand exactly what it calculates.

:::callout[Clean data, reliable summary]{type="tip"}
A PivotTable groups by the **exact** value: "North", "north" and "North " become three different rows. Normalize the text before summarizing.
:::
