---
title: Value-based pricing, Good-Better-Best packaging, and willingness to pay
slug: value-based-pricing-and-packaging
objective: Design value-based Good-Better-Best tiers, interpret Van Westendorp ranges, and calculate how price changes impact operating margin.
minutes: 50
---

## The real-world situation

Celia leads pricing at Flotia, fleet management software for delivery companies. The price was set years ago with a simple rule: cost per vehicle plus 40%. There are three plans, but the cheapest includes almost everything, so 78% of mid-sized companies choose it and average revenue per account has been flat for two years. The top plan hides multi-factor authentication, and two large customers have complained in writing. When the board asks to raise prices, nobody knows how much customers are willing to pay or how much volume can be lost without losing money.

## The concept

**Three reference points for pricing.** **Cost-plus** only sets the **floor**: below it, you destroy cash. **Competitive parity** positions the price in the market. **Value-based pricing** uses willingness to pay (WTP), which comes from the economic benefit compared with the customer's current alternative, and sets the **ceiling**. To quantify it, use **Economic Value Estimation** (EVE):

> EVE = price of the reference alternative + positive differential value − switching costs

A competitive price usually captures 15% to 35% of the differential value, leaving the buyer an obvious return.

**Price leverage.** With a 20% operating margin, raising price 5% without losing volume lifts operating profit by 25% (5% ÷ 20%). And the volume drop you can tolerate after an increase before losing contribution margin is:

> maximum volume drop = ΔP ÷ (CM + ΔP)

where ΔP is the price increase and CM the contribution margin, both as a percentage of the current price.

**Good-Better-Best architecture.** Three tiers capture different willingness to pay through **fences**: limits on the value metric, collaboration features, integrations, governance and service levels.

| Tier | Role | Profile | Fence |
|---|---|---|---|
| Good | Low-friction entry | Small teams | Basic capacity and clear limits |
| Better | Anchor plan where most converge | Mid-sized companies | Automations, integrations, advanced collaboration |
| Best | Value capture in complex accounts | Enterprises | Single sign-on, audit logs, fine-grained permissions, service levels |

Basic security, such as multi-factor authentication, should not be a luxury of the top tier.

**Van Westendorp.** The price sensitivity meter asks customers in one segment for four thresholds: too cheap (they doubt the quality), cheap (a bargain), expensive (needs thought) and too expensive (ruled out). Crossing the cumulative curves, the acceptable range runs from the **point of marginal cheapness** (too cheap × expensive) to the **point of marginal expensiveness** (too expensive × cheap). It measures stated perception: always segment and validate with real purchases.

## Worked example

Celia redesigns the offer for mid-sized companies:

1. **Value.** The usual alternative is a spreadsheet plus a basic tracker at €8 per vehicle a month. Flotia saves about €22 per vehicle a month in fuel and planning hours, with an estimated switching cost of €2 a month in the first year. EVE = 8 + 22 − 2 = **€28**. The current €12 price captures only 18% of the differential value.
2. **Van Westendorp.** With 140 responses from mid-sized companies, the acceptable range runs from €13 to €19 per vehicle.
3. **Tiers.** Good at €11 (tracking and basic routes, up to 15 vehicles); Better at €16 (route optimization, ERP integrations, alerts); Best at €21 (single sign-on, audit logs and service levels). Multi-factor authentication moves into every plan.
4. **Volume risk.** For mid-sized accounts moving from €12 to €16 (ΔP of 33%) with a 75% contribution margin, the maximum tolerable drop is 33 ÷ (75 + 33) ≈ **31%**. Forecast churn is 6%.

Six months later, 61% of mid-sized companies choose Better and average revenue per account is up 29%.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Setting price with cost-plus | Ignores value and leaves money uncaptured | Cost as the floor; value as the ceiling |
| An overloaded entry plan | Most customers never upgrade | Fences aligned with different profiles |
| Basic security only in the top tier | Damages trust | Basic security in every plan |
| Mixing segments in Van Westendorp | The resulting range is useless | Segment before asking |
| Treating Van Westendorp as truth | It measures perception, not purchase | Validate with real offers |
| Raising price without calculating tolerable volume | Decisions made blind | Use ΔP ÷ (CM + ΔP) |

## Professional judgment

Someone who sets prices with good judgment uses cost as the floor and value as the guide. They quantify the benefit against the customer's real alternative and decide what share to capture, always leaving a visible return. They design tiers for different profiles with clear fences and do not turn basics, like security, into luxuries. They measure willingness to pay by segment and check it against real behavior. And before changing price, they calculate how much volume they can lose without losing money, because that turns an argument about opinions into a decision.

## Checklist

- [ ] I know the customer's reference alternative and the differential value.
- [ ] I have calculated EVE and the share of value I capture.
- [ ] Each tier answers a profile with different needs.
- [ ] Fences are based on the value metric, advanced features or governance.
- [ ] Basic security is in every plan.
- [ ] I have measured willingness to pay by segment.
- [ ] I have calculated the tolerable volume drop before raising the price.

:::callout[Key idea]{type="key"}
Cost sets the floor and value sets the ceiling. Quantify value against the customer's alternative, design three tiers with clear fences for different profiles and calculate how much volume you can lose before deciding on an increase.
:::
