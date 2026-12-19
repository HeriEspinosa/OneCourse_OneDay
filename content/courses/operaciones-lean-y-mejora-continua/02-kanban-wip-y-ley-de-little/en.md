---
title: Pull-based Kanban, WIP limits, and Little's Law
slug: kanban-wip-and-littles-law
objective: Configure WIP limits in a pull-based Kanban system, locate bottlenecks, and calculate lead time, throughput, and WIP with Little's Law.
minutes: 50
---

## From pushing work to pulling by capacity

In a **push** operation, upstream stations release work based on forecasts or local availability without checking whether downstream stations can absorb it. The outcome is predictable: hidden queues, heavy context switching, and erratic delivery dates. **Kanban** reverses that signal through a **pull** system: a downstream stage pulls the next work item only when active capacity opens up below an explicit **WIP (Work in Progress) limit**.

A rigorous Kanban board is not a static task checklist; it enforces two explicit mechanisms: **clear exit policies** per column (verifiable criteria before moving forward) and **hard WIP limits** on active stages. When a column hits its limit, upstream stages stop starting new items and **swarm** to unblock and finish active work under the rule "stop starting, start finishing."

| Dimension | Traditional push system | Pull system (Kanban) |
|---|---|---|
| **Work trigger** | Forecast, local quota, or upstream idle capacity | Confirmed downstream slot open below the WIP limit |
| **Queue behavior** | Grows unbounded ahead of slower stages | Explicitly capped; congestion surfaces immediately |
| **Response to blockers** | Start additional tasks in parallel to stay "busy" | Freeze new intake and swarm the blocker first |
| **Effect on lead time** | Volatile and lengthens as WIP piles up | Stable and directly governed by the WIP cap |

## Little's Law as a flow control lever

Proven mathematically by John D. C. Little (1961), **Little's Law** relates three steady-state operational averages across any stable queue:

```text
WIP = Throughput × Lead Time
Lead Time = WIP / Throughput
Throughput = WIP / Lead Time
```

If an operations team sustains a steady **throughput** of 10 orders per day while carrying 60 open orders (WIP), average **lead time** will settle at 6 days. The operational takeaway is stark: doubling WIP without expanding the bottleneck never doubles throughput—it doubles lead time and adds context-switching drag. Capping WIP is the fastest, zero-CAPEX way to cut delivery times.

## Theory of Constraints (TOC) and bottlenecks

Every value stream has at least one constraint, or **bottleneck**, that caps output for the entire system. Eliyahu Goldratt formalized five focusing steps in *The Goal* to manage it systematically:

1. **Identify** the real constraint by tracing where persistent queues build up.
2. **Exploit** the bottleneck—eliminate idle time, block defective inputs before reaching it, and offload routine tasks others can handle.
3. **Subordinate** all non-bottleneck stages to the constraint's pace via upstream WIP limits.
4. **Elevate** bottleneck capacity through investment only after full exploitation.
5. **Repeat** the cycle to guard against inertia once the constraint shifts elsewhere.

Contrast common operational antipatterns with disciplined flow control:

- ✗ **Raising the WIP limit whenever a column fills up:** mutes the operational alarm and reverts the team to push chaos.
- ✓ **Treating a full WIP cap as an action trigger:** temporarily redirect team capacity to clear downstream blockers.
- ✗ **Buying faster equipment for a non-bottleneck stage:** only piles more inventory in front of the actual constraint.
- ✓ **Protecting and subordinating to the constraint:** an hour lost at the bottleneck is an hour lost for the whole system; an hour saved at a non-bottleneck is a mirage.

:::callout[Stationarity assumptions behind Little's Law]{type="warning"}
Little's Law holds for **steady-state averages**: average arrival rate must roughly match departure rate over the measured window, units must remain consistent, and items cannot quietly vanish mid-flow. When intake persistently exceeds capacity, WIP grows without bound and the average formula understates what newly arriving orders will actually wait.
:::
