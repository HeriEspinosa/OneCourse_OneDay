---
title: Usability testing and finding evaluation
slug: usability-testing-and-evaluation
objective: Design usability tests with realistic tasks, behavioral metrics, severity ratings, and proper sample sizes.
minutes: 50
---

## The real-world situation

Aprobia has designed the approval reminder flow that came out of the interviews. Hugo wants to test it "with 5 users, like Nielsen says," and the tasks are already written: "Go to Approvals > Pending and click 'Remind'." Hugo also wants to tell leadership that "80% of users complete it." Noelia sees three problems: the tasks dictate the clicks, 5 people cannot support a reliable percentage and nobody has defined what completing the task means.

## The concept

**Realistic tasks without hints.** A usability test observes whether people achieve real goals with a prototype or product. The most common mistake is copying interface labels into the task, which turns the test into dictation.

- **Task with hints:** "Go to Settings > Billing and click 'Change card'."
- **Realistic task:** "Your team's card expires this week; make sure the next charge goes to the card ending in 4821."

Each task must be realistic, actionable and verifiable, with a success criterion written before the session. Qualitative tests use the **think-aloud** protocol; because talking changes the pace, studies that measure time use silent execution.

**Moderated or unmoderated.**

| Criterion | Moderated (live) | Unmoderated (remote) |
|---|---|---|
| Best for | Early prototypes and complex flows | Live product or stable prototypes |
| Depth | Allows follow-up questions at a blocker | Captures only what the task asks |
| Scale | 5–8 sessions per round | 20–50 or more participants |
| Risk | The moderator steps in too early | Badly written tasks ruin the sample |

**Behavioral metrics.** ISO 9241-11 defines usability through effectiveness, efficiency and satisfaction. Three basic metrics:

- **Success rate:** those who complete the task without help, divided by attempts.
- **Time on task:** the **median** or geometric mean of successful attempts, because a single long blocker distorts the arithmetic mean.
- **Errors:** wrong clicks, dead ends or rejected input.

**Severity.** Nielsen's 0-to-4 scale combines frequency, impact and persistence: 0 is not a problem, 1 cosmetic, 2 minor, 3 major (delays or frustrates; high priority) and 4 catastrophic (prevents completing the task; fix before launch).

**The nuance of 5 users.** The Nielsen and Landauer (1993) model estimates the probability of detecting a problem that affects a proportion `p` of users with `n` participants:

```text
P(detect it at least once) = 1 - (1 - p)^n
```

With `p = 0.31`, the average from their studies, 5 people detect about **84%** of frequent problems, within a **homogeneous profile** and in **formative** tests that repeat: test, fix, test again. But it is not enough for everything:

- Infrequent problems (`p = 0.10`) have only a **41%** chance of appearing with 5 people.
- With **different profiles** (approvers and administrators), you need 3 to 5 people per profile.
- **Quantitative benchmarks** with useful confidence intervals need 20 to 40 participants or more.

## Worked example

Noelia redesigns the test with Hugo.

1. **Tasks.** "A €2,300 invoice has gone five days without approval and is due Friday. Get it approved on time." Success: a reminder is sent to the right person in under 3 minutes, without help.
2. **Round 1.** 5 people who approve invoices, moderated, thinking aloud. 3 of 5 complete the task. Successful times: 95, 120 and 140 seconds; median, 120.
3. **Findings.** Two people cannot find who is blocking the invoice because the name only appears on hover (severity 4). Three are unsure whether the reminder was sent, because there is no confirmation (severity 3).
4. **Fix and round 2.** With the name visible and a confirmation message, 5 of 5 complete the task and the median drops to 70 seconds. A new problem appears, previously hidden by the blocker: the reminder does not allow adding a note (severity 2).
5. **The figure for leadership.** Noelia does not present "100%": with 5 people the confidence interval is too wide. Noelia proposes an unmoderated test with 40 participants for the benchmark.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Tasks that dictate clicks | It measures reading, not usability | Realistic goals without interface labels |
| Undefined success | Each observer decides differently | Success criterion written beforehand |
| Arithmetic mean of times | One blocker distorts it | Median or geometric mean of successes |
| Percentages from 5 people | Interval too wide | Benchmark with 20–40 or more |
| One big study | Blockers hide other problems | Short iterative rounds |
| Findings without severity | They cannot be prioritized | 0-to-4 scale |

## Professional judgment

Usability evaluators with judgment write tasks that set goals, not routes, define success before observing and choose between moderated and unmoderated tests according to the question. They use 5 people per profile to find and fix problems in rounds, but never present percentages from small samples: to measure, they enlarge the sample and report confidence intervals.

## Checklist

- [ ] Tasks are goals without interface labels.
- [ ] Each task has a written success criterion.
- [ ] The test type fits the question.
- [ ] Success, time (median) and errors are measured.
- [ ] Each finding has a 0-to-4 severity.
- [ ] There are 3 to 5 participants per profile per round.
- [ ] Severity 3 and 4 problems are revalidated.
- [ ] Benchmarks use large samples with intervals.

:::callout[Key idea]{type="key"}
Test with real goals, not instructions. Five people per profile are enough to find and fix problems in iterative rounds, but not to measure: percentages presented to leadership need large samples and confidence intervals.
:::
