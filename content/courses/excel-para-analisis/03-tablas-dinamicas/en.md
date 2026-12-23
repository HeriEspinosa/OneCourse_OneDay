---
title: PivotTables
slug: pivottables
objective: Summarize thousands of rows with a PivotTable and calculate the same aggregation by hand to validate the result.
minutes: 50
---

## The real-world situation

Lorena, operations lead at a retail chain, has 20,000 rows of the year's sales and a meeting in an hour. The questions will be how much each region sold per month and which channel weighs the most. Lorena tried writing a formula for each combination and got lost after a few columns. A colleague shared a PivotTable built the previous week, but the numbers did not match the system: nobody had refreshed it, the "North" region appeared twice because some rows said "north ", and the amount column showed counts instead of sums.

## The concept

A **PivotTable** (Insert → PivotTable) summarizes data by dragging fields into four areas:

| Area | What it does | Example |
|---|---|---|
| **Rows** | One group per distinct value | Region |
| **Columns** | Opens each group into columns | Month |
| **Values** | What gets aggregated: sum, count, average… | Sum of Amount |
| **Filters** | Limits the data for the whole table | Channel = Web |

Under the hood, it does the same as a SQL `GROUP BY`: it groups by the **exact** values in rows and columns and applies an aggregation function to each group. Combinations with no data appear blank, not as zero.

**Good practices:**

- **The source must be a Table** (`Ctrl+T`), so new rows are included when you refresh.
- **Refresh.** The PivotTable does not recalculate on its own: right-click → *Refresh* or *Data → Refresh All*.
- **Check the value function.** If the column has blank cells or text, Excel suggests **Count** instead of **Sum**.
- **Group dates** by month, quarter or year from the date field itself.
- **Show Values As** "% of Grand Total" or "% of Row Total" answers relative-weight questions without extra formulas.
- **Slicers** let people filter with buttons, which is useful in reports for others.

In Microsoft 365, the `GROUPBY` and `PIVOTBY` functions, generally available since late 2024, produce similar aggregations with formulas that recalculate automatically.

## Worked example

Lorena starts from scratch in 15 minutes:

1. **Normalize** the region in the source Table with a column `=PROPER(TRIM([@Region]))`, so "north " and "North" group together.
2. **Create** the PivotTable from the `Sales` Table: Region in Rows, Date grouped by month in Columns and Sum of Amount in Values.
3. **Check** that the value field says "Sum of Amount" and not "Count of Amount."
4. **Add** a second table with Channel in Rows and "% of Grand Total" to see each channel's weight.
5. **Validate** before presenting: the grand total matches `=SUM(Sales[Amount])`, and the North-March cell matches `=SUMIFS(Sales[Amount], Sales[Region], "North", Sales[Month], "Mar")`.

In the meeting, someone asks about the Web channel in the South region: Lorena answers in seconds by dragging Channel into Filters.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Not refreshing after the data changes | Old numbers get presented | Always refresh before presenting |
| A fixed range as the source instead of a Table | New rows are left out | Create the PivotTable from a Table |
| Unnormalized text ("North" and "north ") | The same group appears several times | Clean and normalize text at the source |
| Count instead of sum | The report shows row counts, not amounts | Check the function of each value field |
| Typing over the PivotTable | It is lost on refresh and undermines trust | Do extra calculations outside the table |
| Presenting without validating | A data error reaches leadership | Check the total and one cell with formulas |

## Professional judgment

A sound analyst understands what a PivotTable calculates, not just how to drag a field. They know it groups by exact values, so they clean text first; they know it does not refresh on its own, so they refresh before every presentation; and they know the default function may be a count. They always validate the total and at least one cell with an independent formula. They choose a PivotTable for quick exploration and interactive reports, and `GROUPBY` and `PIVOTBY` when they need results that recalculate on their own inside a model. When the report goes to other people, they add slicers for the filters that matter, label every value field with a clear name instead of "Sum of Amount" and note the data cutoff date next to the table.

## Checklist

- [ ] The source is a Table with normalized text.
- [ ] I checked that value fields use the right function.
- [ ] I grouped dates by the period I need.
- [ ] I refreshed the PivotTable before presenting.
- [ ] The grand total matches the sum of the source column.
- [ ] I validated at least one cell with `SUMIFS`.
- [ ] Extra calculations are outside the PivotTable.

:::callout[Key idea]{type="key"}
A PivotTable groups by exact values and applies an aggregation to each group, like a GROUP BY. Normalize the data first, refresh before presenting, check that it sums rather than counts and validate the total with an independent formula.
:::
