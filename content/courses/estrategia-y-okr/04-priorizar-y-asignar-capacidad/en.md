---
title: Prioritizing and allocating capacity, saying no with judgment
slug: prioritizing-and-allocating-capacity
objective: Prioritize bets using cost of delay and real capacity, reserve capacity for operations and technical debt, and communicate explicit trade-offs.
minutes: 50
---

## The real-world situation

Gonzalo leads engineering at Tributa, a tax software for small businesses. For next quarter, the directors have requested work adding up to 640 person-weeks: a mobile app, a payroll module, integration with two banks, an AI assistant and a database migration. The team has 40 engineers and the quarter has 13 weeks. Everyone assumes that "with a bit of effort" it will all fit. The previous quarter was approved the same way: nine projects started and two finished.

Prioritizing is not sorting a wish list; it is deciding what will not be done with the capacity that actually exists.

## The concept

**Real capacity, not theoretical.** A team's capacity is not "people × weeks." You have to subtract:

- **Absences:** vacations, public holidays and sick leave (often around 8–10%).
- **Operations:** support, incidents, on-call and small requests that never go away.
- **Technical debt:** maintenance that, if always postponed, slows everything else.

Many organizations reserve 20–30% for operations and 10–20% for technical debt. What remains is capacity for new bets. If it is not reserved explicitly, operations consumes it anyway and projects slip without anyone having decided it.

**Cost of delay.** The key question is not "what is worth more?" but "how much do we lose every week this is not done?" **Cost of delay** estimates that lost value: revenue that does not arrive, regulatory risk, customers who leave. Don Reinertsen proposes dividing it by duration to get **CD3** (cost of delay divided by duration): do first what releases the most value per week of work. A similar method is **WSJF** (Weighted Shortest Job First).

**Other methods.** **RICE** (reach × impact × confidence ÷ effort) helps compare product improvements. No method replaces judgment: they structure the conversation and make assumptions visible.

**Limit work in progress.** Starting many projects at once makes all of them longer. It is better to finish a few and release value sooner.

**Explicit trade-offs.** Every prioritization produces a list of what will **not** be done this quarter, with the reason and a review date. Saying no with data is part of leadership work.

## Worked example

Gonzalo calculates the quarter's real capacity:

- Gross capacity: 40 people × 13 weeks = 520 person-weeks.
- Absences (8%): 478 remain.
- Operations (25%) and technical debt (15%): 60% remains, about **287 person-weeks** for new bets.

Requests add up to 640: more than twice what is available. With product and finance, Gonzalo estimates the cost of delay for the first three proposals:

| Initiative | Cost of delay | Duration | CD3 |
|---|---|---|---|
| Bank integration | €12,000/week | 2 weeks | 6 |
| Payroll module | €30,000/week | 6 weeks | 5 |
| Mobile app | €40,000/week | 16 weeks | 2.5 |

The mobile app has the highest cost of delay, but it takes a long time: CD3 puts it last. The small, fast bank integration goes first. Gonzalo applies the same calculation to the rest: the database migration goes into the technical debt reserve and the AI assistant is reduced to a two-week experiment.

The result is published with a list of trade-offs: "This quarter we will not build the mobile app or the full assistant. We will review them at March planning." At most three projects run at the same time. By quarter-end, four projects are finished, compared with two the quarter before.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Planning with theoretical capacity | The plan is impossible from day one | Subtract absences, operations and debt |
| Not reserving capacity for operations | Incidents eat the projects | An explicit 20–30% reserve |
| Prioritizing by total value only | Large projects block fast ones | Cost of delay ÷ duration |
| Starting everything at once | Everything takes longer and nothing finishes | Limit work in progress |
| Not publishing trade-offs | Each director thinks their project is still on | A list of what will not be done |
| Treating the score as truth | Assumptions stay hidden | Review assumptions and use judgment |

## Professional judgment

People who prioritize with judgment start from real capacity and explicitly reserve time for operations and technical debt. They ask how much each week of delay costs and compare it with duration, instead of following the flashiest project or whoever pushes hardest. They limit work in progress to finish sooner. They use scoring methods to structure the discussion, not to hide decisions. And they communicate trade-offs clearly with a review date, so that nobody works on something already ruled out.

## Checklist

- [ ] Capacity subtracts absences, operations and technical debt.
- [ ] There is an explicit reserve for operations and incidents.
- [ ] There is an explicit reserve for technical debt.
- [ ] Each initiative has an estimated cost of delay.
- [ ] Cost of delay is compared with duration.
- [ ] There is a limit on projects in progress.
- [ ] A list of trade-offs is published with a review date.
- [ ] The assumptions behind each score are visible.

:::callout[Key idea]{type="key"}
Prioritizing means allocating real capacity: reserve for operations and debt, rank by cost of delay divided by duration, and publish what will not be done. Without trade-offs, there are no priorities.
:::
