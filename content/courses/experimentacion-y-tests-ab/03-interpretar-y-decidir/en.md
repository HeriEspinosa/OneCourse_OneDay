---
title: Interpreting results and deciding under pressure
slug: interpreting-results-and-deciding
objective: Evaluate contradictory A/B test outcomes and justify ship, iterate or stop decisions under commercial pressure.
minutes: 50
---

## A four-gate audit protocol

Before celebrating a green headline ("+4% clicks"), audit every experiment in strict sequence. If an early gate fails, downstream lift numbers lose causal validity:

1. **Assignment and telemetry integrity**: verify SRM (`p < 0.001`), event parity across devices/browsers and absence of colliding experiments. If SRM fires, **stop reading metrics**—the readout is untrustworthy.
2. **Guardrail metrics**: inspect cancellations, refunds, p95 latency, errors and support volume. A real guardrail regression vetoes launch even when a surface metric improves.
3. **Primary metric (OEC) and confidence interval**: judge the effect size alongside its 95% CI, not `p < 0.05` alone. Check whether the plausible range clears practical engineering and business costs.
4. **Temporal stability and segments**: confirm complete weekly cycles, new vs. returning user trajectories (novelty) and filter out exploratory slice noise from multiple comparisons.

## Decision matrix: ship, iterate or stop

Translate your technical audit into an unambiguous call before walking into the review:

| Audit outcome | Right decision | Concrete next step |
|---|---|---|
| **SRM or broken telemetry** | **Invalidate** | Trace root cause by platform, confirm clean split with an A/A check and re-run |
| **OEC ≥ MDE & guardrails healthy** | **Ship** | Roll out progressively while monitoring guardrails (or keep a small holdout on high-risk bets) |
| **Clicks up, OEC flat or guardrail down** | **Block / Iterate** | Remove misleading friction or copy (Goodhart's Law) and test a revised hypothesis |
| **OEC flat (CI spans 0, excludes MDE)** | **Stop (No ship)** | Log the learning and move capacity to higher-leverage bets without sunk-cost bias |
| **Directional OEC with very wide CI** | **Inconclusive** | Do not call a winner; redesign for larger impact or stop if upside cannot justify cost |

## Defending the call under commercial pressure

When stakeholders push to close the quarter on a "+4% clicks" headline, pure statistical jargon triggers pushback and stalls alignment:

- **✗ Weak argument**: "Chi-squared hit 78.4 and violates our inference assumptions."
- **✓ Executive argument**: "The +4% click lift is skewed because a bug dropped 2,800 Android users from the variant; meanwhile cancellations jumped +18%, which erodes recurring revenue. If we patch the crash and clarify the upgrade copy within 5 days, we can re-run a clean test."

Always pair three pieces: **quantified business risk**, a **plain-language explanation of the data flaw** and a **time-boxed remediation path**.

:::callout[Blocking a bad rollout creates real value]{type="key"}
In mature experimentation teams, 65% to 90% of tested ideas fail to beat control. A strong A/B program is not measured by how many green banners ship, but by catching illusory click wins before they drive cancellations and erode customer trust.
:::
