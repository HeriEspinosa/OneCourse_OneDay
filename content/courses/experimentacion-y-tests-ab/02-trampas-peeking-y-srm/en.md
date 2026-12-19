---
title: 'Real-world traps: peeking, SRM, novelty and interference'
slug: traps-peeking-and-srm
objective: Detect internal validity failures including peeking, SRM, novelty effects, network interference and multiple comparisons in A/B tests.
minutes: 45
---

## Peeking: why stopping as soon as `p < 0.05` breaks the test

Fixed-horizon hypothesis tests (*t-tests*, *z-tests*) preserve a `5%` false positive rate **only when you inspect the p-value once** at the pre-planned sample size.

Checking the dashboard daily and stopping the moment `p < 0.05` (**peeking** or *optional stopping*) gives pure random noise repeated chances to cross the threshold. Under a true null (`H0`), daily peeking across weeks pushes the actual false positive rate from `5%` to `20–30%+` and inflates reported effect sizes.

When fast stopping matters for risk or velocity, replace naive peeking with methods built for interim looks: **Group Sequential Testing (GST)** with alpha-spending boundaries (*O'Brien-Fleming* or *Pocock*) or **always-valid p-values** (*mSPRT* / confidence sequences).

## Sample Ratio Mismatch (SRM): the canary for instrumentation bugs

**Sample Ratio Mismatch (SRM)** occurs when observed traffic counts deviate sharply from the intended split (for instance, a 50/50 test logging `50,850` vs. `49,150` users). Check it with Pearson's chi-squared goodness-of-fit test (`χ² = Σ (Oᵢ − Eᵢ)² / Eᵢ`) at a strict threshold such as `p < 0.001` (`χ² > 10.83` for two arms).

An SRM is almost never bad luck—it exposes a data or assignment defect:

- **✗ Wrong reaction**: randomly downsample the larger arm until counts match and keep reading the lift.
- **✓ Right reaction**: invalidate the readout immediately and trace the root cause (broken redirects, JS errors dropping exposure events, CDN caching serving the wrong arm, asymmetric bot filtering or triggering assignment on a post-treatment event).

## Novelty effects, network interference and multiple testing

Even with clean splits and zero peeking, three common traps distort production readouts:

| Trap | What happens in production | Diagnosis and mitigation |
|---|---|---|
| **Novelty / primacy effect** | Returning users click out of curiosity (or briefly resist change), causing lift to fade over time | Split **new vs. returning users** and track daily cohort lift across 2–4 weeks |
| **Network interference (SUTVA breach)** | Treatment spills into control (shared supply in two-sided marketplaces, social graphs, shared ad budgets) | Switch from user randomization to **cluster randomization** (geo/market) or **switchback** designs (alternating time windows) |
| **Multiple comparisons** | Testing `m` metrics or slices at `α = 0.05` explodes false alarms: `FWER = 1 − 0.95^m` (`64.2%` at `m = 20`) | Enforce one pre-registered OEC; apply **Bonferroni** (`α / m`) or **Benjamini-Hochberg** (FDR) to exploratory cuts and replicate surprises |

:::callout[Twyman's Law and the SRM rule]{type="warning"}
"Any figure that looks unusually interesting or too good to be true is probably wrong" (*Twyman's Law*). Once chi-squared flags an SRM (`p < 0.001`), no post-hoc reweighting can rescue causal validity—fix the instrumentation bug and re-run cleanly.
:::
