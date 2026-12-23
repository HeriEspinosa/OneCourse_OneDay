---
title: Deciding with evidence thresholds
slug: deciding-with-evidence-thresholds
objective: Evaluate experiment results against pre-set thresholds and minimum samples to decide whether to build, keep testing, or discard a solution.
minutes: 50
---

## The real-world situation

Every Monday, Facturia's trio reviews its experiments. Last week, a test expected 60 % of users to fix the data after a warning and 45 % did. The head of sales said "We almost made it, let's go ahead." In another test, four out of four users understood a prototype and someone proposed calling it validated. Leaving the meeting, Marta, the product manager, has the feeling that decisions depend on the enthusiasm of whoever speaks loudest. Marta wants a system that decides with rules agreed before seeing the data.

## The concept

**Set the rules before looking.** Confirmation bias makes any result look good enough when an idea is wanted. The defense is to write down before starting which result confirms the assumption and which discards it. That way, the decision is made when the experiment is designed, when there is still nothing to defend.

**Three zones, not two.** A single threshold forces decisions on ambiguous results. It is better to define two thresholds:

| Zone | Rule | What to do |
|---|---|---|
| Confirmed | Rate ≥ success threshold | Move to the next assumption or build |
| Inconclusive | Between the two thresholds | Redesign or extend the test |
| Discarded | Rate < discard threshold | Drop or change the solution |

**Minimum sample.** With very few observations, chance dominates. Four out of four confirms nothing if the agreed minimum was six. Below the minimum sample, the result is **insufficient**, whatever the rate. Discovery samples are usually small, so thresholds should have some margin. If the decision requires statistical precision, the right tool is an A/B test in production, not a discovery test.

**Strength of evidence.** David Bland, in *Testing Business Ideas*, distinguishes weak from strong evidence:

- **Weak:** what people say, their opinions and what they think they would do.
- **Strong:** what people do, especially when it costs them something, such as time, money, real data or reputation.

80 % saying "I'm interested" in a survey weighs less than 10 % leaving their email at a fake door or 60 % fixing real data.

**Critical and secondary assumptions.** Not all assumptions weigh the same. If a **critical** one fails (a leap of faith from the map), the solution is discarded or rethought, however well the rest goes. If a **secondary** one fails, it is logged as a risk to manage, but it does not stop the decision.

**Deciding means build, persevere or discard.**

- **Build** only when every critical assumption is confirmed.
- **Keep testing** when any is inconclusive or has an insufficient sample.
- **Discard** when a critical assumption falls below the discard threshold.

Discarding in time is a discovery success: the trio has saved weeks of engineering. Keeping an idea because of what has already been invested in it is the sunk cost fallacy.

## Worked example

Marta creates a shared experiment log and applies it in the Monday review.

1. **Log.** Each experiment has its assumption, whether it is critical, the participants, how many show the behavior, the success threshold, the discard threshold and the minimum sample.
2. **Error warnings.** 14 of 31 fix the data after the warning: 45 %. The success threshold was 60 % and the discard threshold 30 %. The result is **inconclusive**: the team does not move forward, even if "we almost made it." The trio redesigns the warning and repeats the test.
3. **VAT prototype.** Four out of four understand it, but the minimum sample is six. The result is **insufficient**: two more sessions are completed.
4. **Payment reminders.** For the new opportunity, a fake door shows "Remind overdue payments" to 400 users and 36 click: 9 %, above the agreed 8 %. A concierge test with 10 accounts gets 6 to activate manual reminders: 60 %, right at the threshold. Both critical assumptions are confirmed and the decision is to **build**.
5. **Pending risk.** The cost of sending reminders by SMS, a secondary assumption, has no data yet. It stays logged as a risk and will be tested during the build.

The review takes twenty minutes and nobody argues about the result: the rules were agreed beforehand.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Setting the threshold afterwards | It bends to what is wanted | Write it down before starting |
| A single threshold | Forces ambiguous results | Success, inconclusive and discard zones |
| Ignoring the minimum sample | Chance decides | Insufficient until reached |
| Counting opinions as strong evidence | Demand is overestimated | Prioritize behavior with a cost |
| Treating all assumptions the same | Blocking or risking without criteria | Separate critical from secondary |
| Continuing because of past investment | Sunk cost fallacy | Discarding in time is a success |

## Professional judgment

A good trio agrees on decision rules before seeing the data and respects them. It defines success, inconclusive and discard zones, requires a minimum sample and values what people do over what they say. It builds only when every critical assumption is confirmed, logs secondary risks and celebrates discarding in time as much as getting it right.

## Checklist

- [ ] Thresholds are written before starting.
- [ ] There is a success threshold and a discard threshold.
- [ ] There is a minimum sample.
- [ ] Evidence is behavioral, not opinion.
- [ ] Critical assumptions are flagged.
- [ ] Building happens only with every critical assumption confirmed.
- [ ] Secondary failures are logged as risks.
- [ ] Discarding in time is treated as a success.

:::callout[Key idea]{type="key"}
Decide with rules written before seeing the data: success, inconclusive and discard zones, and a minimum sample. Build only when every critical assumption is confirmed.
:::
