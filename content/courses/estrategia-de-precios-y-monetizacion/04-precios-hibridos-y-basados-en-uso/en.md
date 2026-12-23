---
title: Hybrid and usage-based pricing for AI products
slug: hybrid-and-usage-based-pricing
objective: Design hybrid pricing with a base fee, included units, usage tiers, and caps while controlling the variable cost of AI products.
minutes: 50
---

## The real-world situation

Íñigo is co-founder of Atiendo, an AI agent that resolves customer queries by chat and email. Atiendo started by charging €79 per human agent a month, like traditional support software. But the product reduces the number of human agents customers need: the best customers pay less and less. At the same time, every resolution consumes language model compute, and some high-volume customers generate more cost than they pay: gross margin has fallen to 38%. One customer on an "unlimited" plan generated a provider bill that wiped out a quarter's margin.

## The concept

**Why AI changes pricing.** Traditional software has a near-zero marginal cost; an AI product has a **variable cost** for every use (inference, tools, human review). And if it automates work, per-user pricing makes revenue fall when the product works best. That is why **hybrid models** are spreading: a predictable base fee plus a usage or outcome component.

**Possible billing units.**

| Unit | Advantage | Risk |
|---|---|---|
| Generic credits | Flexible across many features | The customer does not understand what they buy |
| Units of work (queries, documents) | Easy to measure | They do not distinguish success from failure |
| Outcomes (queries resolved with no human intervention) | Aligned with value | Require a verifiable, agreed definition |

**Elements of a hybrid plan.**

- **A base fee** with an **included** volume: gives predictability and covers fixed costs.
- **Overage tiers:** a price per unit above what is included. In **graduated tiers**, each tier charges only the units that fall into it; in volume tiers, the whole overage is charged at the rate of the tier reached. Graduated tiers avoid sudden jumps in the bill.
- **Commitments and prepaid credits:** the customer buys in advance at a better price; credits are consumed against the overage.
- **Caps and alerts:** a monthly spend cap and alerts at 50%, 80% and 100% protect customers from surprise bills.

**Margin and cost to serve.** The unit price must cover variable cost with margin: if a resolution costs €0.15 in compute and review, a €0.50 price leaves a 70% gross margin per unit. Track margin per customer, because a few heavy users can wipe out the total.

**Transparency.** A real-time usage dashboard, a clear definition of the unit and bills that show the breakdown by tier turn variable usage into something a buyer can budget for.

## Worked example

Íñigo redesigns the plans:

1. **Unit.** "Resolution": a query closed by the agent with no human intervention and not reopened within 72 hours. Measurable and tied to value.
2. **Professional plan.** €299 a month with 1,000 resolutions included. Graduated overage: the first 1,000 extra resolutions at €0.90, from 1,001 to 4,000 at €0.70 and the rest at €0.50.
3. **Bill for a customer with 6,500 resolutions.** Overage: 5,500. First tier: 1,000 × 0.90 = €900. Second: 3,000 × 0.70 = €2,100. Third: 1,500 × 0.50 = €750. Overage: €3,750. Total: **€4,049**.
4. **A customer with a cap and credits.** Another customer with the same usage has a €1,500 overage cap and €200 in prepaid credits: they pay 299 + 1,500 − 200 = **€1,599**. On reaching 80% of the cap, they get an alert to decide whether to raise it or move to a higher plan.
5. **Margin.** With an average cost of €0.15 per resolution, gross margin is back at 71%.

Higher-volume customers pay more, but at a decreasing unit price and with no surprises.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Per-user pricing for a product that replaces work | Revenue falls with success | Base plus usage or outcome |
| "Unlimited" plans with high variable cost | Heavy customers destroy the margin | Included volume plus overage |
| Opaque credits | The customer does not know what they buy | Units the customer understands |
| Outcome pricing with no verifiable definition | Disputes over every bill | An agreed, measurable definition |
| Usage with no caps or alerts | Surprise bills and churn | Caps, alerts and a usage dashboard |
| Not measuring margin per customer | Loss-making accounts are found too late | Cost to serve per account |

## Professional judgment

Someone who prices AI products with good judgment starts from two numbers: the value the customer gets and the variable cost of serving them. They choose a unit the customer understands and that grows with value, ideally a verifiable outcome. They combine a predictable base with graduated usage tiers, prepaid commitments and caps with alerts so spend can be budgeted. They track margin per customer and per unit, because model costs change. And they test plans with simulated bills for real customers before publishing them.

## Checklist

- [ ] I know the variable cost per unit and the target gross margin.
- [ ] The billing unit is understandable and tied to value.
- [ ] If I charge per outcome, the definition is verifiable and agreed.
- [ ] The plan has a base, included volume and graduated overage tiers.
- [ ] There are commitments or prepaid credits for predictable customers.
- [ ] There are spend caps and usage alerts.
- [ ] I measure margin per customer and have simulated real bills.

:::callout[Key idea]{type="key"}
AI products carry variable cost and replace work: charge a predictable base plus usage or outcome, with graduated tiers, prepaid credits and caps with alerts. Watch margin per customer and make every bill understandable and budgetable.
:::
