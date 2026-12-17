---
title: References and conditional functions
slug: references-and-conditional-functions
objective: Write formulas with relative, absolute and mixed references, and sum or count with several conditions.
minutes: 40
---

## A formula meant to be copied

Excel's power lies in writing **one** formula and dragging it across hundreds of rows. When you copy it, references change according to their type:

| Reference | Copied down | Copied right | Typical use |
|---|---|---|---|
| `B2` relative | `B3`, `B4`… | `C2`, `D2`… | Each row's value |
| `$B$2` absolute | Does not change | Does not change | A fixed rate or exchange rate |
| `$B2` mixed | `$B3` | `$B2` | Fixed column, variable row |
| `B$2` mixed | `B$2` | `C$2` | Fixed row, variable column |

Pressing **F4** on a reference cycles through the four types. Example: the tax on each sale is `=C2*$F$1`; when copied, `C2` moves on and the rate in `F1` stays put.

## Counting and summing with conditions

| English | Spanish | What it does |
|---|---|---|
| `SUMIFS` | `SUMAR.SI.CONJUNTO` | Sums a range if **all** conditions are met |
| `COUNTIFS` | `CONTAR.SI.CONJUNTO` | Counts rows meeting all conditions |
| `AVERAGEIFS` | `PROMEDIO.SI.CONJUNTO` | Average with conditions |

The first argument of `SUMIFS` is the **range to sum**, followed by *criteria range, criterion* pairs:

```text
=SUMIFS(Sales[Amount], Sales[Region], "North", Sales[Date], ">="&H1)
```

This formula sums the North region's amounts from the date in `H1` onward. Operators go in quotes and are joined with `&` when the value is in a cell.

## Excel tables and separators

- Turn your data into a **Table** (`Ctrl+T`): formulas use readable names (`Sales[Amount]`) and the range grows automatically as you add rows.
- The argument separator depends on regional settings: in English, a comma `,`; with a decimal comma (Spain, much of Latin America) a **semicolon** `;`.

:::callout[Do not mix data and results]{type="tip"}
Keep raw data on one sheet and calculations on another. A number typed over a formula is one of the costliest and hardest-to-find spreadsheet errors.
:::
