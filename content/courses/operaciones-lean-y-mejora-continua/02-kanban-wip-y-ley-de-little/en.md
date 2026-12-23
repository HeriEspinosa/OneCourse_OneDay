---
title: Pull-based Kanban, WIP limits, and Little's Law
slug: kanban-wip-and-littles-law
objective: Configure WIP limits in a pull-based Kanban system, locate bottlenecks, and calculate lead time, throughput, and WIP with Little's Law.
minutes: 50
---

## The real-world situation

Felipe coordinates the claims handling unit at Segurmax, a home insurer. The team closes about 10 claims a day but has 60 open, and customers wait six days on average. When a claim gets stuck waiting for the loss adjuster's report, the team opens another one "so as not to sit idle." Leadership proposes hiring three more people for the claim intake stage, the most visible one. Felipe suspects the problem lies elsewhere.

## The concept

**From push to pull.** In a **push** system, each stage releases work based on forecasts or its own availability, without checking whether the next stage can absorb it. Invisible queues, constant task switching and unpredictable lead times follow. In a **pull** system, such as **Kanban**, each stage only starts new work when it has free capacity.

A Kanban board is not a to-do list: it has **explicit policies** for moving between columns and **work-in-progress (WIP) limits** per stage. When a column hits its limit, nothing new is started and the team focuses on unblocking and finishing: "stop starting, start finishing."

| Aspect | Push | Pull (Kanban) |
|---|---|---|
| What starts work | A forecast or own availability | Free capacity at the next stage |
| Queues | Grow without limit before slow stages | Bounded; saturation is visible |
| Facing a blocker | More work is started | Intake stops and the blocker is solved |
| Lead time | Variable and growing | Predictable |

**Little's law.** Formulated by John D. C. Little in 1961, it links three averages in a stable system:

```text
WIP = throughput × lead time
Lead time = WIP ÷ throughput
Throughput = WIP ÷ lead time
```

With 10 claims closed a day and 60 open, average lead time is 6 days. Doubling work in progress without expanding the bottleneck does not double output: it doubles lead time. Limiting WIP is the fastest lever to reduce it.

**Assumptions.** The law holds for averages in a **steady state**: about as much comes in as goes out, units are consistent and abandoned work is counted. If more comes in than goes out, WIP grows without end.

**Theory of constraints.** Every flow has a **constraint** or bottleneck that limits the system's output. In *The Goal*, Eliyahu Goldratt proposed five steps:

1. **Identify** the constraint: where the persistent queue forms.
2. **Exploit** it: no lost time, defect-free input and no tasks others could do.
3. **Subordinate** everything else to the constraint's pace, with WIP limits before it.
4. **Elevate** its capacity, investing only after exploiting it.
5. **Repeat** when the constraint moves.

An hour lost at the constraint is lost for the whole system; an hour gained elsewhere changes nothing.

## Worked example

Felipe draws the board with the real columns: intake, adjustment, assessment, payment.

1. **Data.** Throughput: 10 claims a day. WIP: 60. Lead time: 60 ÷ 10 = **6 days**.
2. **Constraint.** The persistent queue is at assessment: 32 claims wait for the two people who assess damage. Intake, where hiring was planned, has no queue.
3. **Exploit.** The assessors stop taking customer calls (intake takes over) and receive claims with complete documents thanks to a checklist at intake.
4. **Subordinate.** WIP limits: 8 in adjustment and 10 in assessment. When assessment is full, the rest of the team helps complete documentation.
5. **Result.** WIP falls to 30 and throughput rises to 11 a day. Lead time: 30 ÷ 11 ≈ **2.7 days**.

Hiring is reduced to one person for assessment, which is where system capacity actually increases.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Raising the WIP limit when a column fills | The alarm signal is lost | Help unblock |
| Starting new work when blocked | WIP and lead time grow | Stop starting, start finishing |
| Investing outside the bottleneck | Only inventory grows | Identify the constraint with data |
| Elevating before exploiting | Unnecessary spending | Exploit and subordinate first |
| Applying Little's law to an unstable system | The calculation misleads | Check that inflow matches outflow |
| A board with no policies | Everyone decides differently | Explicit policies per column |

## Professional judgment

People who manage flow with judgment limit work in progress and treat the limit as an alarm, not an obstacle. They use Little's law to explain with numbers why less open work means faster delivery. They find the constraint from queue data, protect it and subordinate everything else to it before investing. They make the board's policies visible. And they look for the constraint again every time the system changes.

## Checklist

- [ ] The board reflects the real stages.
- [ ] Each column has explicit policies.
- [ ] There are WIP limits per stage.
- [ ] Throughput, WIP and lead time are measured.
- [ ] The system has been checked for stability.
- [ ] The constraint is identified with data.
- [ ] The constraint is exploited and subordinated before being elevated.
- [ ] Limits are respected when a column fills up.

:::callout[Key idea]{type="key"}
With Little's law, lead time = WIP ÷ throughput: limiting work in progress is the fastest way to shorten lead times. Invest only in the constraint, and only after exploiting it.
:::
