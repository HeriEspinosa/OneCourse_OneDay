---
title: References and conditional functions
slug: references-and-conditional-functions
objective: Write formulas with relative, absolute and mixed references, and sum or count with several conditions.
minutes: 50
---

## The real-world situation

Carla, a sales analyst, built a sheet with the tax on each sale: Carla typed `=C2*F1` in the first row and dragged it down to row 3,000. From the second row on, every result came out as zero, because the formula looked for the rate in `F2`, `F3`, `F4`… empty cells. On top of that, someone had typed a number over one of the formulas, and the total did not match the accounting system. Now the sales manager wants the North region's sales since March 1 for tomorrow's committee. Carla needs formulas that can be copied without breaking and that answer questions with several conditions.

## The concept

Excel's power lies in writing **one** formula and copying it to hundreds of rows. When you copy it, references change according to their type:

| Reference | Copying down | Copying right | Typical use |
|---|---|---|---|
| `B2` relative | `B3`, `B4`… | `C2`, `D2`… | Each row's value |
| `$B$2` absolute | Does not change | Does not change | A fixed rate or exchange rate |
| `$B2` mixed | `$B3` | `$B2` | Fixed column, variable row |
| `B$2` mixed | `B$2` | `C$2` | Fixed row, variable column |

Pressing **F4** on a reference cycles through the four types. The tax on each sale is `=C2*$F$1`: when you copy it, `C2` moves and the rate in `F1` stays put. A more readable alternative is to give the cell a **name** (for example, `TaxRate`) and write `=C2*TaxRate`.

**Conditional functions.** They answer questions with several conditions without filtering by hand:

| Function | What it does |
|---|---|
| `SUMIFS` | Sums a range if **all** conditions are met |
| `COUNTIFS` | Counts the rows that meet all conditions |
| `AVERAGEIFS` | Average with conditions |

The first argument of `SUMIFS` is the **range to sum**, followed by *criteria range, criterion* pairs. Operators go in quotes and are joined with `&` when the value is in a cell.

**Excel Tables.** Turn your data into a **Table** (`Ctrl+T`): formulas use readable names such as `Sales[Amount]`, and the range grows automatically when you add rows. The argument separator depends on regional settings: with a decimal comma (Spain and much of Latin America), Excel uses a **semicolon**; in English settings, a comma.

## Worked example

Carla turns the data into a Table named `Sales` and fixes the tax with `=[@Amount]*TaxRate`. Then Carla answers the manager in a separate cell, with the start date in `H1`:

```text
=SUMIFS(Sales[Amount], Sales[Region], "North", Sales[Date], ">="&H1)
```

To find how many sales exceed 1,000 USD in that region:

```text
=COUNTIFS(Sales[Region], "North", Sales[Amount], ">1000")
```

Finally, Carla builds a grid with regions in rows and months in columns using mixed references: `=SUMIFS(Sales[Amount], Sales[Region], $A2, Sales[Month], B$1)`. A single formula, copied across the grid, fills all 48 cells. As a check, the grid's total matches `=SUM(Sales[Amount])`.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Copying a formula without locking the rate | The reference drifts to empty cells | Use `$F$1` or a defined name |
| Typing a number over a formula | The error stays hidden and breaks totals | Separate data from calculations and protect formulas |
| Writing the criterion inside the formula | You have to edit formulas to change the question | Put criteria in cells and reference them |
| Forgetting the quotes in `">=1000"` | Excel does not recognize the operator | Put the operator in quotes and join it with `&` |
| Condition ranges of different sizes | The function returns an error | Use Table columns, which always match |
| Using a comma or semicolon without checking the region | The formula is rejected | Use your regional separator |

## Professional judgment

A sound analyst designs every formula expecting it to be copied and reused. They use Tables and names so formulas read like sentences, keep assumptions (rates, dates, thresholds) in visible, separate cells and never mix raw data with results. Before delivering, they check each result against a known total. And if they use an artificial intelligence assistant to write formulas, such as Copilot in Excel, they review the suggested formula and test it with a case they can calculate by hand: the number is still their responsibility. Finally, they leave the workbook ready for the next person: clear sheet names, a short note explaining where each input comes from and formulas that anyone on the team can follow without asking.

## Checklist

- [ ] My data is in a named Table.
- [ ] Rates and assumptions are in named cells or use absolute references.
- [ ] I tested that the formula works when copied down and to the right.
- [ ] The conditional function criteria are in cells, not typed into the formula.
- [ ] I separated raw data from calculations.
- [ ] I checked totals against a known sum.
- [ ] I reviewed any formula suggested by an assistant with a case calculated by hand.

:::callout[Key idea]{type="key"}
A good formula is written once and copied without breaking: lock with `$` whatever must not move, use Tables and names, keep criteria in cells and always check the result against a known total.
:::
