---
title: 'Real-world traps: peeking, SRM, novelty and interference'
slug: traps-peeking-and-srm
objective: Detect internal validity failures including peeking, SRM, novelty effects, network interference and multiple comparisons in A/B tests.
minutes: 50
---

## The real-world situation

Andrés is a data analyst at Tiquet, a concert ticketing app. Every morning the team checks the dashboard for the new event page test. On day four, the p-value drops below 0.05 and someone proposes stopping and shipping. Andrés notices something else: the test was configured at 50/50, but there are 50,850 users in control and 49,150 in the variant. The team has also looked at 20 segments and is celebrating that "on low-end Android it is up 12%." The result looks too good.

## The concept

**Peeking: look and stop.** Classic statistical tests (*z*-test, *t*-test) guarantee a 5% false positive rate **only if you look at the result once**, when the planned sample is reached. If you check every day and stop as soon as p < 0.05 appears, noise has many chances to cross the threshold: with daily checks over weeks, false positives can climb from 5% to 20–30% or more, and the reported effect is exaggerated.

If you need to be able to stop early, use methods built for frequent looks: **group sequential tests** with alpha-spending boundaries (O'Brien-Fleming, Pocock) or **always-valid p-values** (mSPRT, confidence sequences).

**SRM: the split does not add up.** A Sample Ratio Mismatch occurs when the actual user split differs from the configured one by more than chance explains. It is checked with the chi-square test:

```text
χ² = Σ (observed − expected)² ÷ expected
```

With two groups, a strict threshold of p < 0.001 is common, which corresponds to χ² > 10.83. An SRM is almost never bad luck: it signals an assignment or measurement failure. Typical causes:

- Redirects that fail in one variant.
- JavaScript errors before exposure is logged.
- Cache or CDN serving the wrong variant.
- Different bot filtering in each group.
- Exposure logged after an event the change itself affects.

With an SRM, the result is **not valid**. Randomly trimming the larger group does not fix it: you must find the cause, fix it and rerun the test.

**Novelty or primacy effect.** Regular users may click out of curiosity (novelty) or reject the change at first (primacy), and the effect shifts over the days. It is detected by separating new and returning users and watching how the effect evolves over two to four weeks.

**Interference between groups.** If the treatment affects control—shared couriers or inventory in a marketplace, social networks, bidding budgets—the independence assumption (SUTVA) breaks. Use **cluster randomization** (city, market) or **switchback** designs, which alternate time windows.

**Multiple comparisons.** Looking at many metrics or segments multiplies false positives: the probability of at least one is 1 − 0.95^m. With 20 comparisons, **64%**. Keep a single pre-registered OEC and, in exploratory analysis, correct with **Bonferroni** (α ÷ m) or **Benjamini-Hochberg**, and replicate whatever you find.

**Twyman's law:** any figure that looks interesting or surprising is probably wrong.

## Worked example

Andrés stops the discussion and checks in order:

1. **SRM.** Expected: 50,000 per group. χ² = (850² + 850²) ÷ 50,000 = **28.9**, far above 10.83 (p < 0.001). The result is not valid.
2. **Cause.** Breaking it down by device, about 1,700 variant users on old Android are missing: the new page throws a JavaScript error before logging exposure. Those users, probably the ones who convert worst, drop out of the analysis and the variant looks better.
3. **Peeking.** Even without the SRM, stopping on day four because p < 0.05 is not valid: the plan was 14 days.
4. **Segments.** The "+12% on low-end Android" is one of 20 cuts. With Bonferroni, the threshold would be 0.05 ÷ 20 = 0.0025, and the segment does not pass it.

The team fixes the bug, runs a one-week **A/A test** to confirm the split is correct and relaunches the experiment with a review at the end of the two weeks. The real effect is +2%, within the noise.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Stopping as soon as p < 0.05 | False positives far above 5% | Fixed sample or sequential methods |
| Ignoring the SRM | Decisions on biased data | Check SRM before reading results |
| Trimming the larger group | Does not remove the bias | Find the cause and rerun |
| Measuring only the first days | The novelty effect misleads | Observe 2–4 weeks and separate new and returning users |
| Randomizing per user with shared resources | Control is affected too | Clusters or switchback |
| Hunting for the winning segment | Multiple comparisons | A pre-registered OEC and corrections |

## Professional judgment

People who analyze experiments with judgment first check that the test is valid and only then look at the effect. They treat an SRM as a technical failure that invalidates the result. They respect the planned duration or use sequential methods when they need to stop early. They are suspicious of results that look too good, separate new and returning users, and choose the randomization unit with interference in mind. And they treat segment findings as hypotheses for a new test, not as conclusions.

## Checklist

- [ ] The test is reviewed at the end or with a sequential method.
- [ ] SRM is checked before reading results.
- [ ] An SRM leads to investigating and rerunning, not to correcting data.
- [ ] An A/A test was run when the setup was new.
- [ ] New and returning users are separated.
- [ ] The randomization unit avoids interference.
- [ ] There is a single pre-registered OEC.
- [ ] Exploratory segments are corrected and replicated.

:::callout[Key idea]{type="key"}
Before reading the effect, check that the test is valid: no SRM, no look-and-stop, no interference and no hunting for the winning segment. A surprising result is usually a mistake.
:::
