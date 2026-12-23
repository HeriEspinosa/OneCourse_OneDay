---
title: Building a reliable experimentation program
slug: experimentation-program
objective: Design an experimentation program with a platform, reviews, holdouts, and ethical rules, and choose between A/B tests and bandits by goal.
minutes: 50
---

## The real-world situation

Beatriz leads growth at Viajia, an online travel agency. Each team runs its own tests with different tools: some randomize by session and others by user, nobody checks SRM and results are presented in slides that get lost. This year, "winning" tests add up to +14% in bookings, but total bookings have only grown 5%. On top of that, one team tried showing higher prices to users with expensive phones, and the legal department found out from a customer. Beatriz has to turn scattered tests into a reliable program.

## The concept

**A shared platform.** A mature program has a single way to assign, log and analyze:

- Stable per-user assignment and exposure logging.
- Automatic checks for SRM and guardrail metrics.
- Standard result scorecards with confidence intervals.
- A repository of experiments with hypothesis, design, result and lesson, win or lose.

**Experiment review.** A short review before launch (hypothesis, OEC, sample size, risks) and another at close prevent most mistakes. Tests that affect prices, personal data or vulnerable users also need legal and ethical review.

**Concurrent tests.** Several tests can run on the same users if they are assigned independently: strong interactions are rare. When two tests touch the same thing (for example, two versions of the same button), they are made **mutually exclusive** through layers.

**The winner's curse.** Tests declared winners tend to overestimate their effect, because they are chosen precisely for coming out high. Adding up the effects of all winners exaggerates the real impact. A **global holdout**—a small percentage of users who receive no launches for a period—measures the true cumulative effect.

**A/B versus bandits.** A **multi-armed bandit** sends more traffic to the variant that is winning while the test is still running.

| | A/B test | Bandit |
|---|---|---|
| Goal | Learn the causal effect | Maximize the outcome during the period |
| When | Lasting changes, long-term metrics | Short-lived content: headlines, banners, promotions |
| Risk | Opportunity cost while it runs | Biased effect estimates, poor for slow metrics |

**Ethics and regulation.** Experimenting on people requires limits:

- Process personal data under the GDPR, with a legal basis and minimizing what is collected.
- Do not test deceptive designs: the Digital Services Act (Art. 25) prohibits online platforms from using interfaces that deceive or manipulate users, and the Unfair Commercial Practices Directive covers many other dark patterns.
- Do not discriminate in prices or offers by sensitive characteristics or vulnerability.
- Ask whether the test would be acceptable if it were made public.

**AI features.** They are first evaluated without users, on test sets, and then with an A/B test that includes guardrails for cost per request, latency and answer quality.

## Worked example

Beatriz builds the program in one quarter:

1. **Platform.** A single per-user assignment service, automatic SRM (alert if p < 0.001) and result scorecards with OEC, guardrails and intervals.
2. **Review.** Thirty minutes weekly with a one-page template. Pricing tests go through legal. The phone-based pricing test is cancelled.
3. **Holdout.** 5% of users are kept out of all launches for six months. Result: the real cumulative effect is **+6%**, against the +14% the winners added up to.
4. **Bandits.** Weekend deal banners, which last 48 hours, move to a bandit. Changes to search and the booking flow stay on A/B tests.
5. **Repository.** Every test, losers included, is documented and searchable.

The following year, Viajia runs 120 tests instead of 40, 15% of them win and impact estimates match the holdout.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Each team with its own tool | Results are not comparable | A shared platform |
| Not documenting losers | Failed ideas are repeated | A repository of every test |
| Adding up winners' effects | The winner's curse | A global holdout |
| Blocking concurrent tests | Learning slows down | Independent assignment and layers for conflicts |
| Using bandits for lasting changes | Biased estimates | A/B to learn, bandits for short-lived content |
| Testing dark patterns or discriminatory pricing | Harm to users and legal risk | Ethical and legal review |

## Professional judgment

People who run an experimentation program with judgment build a shared platform before increasing the number of tests. They review designs before launch and document every result. They measure cumulative impact with a holdout and distrust the sum of winners. They choose between A/B tests and bandits depending on whether they want to learn or to maximize. And they set clear ethical limits: no experiment justifies deceiving, discriminating or using data without a legal basis.

## Checklist

- [ ] There is a shared assignment and analysis platform.
- [ ] SRM and guardrails are checked automatically.
- [ ] Every test is reviewed before launch.
- [ ] Sensitive tests have legal and ethical review.
- [ ] Conflicting tests are mutually exclusive.
- [ ] There is a global holdout to measure cumulative effect.
- [ ] Bandits are used only for short-lived content.
- [ ] Every test is documented.

:::callout[Key idea]{type="key"}
A reliable program has a shared platform, prior review, a global holdout and ethical limits. The sum of winners exaggerates impact: measure it with a holdout.
:::
