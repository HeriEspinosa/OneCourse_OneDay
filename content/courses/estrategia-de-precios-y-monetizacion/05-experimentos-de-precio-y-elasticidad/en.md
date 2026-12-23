---
title: Price experiments and price elasticity of demand
slug: price-experiments-and-elasticity
objective: Design ethical price experiments and calculate elasticity and revenue per visitor to decide price changes with data.
minutes: 50
---

## The real-world situation

Nerea leads growth at Lectora, an ebook subscription app priced at €6.99 a month. Leadership wants to move to €8.99. An analyst proposes an A/B test: half of users see €6.99 and the other half €8.99, including existing customers at renewal. Two days in, a user posts screenshots of both prices on social media and asks why their price is higher than their partner's. On top of that, the test was stopped after a week with a "winner" based on conversion, without looking at what happened to renewals.

## The concept

**Price elasticity of demand.** It measures how much quantity demanded changes when price changes:

> elasticity = % change in quantity ÷ % change in price

If its absolute value is below 1, demand is **inelastic**: raising the price increases revenue. If it is above 1, demand is **elastic**: raising the price reduces revenue. Elasticity varies by segment, channel and price level.

**The right metric.** Conversion alone misleads: a higher price almost always converts less. Compare:

- **Revenue per visitor** (RPV) = price × conversion rate.
- **Retention and refunds** at 30, 60 and 90 days.
- **Cumulative revenue per visitor** over a horizon that includes renewals.

**Ethical, reliable design.**

- **Test with new customers**; never change existing customers' prices as part of an experiment.
- **Split by market, channel or period** when showing different prices to similar people at the same time could feel unfair or clash with consumer law; you can also test presentation (plans, anchors, billing period) instead of price.
- **Sample size and duration** calculated before starting, including at least one renewal cycle.
- **One variable** at a time and a decision rule written in advance.

**Other techniques.** **Conjoint analysis** measures how much customers value each attribute of a plan; the **Gabor-Granger** method asks about purchase intent at different prices. They help before an experiment, but they measure intent, not purchase.

## Worked example

Nerea stops the test and redesigns it:

1. **Population.** Only new users in one country, for six weeks; every other country stays at €6.99. Existing customers are not included.
2. **Hypothesis and rule.** "Moving to €8.99 raises 90-day revenue per visitor by at least 5% without raising refunds by more than one point."
3. **Conversion results.** 4.0% at €6.99 versus 3.4% at €8.99. Conversion falls 15% with a 28.6% higher price: elasticity ≈ −0.52, **inelastic** demand.
4. **Revenue per visitor.** 6.99 × 0.040 = €0.280 versus 8.99 × 0.034 = €0.306: +9.3%.
5. **90-day horizon.** With retention of 80% and 70% in months 2 and 3 at €6.99, and 78% and 66% at €8.99, cumulative revenue per visitor is €0.699 versus €0.746: **+6.7%**, above the threshold. Refunds rise 0.4 points.

Decision: apply €8.99 to new customers in every country, with a €79.99 annual plan as an alternative, and announce an increase to existing customers, with advance notice, at their next renewal.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Changing existing customers' prices in an experiment | Damages trust and may create legal issues | Test only with new customers |
| Showing different prices to similar people at once | Feels unfair | Split by market, channel or period |
| Deciding on conversion alone | Ignores the price charged | Revenue per visitor |
| Stopping the test before renewals | Retention is ignored | Include at least one renewal cycle |
| Changing several things at once | Nobody knows what caused the effect | One variable per experiment |
| Treating intent surveys as purchases | People say something different from what they do | Validate with real behavior |

## Professional judgment

Someone who experiments with prices with good judgment remembers that price is a promise to customers, not just a variable. They design tests that do not break that promise: new customers, splits by market or period and never covert changes for people already paying. They define the hypothesis, sample, duration and decision rule before starting. They measure revenue per visitor and retention over a horizon that includes renewals, not just day-one conversion. And they use surveys and conjoint analysis for direction, but decide with real behavior.

## Checklist

- [ ] The experiment affects only new customers.
- [ ] The split (market, channel or period) avoids different prices for similar people at once.
- [ ] Hypothesis, sample, duration and rule are written before starting.
- [ ] I measure revenue per visitor, not just conversion.
- [ ] The horizon includes at least one renewal cycle.
- [ ] I calculate elasticity by segment.
- [ ] I change only one variable per test.

:::callout[Key idea]{type="key"}
A price experiment answers a business question without breaking trust: test with new customers, compare revenue per visitor and retention over a horizon that includes renewals and decide with a rule set in advance.
:::
