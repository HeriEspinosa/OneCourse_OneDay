---
title: Data cleaning and Power Query
slug: data-cleaning-and-power-query
objective: Detect and fix dirty data in Excel with text functions, validation and Power Query, leaving repeatable, documented steps.
minutes: 50
---

## The real-world situation

Every Monday, Héctor, a purchasing coordinator, receives three files: headquarters purchases exported from the ERP, purchases from two warehouses sent by email and a supplier list maintained by another department. Héctor spends the whole morning cleaning them by hand: removing subtotal rows, splitting the "Supplier - City" column, converting dates that Excel treats as text and deleting duplicates. Last Monday, one step was forgotten, and the purchasing report double-counted a 48,000 USD order. Héctor does not need to work faster; Héctor needs a process that does the same thing every week without relying on memory.

## The concept

Analyses fail more often because of **dirty data** than because of badly written formulas. Before analyzing, the data must be **tidy**:

- **One row per observation** (a sale, an order) and **one column per variable**.
- **No merged cells, subtotals or blank rows** inside the data.
- **One type per column:** dates as dates and numbers as numbers, not as text.
- **Consistent values:** "North" always written the same way, with no spaces or variants.

**Typical problems and how to spot them:**

| Problem | Sign | Fix in Excel |
|---|---|---|
| Extra spaces | Lookups fail with data that "looks the same" | `TRIM` |
| Invisible characters | Text copied from the web or a PDF | `CLEAN` |
| Numbers stored as text | Left-aligned, `SUM` returns 0 | `VALUE` or multiply by 1 |
| Dates stored as text | They cannot be grouped by month | Text to Columns or `DATEVALUE` |
| Several variables in one column | "Supplier - City" | Text to Columns or `TEXTSPLIT` |
| Duplicates | Inflated totals | Count with `COUNTIF` before removing |

**Power Query** (Data → Get Data) is Excel's tool for **cleaning and combining data repeatably**. Each transformation (removing rows, splitting columns, changing types, combining files from a folder, merging tables) is saved as an **applied step**. The following week, with the new files in the same folder, you just press *Refresh All*. The steps are documented, and anyone can review them.

**Data validation** (Data → Data Validation) stops the problem from coming back in: drop-down lists for the region, dates within a range, positive numbers.

## Worked example

Héctor sets up the process in Power Query once:

1. **Source:** a folder where the warehouse files are saved each week. Power Query combines them into one table.
2. **Remove rows** with subtotals by filtering out those containing "Total" in the Order column.
3. **Split column** "Supplier - City" by the " - " delimiter.
4. **Trim and clean** the supplier text; capitalize the region.
5. **Change type:** Date as date (using the source's regional setting), Amount as decimal number.
6. **Append** the headquarters purchases and **merge** with the supplier list by code.
7. **Check duplicates** by order number: 4 turn up, and it emerges that a warehouse resends orders already sent. Héctor removes duplicates by order number and alerts the warehouse.
8. **Load** the result into a Table that feeds the PivotTable.

The following Monday, Héctor copies the files into the folder and presses *Refresh All*: the report is ready in two minutes. As a check, the order total matches the sum of the three source files minus the duplicates found.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Cleaning by hand every week | Steps get forgotten and errors vary | Automate with Power Query |
| Removing duplicates without looking | Legitimate rows get deleted, such as two identical purchases on the same day | Count and inspect before removing |
| Merged cells in the data | They break filters, sorting and PivotTables | Repeat the value on every row |
| Subtotals inside the data | They get summed twice | Calculate totals outside the data |
| Fixing the clean data instead of the source | The error comes back next week | Alert the source team and add validation |
| Changing types without checking the locale | 03/04 is read as March 4 or April 3 | Set the source's regional setting |

## Professional judgment

A sound analyst invests time in cleaning because it determines the quality of the result. If a cleanup repeats, they automate it in Power Query so it is identical every time and documented. They never delete data without understanding why it is there: they count, inspect and decide. They fix things at the source whenever possible, with data validation or by alerting whoever produces the file. And they keep a total check at the end of the process to detect whether anything was lost or duplicated along the way.

## Checklist

- [ ] My data has one row per observation and one column per variable.
- [ ] There are no merged cells, subtotals or blank rows inside the data.
- [ ] Each column has a single, correct data type.
- [ ] I cleaned spaces, invisible characters and text variants.
- [ ] I reviewed duplicates before removing them.
- [ ] Repetitive cleanups are automated in Power Query.
- [ ] I have a total check between the source and the result.

:::callout[Key idea]{type="key"}
Analyses fail more often because of dirty data than because of formulas. Tidy your data (one row per observation, one column per variable, one type per column), review before deleting and automate any recurring cleanup with Power Query.
:::
