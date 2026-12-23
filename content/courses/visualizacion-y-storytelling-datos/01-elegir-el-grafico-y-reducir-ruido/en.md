---
title: Choosing the right chart and cutting visual clutter
slug: choosing-chart-and-cutting-clutter
objective: Choose the right chart for each analytical question and remove decorative clutter that slows down reading.
minutes: 50
---

## The real-world situation

The commercial team is preparing the quarterly review with 30 charts inherited from different people. There are nine-slice pie charts, 3D bars with drop shadows, line charts with fourteen overlapping countries and a giant card that says "Sales: 1.2M" without saying whether that is good or bad. At the last meeting, the committee spent twenty minutes deciphering legends, and nobody noticed that the North region had been below target for three months. You are asked to make the next report readable in minutes, with the important problem jumping out.

## The concept

A chart translates numbers into **visual channels**: position, length, angle, area or color intensity. The brain does not decode them all with the same accuracy. The experiments of **Cleveland and McGill** (1984) established a hierarchy that still holds: we compare **position along a common scale** (aligned bars, points on an axis) and **length** very accurately, and we make significant errors when estimating **angles** (pie slices), **areas** (bubbles, treemaps) and **color intensity** (heatmaps). That is why, when precise comparison matters, it is encoded with position or length.

The choice always starts from the **analytical question**, not the tool:

| Question | Recommended chart | Common trap |
|---|---|---|
| Compare or rank categories | Sorted horizontal bars or a dot plot | Alphabetical order and tilted labels |
| Change over time | Lines; slopegraph for two moments | Bars for series of more than 12–15 periods |
| Distribution | Histogram, box plot with points | Reporting only the mean |
| Relationship between two variables | Scatter plot | Joining points with no time order by a line |
| Part of a whole | 100% stacked bar or a labeled 2–3 slice pie | Many-slice or 3D pie |
| Many comparable series | Small multiples on the same scale | One tangle of lines |
| Exact values to look up | Clean table, numbers right-aligned | Forcing a chart where people need to find figures |

A map is only justified when location is part of the question, and even then with normalized values (per capita or per potential customer); otherwise it just reflects where people live.

The second pillar is **clutter reduction**. Edward Tufte proposed the **data-ink ratio**: the share of ink that represents non-redundant data. Everything that does not inform competes for attention: 3D effects, shadows, borders, gradient backgrounds, dark gridlines, legends repeating what labels already say or units written on every mark. Decluttering does not mean removing context: category names, the unit (once, in the subtitle) and the source stay.

The third pillar is **preattentive attributes**: color, size, position or intensity that the eye detects in under a quarter of a second, before reading. They only work if **one** element stands out: the "everything gray plus one accent color" strategy guides the eye to the finding. If every bar has a different saturated color, nothing stands out.

## Worked example

Take the "Sales by region" chart from the inherited report: a 3D pie with 9 regions, a color legend on the right and the title "Q3 Sales".

1. **Question:** the committee wants to know which regions miss their target and by how much. It is a comparison between categories against a reference, not a composition.
2. **Chart:** horizontal bars, because region names are long, sorted from highest to lowest attainment and with a zero baseline. A dashed vertical line marks the target.
3. **Clutter:** out go the 3D, the shadow, the border and the legend. Each bar carries its value at the end ("€412k"), and the unit appears once in the subtitle. Gridlines are lightened to soft gray or removed, because the labels already give the value.
4. **Emphasis:** every bar in gray except North in an accent color, which is 14% below target.
5. **Title:** "North is the only region below target (−14%) for the third quarter in a row." The title states the conclusion; the chart proves it.

The 24-month series uses a line; the 14 countries become a grid of small multiples on the same scale; and the "Sales: 1.2M" card becomes "€1.2M · 96% of target · +8% vs Q2", with a short trend line.

## Common mistakes and anti-patterns

| Mistake | Why it fails | Fix |
|---|---|---|
| Nine-slice 3D pie | Angle and area read poorly and perspective distorts front slices | Sorted bars with labels |
| A different color per bar | Nothing stands out and a legend becomes necessary | Gray plus one accent color |
| Alphabetical order in a ranking | You must read every bar to find the maximum | Sort by value, except ordinal categories |
| Fourteen overlapping lines | Spaghetti effect: nobody can tell any apart | Small multiples or highlight one series |
| KPI card with no reference | A lone number does not say whether it is good or bad | Target, previous period and trend |
| Map with absolute values | It paints population, not performance | Normalize or use bars |

## Professional judgment

Before opening the tool, write in one sentence which question the chart answers and which comparison the audience needs. If you cannot write it, the problem is not the format: you do not yet know what you want to show.

Always prefer the simplest form that answers the question: bars, lines, dots and tables solve the vast majority of cases. Exotic formats (radar, Sankey, bubbles) have legitimate uses, but they cost more to read and must earn their place.

Design for the person with the least time: if someone reads only the title and looks at the chart for five seconds, they must walk away with the right idea. And test the result with someone else: ask them to tell you what they see without explaining anything. If they do not mention the finding, the chart does not work yet.

## Checklist

- The question and comparison are written down before choosing the chart.
- The main comparison uses position or length on a common scale.
- Categories are sorted by value unless they have a natural order.
- There is no 3D, shadow, border or decorative background.
- The unit appears once, and direct labels replace the legend when possible.
- Only one element uses an accent color; the rest is gray.
- Many series are split into small multiples on the same scale.
- The title states the finding, not the topic.

:::callout[Key idea]{type="key"}
Question first, chart second. Encode what matters with position or length, remove all ink that does not inform and highlight a single element: the one that answers the question.
:::
