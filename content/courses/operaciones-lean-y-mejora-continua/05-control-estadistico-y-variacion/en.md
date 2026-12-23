---
title: 'Statistical process control: variation, XmR charts, and OEE'
slug: statistical-process-control
objective: Analyze process variation with XmR control charts to separate common from special causes, and measure equipment performance with OEE.
minutes: 50
---

## The real-world situation

Carmen runs the warehouse at Logística Alcora. Every morning Carmen checks how many orders shipped with errors the day before. If the number goes up, a meeting is called, someone gets blamed and something changes: a new slotting rule, an extra verification step, a new review shift. If it goes down, the team gets congratulated. After six months of this, errors still hover around 13 a day and the team is exhausted by changes. Carmen wonders whether the process is improving or whether this is just reacting to noise.

## The concept

**Every measure varies.** Walter Shewhart, at Bell Labs in the 1920s, distinguished two kinds of variation, and W. Edwards Deming spread the idea through management:

- **Common causes:** the system's own noise. Many small factors make each day a little different. Reducing them requires changing the system, which is management's responsibility.
- **Special causes:** something specific and identifiable that happened, such as a broken machine, a defective batch or a new person without training. They must be investigated and removed.

Confusing them is expensive. Treating noise as a signal leads to **tampering**: changing the process after every data point. Deming showed it with the funnel experiment: adjusting after each result increases variation instead of reducing it. The opposite mistake is ignoring a real signal.

**The XmR control chart.** For individual data, such as one value per day, the individuals and moving range chart is used:

```text
Mean               = average of the values
Moving range (mR)  = |today's value − yesterday's value|
Average mR         = average of the moving ranges
Upper limit        = mean + 2.66 × average mR
Lower limit        = mean − 2.66 × average mR
```

The 2.66 constant comes from Shewhart's theory: it equals three sigmas estimated from the moving range. The limits come from the process's own data. **They are not targets or specification limits**: they say what the process produces, not what anyone wishes it produced.

**Detection rules.** The two most widely used, as presented by Donald Wheeler, are:

1. **A point outside the limits:** almost certainly a special cause.
2. **A run of 8 or more consecutive points on the same side of the mean:** the process has shifted level.

If no rule fires, the process is **stable and predictable**: the coming days will fall within the limits. Stable does not mean good. If the level is unacceptable, the system must be improved through an improvement project, not by reacting day to day.

**OEE for equipment.** In machine-based operations, **overall equipment effectiveness** (OEE), popularized by Seiichi Nakajima in total productive maintenance (TPM), sums up three losses:

```text
OEE = availability × performance × quality
```

**Availability** measures running time against planned time. **Performance** compares actual speed with ideal speed. **Quality** is the share of good parts. With 90 % × 85 % × 98 %, OEE is about 75 %. The useful part is seeing which of the three factors weighs most. OEE varies too: a control chart tells you whether a bad day is a signal or noise.

## Worked example

Carmen collects the orders with errors from recent weeks and builds the chart.

1. **Data.** Twelve days: 12, 15, 11, 14, 13, 16, 12, 14, 13, 15, 11 and 14. The mean is 13.33 and the average moving range is 2.73.
2. **Limits.** 13.33 ± 2.66 × 2.73: the lower limit is 6.08 and the upper limit 20.59.
3. **Reading.** No point is outside the limits and there are no runs of 8. The days of 16 that triggered meetings are **noise**: the process is stable around 13.
4. **Decision.** Carmen stops reacting to each day and posts the chart on the board. The daily meetings are replaced by a weekly review.
5. **Signal.** Two weeks later a day with 31 errors appears, above the limit. This time it is investigated at the gemba: a newly hired person had not been trained on the scanner. Onboarding for new staff is fixed.
6. **Improving the system.** To lower the level of 13, the team runs a PDCA project on the top cause in the Pareto, which is locations holding similar products. If it works, a run of 8 points below the mean will appear, and then the limits are recalculated.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Reacting to every data point | Tampering: variation increases | Act only on signals |
| Comparing with yesterday or the average | Everything looks like a trend | Use natural limits |
| Using targets as control limits | Mixes the voice of the customer with the voice of the process | Compute limits from the data |
| Blaming people in a stable process | The problem lies in the system | Improve the system |
| Not recalculating after a confirmed change | Limits become obsolete | Recalculate with the new data |
| Looking only at total OEE | Hides which loss dominates | Split its three factors |

## Professional judgment

Managers with judgment separate noise from signal before acting. They plot data in time order with its natural limits, investigate when a rule fires and leave the process alone when it does not. They know that improving a stable process requires changing the system and take that on as a management responsibility. They use OEE to see where capacity is lost, not as a number to rank teams.

## Checklist

- [ ] Data is in time order.
- [ ] The mean and average moving range are computed.
- [ ] Limits come from the data, not from targets.
- [ ] The rules are applied: points outside and runs of 8.
- [ ] Only signals are investigated.
- [ ] A stable but poor process is improved as a system.
- [ ] Limits are recalculated after a confirmed change.
- [ ] OEE is analyzed by factor.

:::callout[Key idea]{type="key"}
Not every change is a signal. With an XmR chart, investigate only special causes and improve the system to reduce common causes; reacting to noise only adds variation.
:::
