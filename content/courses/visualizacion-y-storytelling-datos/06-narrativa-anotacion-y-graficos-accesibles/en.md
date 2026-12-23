---
title: Narrative, annotation and accessible charts
slug: narrative-annotation-and-accessible-charts
objective: Structure a data presentation with a big idea, SCQA and annotations, and publish accessible charts with alt text and a data table.
minutes: 50
---

## The real-world situation

You have finished the quarter's analysis: 40 exploratory charts, three important findings and a clear recommendation. You have 15 minutes in front of the board on Thursday, and afterwards the report will be published on the corporate website, where customers, investors and people using screen readers or phones will read it. Your current draft opens with the methodology, has slides with four charts and three messages, and the interactive chart's values only appear on mouse hover. You are asked to make the story land the first time and to make the published report accessible.

## The concept

**Exploratory versus explanatory.** Exploratory analysis is for finding: you make dozens of charts and discard most of them. Explanatory analysis is for communicating what you found to others, with the few charts that prove it. The most common mistake is presenting the exploration process instead of the conclusions; the rest goes to the appendix.

**The big idea.** Before opening the slide tool, write your point of view and what is at stake in one sentence: "Unless we cut onboarding to 14 days, we will lose €1.2M in renewals this year." If it does not fit in one sentence, you do not yet know what you want the audience to know and do.

**SCQA structure.** Barbara Minto proposed ordering the message in four steps: **Situation** (the context everyone accepts), **Complication** (what has changed, or the problem), **Question** (what must be decided) and **Answer** (your recommendation). For executive audiences, you can lead with the answer and use the rest as the argument.

**One idea per slide and action titles.** Each slide has one main message, and its title states it: "Returns fell 18% after we simplified sizing." If someone reads only the titles, they should understand the whole story.

**Annotation and progressive reveal.** Annotations explain the why right where it happens: "Payment gateway switch: 9 days of errors" next to the March drop. For complex charts, revealing in steps (axes, reference series, the series that matters) directs attention. Each category keeps the same color across the whole document.

**Accessible charts on the web.** A published chart must work for everyone:

- **Alternative text** that gives the chart type and the finding, not its appearance, plus a link to an accessible **data table** or a long description.
- **No reliance on color alone** (WCAG 1.4.1): direct labels, shapes or patterns.
- **Contrast**: 4.5:1 for text and 3:1 for the marks needed to understand it (1.4.3 and 1.4.11).
- **Keyboard interaction**: if values appear in tooltips, they must also be reachable by keyboard and on touchscreens, not only with a mouse.
- **Controllable motion**: if a chart animates automatically for more than 5 seconds, it must be possible to pause it (2.2.2).
- **Responsive design**: on mobile, horizontal bars with readable labels and fewer categories instead of tiny text.

In the European Union, the European Accessibility Act has applied since 28 June 2025 to many digital services, and WCAG is the usual technical reference.

## Worked example

Restructuring the quarterly presentation:

1. **Big idea:** "Slow onboarding explains 62% of Enterprise churn; cutting it to 14 days protects €1.2M in renewals."
2. **SCQA:** Situation: revenue grows 8% and the customer base is healthy. Complication: Enterprise churn nearly doubled in Q4. Question: what do we do before the March renewals? Answer: two onboarding specialists and a weekly review.
3. **Storyboard:** five slides, one idea each, first written as action titles on sticky notes. Of the 40 charts, four remain; the rest go to the appendix.
4. **Annotation:** the churn chart marks October's process change and the 2% target with a dashed line.
5. **Web version:** alt text "Bar chart: 62% of Q4 Enterprise cancellations are accounts with onboarding over 30 days. Data in the table below," an HTML table with the values, keyboard-accessible tooltips and a blue-orange palette with direct labels.
6. **Rehearsal:** it is presented to someone from another team; whatever they do not understand is rewritten.

## Common mistakes and anti-patterns

| Mistake | Consequence | Fix |
|---|---|---|
| Presenting the full exploration | The finding gets diluted | Only the charts that prove the message |
| Opening with the methodology | The audience is lost before knowing why it matters | SCQA or the answer first |
| Several ideas per slide | Nobody knows what to remember | One idea and an action title |
| Changing a category's color | Reading errors | A fixed palette for the whole document |
| Alt text "chart" | The screen reader conveys nothing | Chart type, finding and table |
| Values only on hover | Inaccessible by keyboard and on mobile | Visible labels or keyboard focus |
| Closing with "Questions?" | There is no decision | Recommendation, owner, deadline and metric |

## Professional judgment

Start from the audience and the decision they must make, not from the charts you already have. A board needs the conclusion and the risk; a technical team, the details of the method. The same analysis may require two different presentations.

Rehearse with someone who does not know the data and ask them to tell you the story at the end. If they do not mention the big idea, the structure does not work yet.

Treat accessibility as part of the design, not as a final check: the alt text and the data table are written at the same time as the chart, and the accessible palette is chosen from the start. A good text description also improves understanding for everyone, not only for screen reader users.

## Checklist

- The big idea fits in one sentence with a point of view and what is at stake.
- The message follows SCQA, or leads with the answer for executive audiences.
- Each slide has one idea and an action title.
- Annotations explain changes where they happen.
- Each category keeps the same color across the document.
- Every web chart has alt text with the finding and a data table.
- Information depends neither on color alone nor on the mouse.
- Animations longer than 5 seconds can be paused.
- The presentation ends with a recommendation with an owner and a deadline.
- It has been rehearsed with someone who does not know the data.

:::callout[Key idea]{type="key"}
A data presentation defends one big idea with a few well-annotated charts and ends in a decision. Published on the web, anyone must be able to understand it: alt text, a data table, contrast and nothing that depends only on color or the mouse.
:::
