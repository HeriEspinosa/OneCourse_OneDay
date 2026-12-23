---
title: Time value of money and WACC
slug: time-value-of-money-and-wacc
objective: Calculate present value, future value, after-tax cost of debt and WACC to discount future cash flows according to their risk.
minutes: 50
---

## The real-world situation

Ignacio is CFO of Cerámicas Levante, a 300-employee tile manufacturer. The committee must decide whether to invest in a new kiln line. The engineering team presented a plan that adds up the next ten years of savings as if they all arrived today, and compared it with the investment cost. To discount, someone used the interest rate on the bank's loan offer, 6%, because "that is what money costs us." Under those assumptions, any project looks profitable. Ignacio needs a discount rate that reflects the real risk.

## The concept

**Why a euro today is worth more than tomorrow.** For three reasons that add up: **opportunity cost** (money can be invested today), **inflation** (loss of purchasing power) and **risk** (it may never be collected). Adding cash flows from different dates without adjusting them is like adding different currencies.

With a periodic rate *r*:

```text
Future value:   FV = PV × (1 + r)^n
Present value:  PV = FV ÷ (1 + r)^n
Implied rate:   r  = (FV ÷ PV)^(1/n) − 1
```

At 10% a year, €10,000 today becomes €13,310 in three years (10,000 × 1.10³), and €13,310 in three years is worth €10,000 today. The higher the rate or the further away the payment, the lower the present value:

| Future cash flow | Term | PV at 6% | PV at 10% | PV at 15% |
|---|---|---|---|---|
| €100,000 | 3 years | €83,962 | €75,131 | €65,752 |
| €100,000 | 7 years | €66,506 | €51,316 | €37,594 |

**The cost of capital (WACC).** For a project with risk similar to the business, the discount rate is the **WACC** (Weighted Average Cost of Capital): the minimum return that lenders and shareholders require together.

```text
WACC = (E ÷ V) × Ke + (D ÷ V) × Kd × (1 − t)      with V = E + D
```

- **Weights.** They use **market values** of equity (E) and financial debt (D), not book values.
- **Cost of equity (Ke).** Often estimated with **CAPM**: Ke = Rf + β × market risk premium. Rf is the long-term government bond yield and β the stock's sensitivity to the market.
- **After-tax cost of debt.** Because interest is usually deductible (within each country's limits), the net cost is Kd × (1 − t): the **tax shield**.

**The rate depends on the project's risk, not on how it is financed.** Paying for a risky project with a cheap loan does not make it less risky. A project much riskier than the usual business needs a rate above the WACC.

**Consistency.** Nominal cash flows with a nominal rate, real cash flows with a real rate, and the same currency for both.

## Worked example

Ignacio calculates Cerámicas Levante's WACC:

1. **Cost of equity.** Rf = 3.5%, β = 1.2 and a 5.5% market premium: Ke = 3.5% + 1.2 × 5.5% = **10.1%**.
2. **Cost of debt.** The bank charges 6% and the tax rate is 25%: 6% × 0.75 = **4.5%**.
3. **Market weights.** Equity valued at €180M and debt of €120M: V = €300M, 60% equity and 40% debt.
4. **WACC:** 0.60 × 10.1% + 0.40 × 4.5% = **7.86%**.

Had book equity of €60M been used, the weights would be 33% and 67%, and the WACC would fall to 6.4%. That rate is too low and would make unprofitable projects look profitable.

With 7.86%, Ignacio discounts the kiln savings again year by year. The present value of the savings is almost a third lower than the simple sum the engineering team had presented, and the project, while still creating value, now competes with other alternatives on equal terms.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Adding cash flows from different years without discounting | Ignores the time value of money | Discount each cash flow to today |
| Using the loan rate as the discount rate | Ignores the cost of equity and risk | Use the risk-adjusted WACC |
| Weighting with book values | Usually lowers WACC artificially | Market-value weights |
| Forgetting the tax shield | Overstates the cost of debt | Kd × (1 − t) |
| Mixing currencies or inflation | Distorted value | Consistent cash flows and rate |
| The same WACC for every project | Risky projects look better | Adjust the rate to project risk |

## Professional judgment

People with financial judgment never add money from different dates without discounting it. They calculate WACC with market values, explain where each component comes from and check that the currency and inflation of the cash flows match those of the rate. They separate project risk from the source of financing. And they present the rate with its assumptions, because small changes shift the value of distant cash flows a lot.

## Checklist

- [ ] All cash flows are discounted to the same date.
- [ ] Ke is estimated with explicit assumptions.
- [ ] The cost of debt is after tax.
- [ ] Weights are at market value.
- [ ] The rate reflects the project's risk.
- [ ] Currency and inflation are consistent.
- [ ] The rate's assumptions are documented.
- [ ] How much the result changes with the rate has been checked.

:::callout[Key idea]{type="key"}
A euro tomorrow is worth less than a euro today. To compare, discount each cash flow with a WACC calculated at market values and adjusted to the project's risk, not with the loan rate.
:::
