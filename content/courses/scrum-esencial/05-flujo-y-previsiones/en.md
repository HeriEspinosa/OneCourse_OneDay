---
title: Flow metrics and honest forecasts
slug: flow-metrics-and-forecasting
objective: Calculate throughput, cycle time and work in progress, and answer "when will it be done?" with a range based on historical data.
minutes: 50
---

## The real-world situation

The operations director asks Adrián's team: "When will the new booking platform be finished?" There are 60 items left in the Product Backlog. Under pressure, Adrián answers "in six sprints," multiplying by eye. Three months later, the deadline is missed, and the director asks every team to raise its "velocity" by 20%. The teams start inflating their estimates to look faster. Nobody has lied, but the organization has made decisions with numbers that did not mean what they seemed to.

## The concept

Scrum does not prescribe specific metrics, but it demands **transparency** about progress. **Flow metrics** describe how work moves and are hard to game:

| Metric | What it measures | What it is for |
|---|---|---|
| **Throughput** | Items finished per unit of time (per week or per sprint) | Forecasting how much will get done |
| **Cycle time** | Time from starting an item to finishing it | Knowing how long a typical item takes |
| **Work in progress (WIP)** | Items started and not yet finished | Spotting whether more is started than finished |
| **Work item age** | How long each in-progress item has been open | Spotting stuck items in time |

**Little's Law.** In a stable system, the three are related:

```text
average cycle time = average WIP ÷ average throughput
```

With 12 items in progress and a throughput of 4 per week, an item takes 3 weeks on average. To shorten cycle time, the most effective move is usually to **limit work in progress**: start less and finish more.

**Velocity and story points.** They are not part of the Scrum Guide. They can help a team plan, but comparing velocity between different teams makes no sense (each team estimates its own way), and setting it as a target leads to inflated estimates.

**Forecasts with ranges.** The future is uncertain, so an honest forecast is a **range with its basis**, not a single date. Historical throughput lets you calculate an optimistic, a likely and a pessimistic scenario. Techniques such as **Monte Carlo simulation** use that history to assign probabilities to each date. And the forecast is **updated** every sprint with the new data.

## Worked example

Adrián redoes the forecast with the throughput of the last six sprints: 8, 11, 9, 12, 7 and 10 items finished. Average: 9.5 per sprint.

- **Optimistic:** 60 ÷ 12 = **5 sprints**.
- **Likely:** 60 ÷ 9.5 ≈ 6.3, that is, **7 sprints** (rounded up).
- **Pessimistic:** 60 ÷ 7 ≈ 8.6, that is, **9 sprints**.

The answer to the director: "At our real pace, between 5 and 9 sprints; most likely 7. Also, the Product Backlog usually grows by 10% while we work, so we will update this forecast at the end of every sprint." Adrián also notices that the team has 14 items in progress at once and an average cycle time of 3 weeks. They agree on a limit of 6 items in progress; two sprints later, cycle time falls to 9 days, and throughput holds steady.

The director drops the "raise velocity by 20%" target and asks every team for forecasts with ranges.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Giving a single date with no basis | It becomes an impossible promise | Give a range based on historical throughput |
| Comparing velocity across teams | Each team estimates its own way | Compare each team with itself and its flow |
| Setting velocity as a target | Estimates get inflated | Measure items finished and cycle time |
| Starting a lot of work at once | Cycle time grows and nothing gets finished | Limit work in progress |
| Not updating the forecast | The delay is discovered too late | Review it at the end of every sprint |
| Ignoring Product Backlog growth | The forecast always falls short | Include historical growth in the calculation |

## Professional judgment

A sound team measures how work flows, not how hard people try. It uses throughput and cycle time to make honest forecasts, always as explained ranges, and updates them every sprint. It limits work in progress because that is the most direct lever for finishing sooner. It protects its metrics from uses that destroy them, such as comparing teams or turning them into targets. And it explains to the organization that a forecast is not a fixed commitment: it is the best possible estimate with today's data, and it improves every sprint.

## Checklist

- [ ] We measure throughput per sprint or per week.
- [ ] We know our average cycle time and the age of work in progress.
- [ ] We have a work-in-progress limit and respect it.
- [ ] We give forecasts as ranges based on historical data.
- [ ] We update the forecast at the end of every sprint.
- [ ] We do not compare velocity across teams or use it as a target.
- [ ] We include Product Backlog growth in our forecasts.

:::callout[Key idea]{type="key"}
An honest forecast is a range based on the team's real throughput, not a promised date. Measure flow, limit work in progress to finish sooner and update the forecast every sprint.
:::
