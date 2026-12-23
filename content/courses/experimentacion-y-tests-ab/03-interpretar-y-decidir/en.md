---
title: Interpreting results and deciding under pressure
slug: interpreting-results-and-deciding
objective: Evaluate contradictory A/B test outcomes and justify ship, iterate or stop decisions under commercial pressure.
minutes: 50
---

## The real-world situation

Silvia is head of product at Abonea, a digital magazine subscription platform. The sales team wants to close the quarter with a new "Subscribe now" button that, according to the dashboard, has raised clicks by 4%. The sales director asks to ship it today. Silvia reviews the experiment and finds three things: there is an SRM because about 2,800 Android users are missing from the variant, first-month cancellations have risen 18%, and the primary metric—active subscriptions at 30 days—has not moved. Silvia has to decide and explain it without looking like a blocker for the sake of it.

## The concept

**Audit through four gates.** Before celebrating a result, review it in order. If a gate fails, the following ones do not count:

1. **Assignment and measurement integrity.** SRM (p < 0.001), consistent events by device and browser, no overlapping experiments. If there is an SRM, stop reading.
2. **Guardrail metrics.** Cancellations, refunds, latency, errors, support contacts. If one genuinely worsens, it vetoes the launch even if another metric rises.
3. **Primary metric and confidence interval.** Look at the effect size with its 95% interval, not just whether p < 0.05. Does the plausible range justify the cost of the change?
4. **Stability over time and segments.** Full weeks, how new and returning users evolve, and no isolated finding produced by multiple comparisons.

**Significance is not relevance.** With a lot of traffic, a tiny effect can be statistically significant and still not pay for itself. And a non-significant result does not prove there is no effect: if the interval is very wide, the test lacked power.

**Decision matrix:**

| Diagnosis | Decision | Next step |
|---|---|---|
| SRM or broken measurement | **Invalidate** | Find the cause, run an A/A test and relaunch |
| OEC ≥ MDE and guardrails fine | **Ship** | Gradual rollout, watch guardrails and keep a holdout if the risk is high |
| A diagnostic metric rises, OEC flat or a guardrail worse | **Do not ship, or iterate** | Review the misleading incentive and redesign the hypothesis |
| Neutral OEC (the interval includes 0 and rules out the MDE) | **Drop** | Document the lesson and move to another hypothesis |
| Positive OEC with a very wide interval | **Inconclusive** | Do not declare a winner; redesign or accept the opportunity cost |

**Communicating the decision.** Under commercial pressure, jargon does not persuade. A good message combines three elements: the **risk in money or customers**, a **plain explanation of the failure** and a **dated plan** to test again.

**Most ideas do not win.** In organizations with a lot of experimentation experience, most tested changes do not beat control. Preventing a bad launch creates value too.

## Worked example

Silvia applies the gates:

1. **Integrity:** a clear SRM. About 2,800 Android users are missing from the variant because of a bug in the new button. **Gate failed:** the +4% is not reliable.
2. **Guardrails** (as information, even though the test is no longer valid): first-month cancellations rise 18%. The button seems to lead people to subscribe without understanding the price.
3. **Primary metric:** active subscriptions at 30 days, unchanged.

Decision: **invalidate and do not ship**. Silvia's message to the sales director:

> "The +4% in clicks is not real: we lost 2,800 Android users because of a bug in the variant. On top of that, first-month cancellations are up 18%, which would cost us about €9,000 a month in recurring revenue. We will fix the bug and clarify the price on the button in five days, and rerun the test cleanly for two weeks."

The sales director agrees after seeing the risk in money and a concrete date. The rerun shows +3% in active subscriptions with no increase in cancellations, and the change ships gradually.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Looking at the effect first | Validity failures are ignored | Audit in order: integrity, guardrails, OEC, stability |
| Deciding on p < 0.05 alone | Significance is not relevance | Look at the interval and the MDE |
| Reading "not significant" as "no effect" | Power may be lacking | Check the interval width |
| Shipping on a diagnostic metric | Clicks are not value | Decide on the OEC |
| Answering with jargon | Does not persuade the business | Risk in money, explanation and a dated plan |
| Shipping to everyone at once | A bug reaches everyone | Gradual rollout and a holdout |

## Professional judgment

People who interpret experiments with judgment audit before celebrating and always follow the same order: integrity, guardrails, primary metric and stability. They distinguish significance from practical relevance and do not confuse a neutral result with a null effect. They decide with the agreed matrix, not with the pressure of the moment. They explain their decisions in business language, with the risk quantified and a concrete plan. And they document every experiment, win or lose, because what is learned from dropped ideas has value too.

## Checklist

- [ ] Integrity was checked (SRM, events, overlaps).
- [ ] All guardrail metrics were reviewed.
- [ ] The OEC was evaluated with its confidence interval.
- [ ] The effect was compared with the MDE.
- [ ] Stability over time and between new and returning users was reviewed.
- [ ] The decision follows the agreed matrix.
- [ ] The message includes risk, explanation and a dated plan.
- [ ] The experiment was documented.

:::callout[Key idea]{type="key"}
Audit before deciding: integrity, guardrails, the primary metric with its interval, and stability. Blocking a misleading launch, with the risk explained and a plan to rerun, also creates value.
:::
