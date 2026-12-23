---
title: Investigating a drop in a key metric
slug: investigating-a-retention-drop
objective: Diagnose a drop in a key metric by separating data errors, shifts in the user mix, and real product effects before recommending action.
minutes: 50
---

## The real-world situation

Elena is a senior analyst at MesaLista, a booking SaaS for restaurants. On Monday, the CEO forwards a chart with one line: "W4 retention fell from 38% to 32% in a month. What did product break?" Three theories are already going around the product channel: the new calendar design, the price increase and "the competition." The team wants to roll back the redesign that same afternoon. Elena has to find the real cause before the company undoes work that may not be to blame.

## The concept

Investigating a drop is an ordered process that goes from what is cheapest to rule out to what is most expensive to prove.

**1. Is the drop real?** First rule out data problems: instrumentation changes, events that stopped arriving, a new app version without the updated SDK or a change in the metric definition. Compare with an independent source (billing, the operational database).

**2. Is it seasonality or the calendar?** Holidays, month end, vacations or a month with fewer working days. Compare with the same period last year and with the diagonal reading of the cohort matrix.

**3. Did the mix change, or did behavior change?** A global metric is a weighted average of segments:

```text
global retention = Σ (segment weight × segment retention)
```

If more users arrive from a segment that retains less, the average falls even though **no segment got worse**. This is the mix effect, related to Simpson's paradox. Break the change down into mix effect and rate effect before blaming the product.

**4. Segment and date it.** Slice by platform, app version, channel, country, plan and customer size, and overlay the timeline of releases, incidents, campaigns and price changes. A real cause usually concentrates in one segment and starts on a specific date.

**5. Hypotheses and evidence.** Phrase each hypothesis so it can be refuted, check it with quantitative and qualitative data (interviews, recordings, support tickets) and, where possible, confirm it with an experiment or a gradual rollout.

**6. Communicate with a confidence level.** Present what is known, what is ruled out, what remains to be confirmed and which decision is recommended.

## Worked example

Elena follows the process over two days:

1. **Data.** The `reservation_created` event's volume is consistent with the operational database. The W4 definition has not changed. The drop is real.
2. **Seasonality.** Last year, the same period fell by only one point. That does not explain it.
3. **Mix.** Marketing launched a campaign for tapas bars. Elena breaks it down:

| Segment | Weight before | Retention before | Weight after | Retention after |
|---|---|---|---|---|
| Restaurants | 60% | 50% | 40% | 50% |
| Bars | 40% | 20% | 60% | 20% |
| **Global** | | **38%** | | **32%** |

Retention within each segment has not changed: 0.6 × 50 + 0.4 × 20 = 38; 0.4 × 50 + 0.6 × 20 = 32. The whole drop is the **mix effect**.

4. **Checking the redesign.** Among restaurants, W4 retention before and after the new calendar is the same (50% versus 49.6%, within noise). The redesign is not the cause.
5. **Root cause.** Interviews with five bars show they do not take reservations: they use MesaLista only for the waitlist, a secondary feature.

Recommendation: do not roll back the redesign; report retention by segment on the dashboard; review with marketing whether bars are a target audience and, if they are, create a dedicated activation plan for the waitlist.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Looking for culprits before checking the data | You react to an instrumentation bug | Check the source and the definition first |
| Rolling back the latest release because of timing | Correlation does not imply causation | Compare the affected segment before and after |
| Ignoring the mix effect | The average falls without anything getting worse | Break it into mix effect and rate effect |
| Segmenting without hypotheses | With many slices, one will look significant by chance | Phrase hypotheses before slicing |
| Using only quantitative data | You know what happens but not why | Add interviews, recordings and tickets |
| Presenting certainty you do not have | Irreversible decisions get made on doubt | Communicate the confidence level |

## Professional judgment

A careful analyst resists the pressure to give a quick answer and offers an orderly one. They rule out the cheap explanations first (data, calendar) and then separate mix from behavior, because most "mysterious" drops in an average are changes in who arrives. They phrase hypotheses that can be refuted and combine numbers with real conversations with customers. When presenting, they distinguish what is proven from what is likely, propose reversible actions while confirming and leave the analysis documented for next time. Their value is not in finding a culprit but in keeping the company from making the wrong decision.

## Checklist

- [ ] I have confirmed the drop is real with an independent source.
- [ ] I have ruled out seasonality and calendar effects.
- [ ] I have broken the change into mix effect and rate effect.
- [ ] I have segmented with prior hypotheses and overlaid the timeline of changes.
- [ ] I have checked the data against qualitative evidence.
- [ ] I communicate what is proven, what is likely and what is missing.
- [ ] I recommend reversible actions while the cause is confirmed.

:::callout[Key idea]{type="key"}
When a metric drops, check the data, rule out the calendar and separate the mix effect from a real behavior change before blaming the product. Communicate the cause with its confidence level and prefer reversible actions while you confirm it.
:::
