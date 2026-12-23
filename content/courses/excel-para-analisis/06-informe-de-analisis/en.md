---
title: From data to report
slug: from-data-to-report
objective: Convert a business question into a reliable, validated and easy-to-read Excel report, with documented assumptions and actionable conclusions.
minutes: 50
---

## The real-world situation

The sales manager messages Rocío on a Friday at 16:00: "October sales dropped. I need to know why by Monday." Rocío opens the sales file, creates a PivotTable and sees an 18% drop. Rocío is about to send a chart headlined "Sales fall 18%." But it is not yet clear whether the drop is real or an artifact of the data: October had one more public holiday, a store closed for renovation and that month's system export arrived incomplete. A quick report with the wrong conclusion could lead to cutting the budget of a region that was not to blame.

## The concept

An analysis report is not a PivotTable with a chart: it is the answer to a **business question**, backed by validated data. The process has six steps:

1. **Sharpen the question.** "Why did sales drop?" becomes measurable questions: how much did they drop against which baseline (previous month, same month last year)? In which regions, channels or products?
2. **Check the data.** Totals against the source system, complete months, duplicates, changes in definitions. An 18% drop can be 18% of missing data.
3. **Compare with the right baseline.** Comparing with the same month last year removes seasonality; adjusting for working days or open stores avoids false conclusions.
4. **Break it down.** Splitting the change by region, channel and product, or by number of orders and average ticket, shows where the problem is.
5. **Communicate.** A summary sheet with the headline (the conclusion, not the topic), two or three simple charts and a table with the key numbers. Data and calculations stay on other sheets.
6. **Document and protect.** A note with sources, cutoff date and assumptions; protected formulas; a file name with the date.

Artificial intelligence assistants built into Excel, such as Copilot, can suggest analyses and formulas, and in Microsoft 365 you can also use Python in Excel for more advanced analysis. They are useful aids, but validation and the conclusion remain the analyst's responsibility.

## Worked example

Rocío follows the process:

- **Sharp question:** how much did October sales drop compared with October last year, and where?
- **Check:** the file's total is 9% lower than the accounting system's. The last two days of the month are missing. Rocío requests the complete export.
- **With complete data:** the drop versus September is 7%, but versus October last year it is **2%**. October had one fewer working day: per working day, sales are flat.
- **Breakdown:** every region is stable except the store under renovation, which explains almost the entire drop. The average ticket is up 3%; the number of orders is down because of the closure.
- **Report:** headline "October sales are stable per working day; the drop is concentrated in the store closed for renovation." A bar chart by region versus last year, a note about the holiday and the store's reopening date.

The manager cancels the emergency meeting called to cut the North region's marketing investment.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Analyzing without checking the data is complete | You explain drops that are really missing data | Check totals against the source system |
| Comparing only with the previous month | Seasonality and the calendar mislead | Compare with the same period last year and adjust |
| A headline that describes the topic | The reader does not know what to conclude | Write the conclusion in the headline |
| Mixing data, calculations and summary on one sheet | The report is hard to read and audit | Separate data, calculation and summary sheets |
| Not documenting sources or cutoff date | Nobody can reproduce or review the analysis | Add a note on sources and assumptions |
| Accepting an assistant's suggestion without checking | It may use the wrong range or metric | Check the result with an independent calculation |

## Professional judgment

A sound analyst distrusts their first result, especially when it is striking. They sharpen the question before opening the file, check that the data is complete and compare with the baseline that removes calendar effects. They write the conclusion in the headline and make the level of certainty clear: "stable per working day" is not the same as "unchanged." They separate data, calculations and summary, document sources and protect formulas. If the answer is "the data does not allow a conclusion yet," they say so, explain what is missing and when they will have it.

## Checklist

- [ ] I turned the request into measurable questions with a comparison baseline.
- [ ] I checked that the data is complete and matches the source.
- [ ] I compared with the same period last year and adjusted for the calendar if needed.
- [ ] I broke down the change by the relevant dimensions.
- [ ] The report's headline is a conclusion, not a topic.
- [ ] Data, calculations and summary are on separate sheets.
- [ ] I documented sources, cutoff date and assumptions.

:::callout[Key idea]{type="key"}
A report answers a business question with checked data: sharpen the question, verify the data is complete, compare with the right baseline, break down the change and write the conclusion in the headline.
:::
