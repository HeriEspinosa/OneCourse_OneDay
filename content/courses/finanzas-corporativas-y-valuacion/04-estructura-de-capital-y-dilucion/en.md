---
title: Capital structure, dilution and funding rounds
slug: capital-structure-and-dilution
objective: Evaluate debt versus equity and negotiate pre-money valuation, dilution and liquidation preferences in a funding round.
minutes: 50
---

## The real-world situation

Pablo is a cofounder of Rutalab, a route planning software with €2M of recurring revenue. Rutalab needs €3M to grow and has two offers. The first values the company at €16M before the investment, but includes a participating liquidation preference and requires an 18% option pool created before the round. The second values it at €12.5M, with a standard preference and a 10% pool. The team wants the first "because it is worth more." A bank also offers €3M of debt with no dilution and strict conditions. Pablo needs to compare what each option actually leaves the founders.

## The concept

**Debt or equity.** **Debt** is cheaper: the lender takes less risk, interest is usually deductible and it does not dilute ownership. But it requires fixed payments and covenants on minimum cash or maximum leverage: if one quarter goes badly, debt can sink a viable company. **Equity** requires no payments and absorbs volatility, but it is the most expensive source in the long run because it gives away part of the future value forever.

Rule of thumb: moderate debt for predictable assets and cash flows; equity for product risk, commercial expansion or R&D without collateral.

**Pre-money, post-money and ownership.**

```text
Post-money = pre-money + investment
Investor % = investment ÷ post-money
Each holder's % after the round = previous % × (1 − investor %)
```

With €3M at €12M pre-money, post-money is €15M and the investor gets 20%.

**The option pool trap.** If the term sheet requires the employee option pool to be created **within the pre-money**, its dilution falls only on existing holders. With a €15M post-money and a 10% pool (€1.5M), the effective valuation drops from 12 to €10.5M and the founders go from 80% to **70%**. Something similar happens with **post-money SAFEs**: they fix the investor's percentage at conversion, and the dilution falls on the founders.

**Liquidation preferences.** They decide who gets paid first in a sale. With a €3M investment for 20% and a sale for €10M:

| Clause | How the investor is paid | Investor | Founders |
|---|---|---|---|
| **1x non-participating** (standard) | The greater of getting €3M back or converting to 20% (€2M) | €3.0M | **€7.0M** |
| **1x participating** | Gets €3M back **and also** 20% of the remaining €7M | €4.4M | €5.6M |
| **2x non-participating** | The greater of €6M or 20% (€2M) | €6.0M | €4.0M |

In a €30M sale, with the standard clause the investor converts and takes 20% (€6M); with the participating one, the investor still takes €3M + 20% of €27M = €8.4M.

**Model the payout.** Before signing, calculate the payout waterfall in several sale scenarios: for example, 1, 3 and 10 times post-money.

## Worked example

Pablo models the three options with a €30M sale a few years from now:

1. **Offer A (€16M pre-money, 1x participating, 18% pool in the pre-money).** Post-money: €19M; investor: 3 ÷ 19 = 15.8%; pool: 18%. The founders keep 66.2%. In the sale, the investor takes €3M + 15.8% of €27M ≈ €7.3M. The founders receive 66.2% of that €27M: about **€17.9M**.
2. **Offer B (€12.5M pre-money, 1x non-participating, 10% pool).** Post-money: €15.5M; investor: 19.4%; pool: 10%; founders: 70.6%. The investor converts and takes 19.4%. The founders receive 70.6% of €30M ≈ **€21.2M**.
3. **Debt (€3M at 13%).** No dilution, but payments of about €100,000 a month and an ARR growth commitment that, if missed, lets the bank demand repayment.

Offer B leaves the founders more money despite its lower valuation. Pablo negotiates with fund B to size the pool to the real hiring plan (8%) and rules out the debt, because the risk of breaching the growth clause is high.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Choosing the highest valuation | Clauses change the payout | Model the waterfall in several scenarios |
| Accepting participating or 2x preferences | The investor is paid twice | Negotiate 1x non-participating |
| An inflated option pool in the pre-money | Hidden dilution for founders | Size it to the hiring plan |
| Debt for product risk | Fixed payments choke a bad quarter | Debt only with predictable cash flows |
| Ignoring debt covenants | A breach lets the lender demand repayment | Read and simulate the covenants |
| Not calculating post-money | The percentage is misread | Post = pre + investment |

## Professional judgment

People who negotiate a round with judgment look past the headline valuation: they calculate the post-money, the real dilution with the option pool and the payout in different sale scenarios. They prefer clean terms to a high number with clauses that take value away. They use debt when cash flows can safely service it and read its covenants as closely as the investment agreement. And they size the option pool to a real plan, because every extra point comes out of existing holders' pockets.

## Checklist

- [ ] Post-money and the investor's percentage were calculated.
- [ ] The option pool is sized to the hiring plan.
- [ ] It is clear whether the pool sits in the pre-money or the post-money.
- [ ] The payout was modeled in at least three sale scenarios.
- [ ] The type of liquidation preference is understood.
- [ ] Debt was compared with equity according to risk.
- [ ] Debt covenants are simulated.
- [ ] The decision is based on what holders receive, not the headline number.

:::callout[Key idea]{type="key"}
A higher valuation can leave the founders less money. Calculate post-money, dilution with the option pool and the payout in several scenarios before signing.
:::
