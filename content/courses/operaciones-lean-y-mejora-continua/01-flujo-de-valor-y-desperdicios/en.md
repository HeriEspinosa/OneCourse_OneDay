---
title: Value stream mapping, the 8 wastes and takt time
slug: value-stream-and-wastes
objective: Map a value stream (VSM), classify TIMWOODS wastes, and calculate flow efficiency and takt time for a real operation.
minutes: 50
---

## The real-world situation

Rosa is head of operations at the Distribuciones Mediterráneo warehouse, which supplies medical products to pharmacies. Orders take five days on average to ship and customers complain. Leadership has approved buying a machine that cuts packing time from 10 to 7 minutes per order. Before signing, Rosa decides to follow a real order from the moment it arrives until it leaves the warehouse. The order spends almost all its time waiting: for someone to approve the customer's credit, to be grouped with other orders, for the shipping area to free up. Packing was not the problem.

## The concept

**See the whole flow before optimizing tasks.** Most improvement efforts speed up isolated tasks while work spends most of its time stuck in queues. **Value Stream Mapping** (VSM), popularized by Mike Rother and John Shook in *Learning to See*, draws every step from the customer's request to delivery, with times, waits and information flows.

A VSM is built by **walking the real process** (*gemba*), not from memory in a meeting room: work times are timed, orders piled up between stages are counted and rework is recorded. Each activity is classified as:

- **Value-adding:** transforms the product or service in a way the customer would pay for.
- **Necessary non-value-adding:** adds no direct value but cannot be removed today (for example, a legal check).
- **Waste:** can be removed.

**The 8 wastes (TIMWOODS).** Toyota described seven wastes (*muda*) and modern Lean practice added an eighth, unused talent:

| Letter | Waste | Example |
|---|---|---|
| **T** | Transportation | Moving material or documents without transforming them |
| **I** | Inventory | Idle stock, piled-up orders that hide errors |
| **M** | Motion | Unnecessary movement of people or jumping between six screens |
| **W** | Waiting | Orders stuck on approvals or resources |
| **O** | Overproduction | Producing earlier or more than demand requires |
| **O** | Overprocessing | Double data entry, redundant signatures |
| **D** | Defects | Errors, returns, rework |
| **S** | Skills (unused talent) | Ignoring the ideas of the people doing the work |

Taiichi Ohno considered **overproduction** the worst waste, because it creates the others: inventory, transport, space and hidden defects.

**Flow efficiency and takt time.**

```text
Flow efficiency (%) = value-adding time ÷ total lead time × 100
Takt time = net available time ÷ customer demand in the period
```

In unimproved administrative and logistics processes, flow efficiency is usually between 5% and 15%. **Takt time** sets the pace at which demand requires one unit to be completed. It is not a speed target: it is compared with each step's **cycle time**. If a step takes longer than takt, it cannot keep up; if it takes much less, it may be oversized.

## Worked example

Rosa draws the VSM for a pharmacy order:

1. **Total lead time:** 5 working days of 8 hours = 40 hours.
2. **Value-adding time:** picking, packing and labeling add up to 3 hours across the operation.
3. **Flow efficiency:** 3 ÷ 40 = **7.5%**.
4. **Where the time goes:** 16 hours waiting for credit approval, 12 hours waiting for orders to be grouped for the route and 6 hours waiting for space in shipping.
5. **Takt time:** the warehouse has 450 net minutes a day and 300 orders a day: 450 ÷ 300 = **1.5 minutes per order**.

If the machine is bought, total time barely drops: 3 minutes less per order in a 40-hour process. By contrast, automating credit approval for regular customers and creating two route departures a day would remove about 22 hours of waiting.

Rosa presents the VSM to leadership, the machine purchase is postponed and, within two months, total lead time drops from 5 days to 2.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Speeding up a fast step | Waits still dominate | Attack the queues first |
| Drawing the VSM from memory | Reflects how people think it works | Walk the real process |
| Confusing takt time with speed | Staff is added pointlessly | Compare cycle time with takt |
| Ignoring the people doing the work | Unused talent | Include the team in the map |
| Producing in large batches | Creates inventory and hides errors | Batches sized to demand |
| Measuring only work times | Waiting stays invisible | Measure total lead time |

## Professional judgment

People who improve operations with judgment look at the whole flow before touching a task. They build the map by observing real work, with data and with the people who do it. They separate value-adding work from waste and look first at waits, which usually account for most of the time. They use takt time to balance capacity with demand, not to pressure the team. And they always ask whether an investment targets the flow's real problem.

## Checklist

- [ ] The VSM was built by walking the real process.
- [ ] Work and waiting times are measured.
- [ ] Each activity is classified.
- [ ] Wastes are identified with TIMWOODS.
- [ ] Flow efficiency has been calculated.
- [ ] Takt time has been calculated.
- [ ] Cycle times are compared with takt.
- [ ] Improvements target waits first.

:::callout[Key idea]{type="key"}
The biggest leverage lies in waits, not in speeding up tasks. With 10% flow efficiency, halving work time cuts lead time by 5%; halving waits cuts it by 45%.
:::
