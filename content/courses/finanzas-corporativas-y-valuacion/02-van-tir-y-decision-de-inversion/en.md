---
title: NPV, IRR and capital budgeting decisions
slug: npv-irr-and-capital-budgeting
objective: Calculate project NPV and payback, and choose among mutually exclusive investments without falling into IRR traps.
minutes: 50
---

## The real-world situation

Álvaro is the controller at Envasados Ribera, a food packaging company. There is budget for only one of two investments: a small upgrade to an existing line or a new recyclable packaging line. The plant director backs the small upgrade because it has a 31% IRR and pays back sooner. On top of that, the new line's model includes the €50,000 market study already paid for and ignores that part of its sales will replace current products. Álvaro has to put the analysis in order before the committee meets.

## The concept

**NPV: the main criterion.** **Net present value** measures how much wealth, in today's euros, a project adds above its opportunity cost *r* (usually the risk-adjusted WACC):

```text
NPV = −I₀ + CF₁ ÷ (1 + r) + CF₂ ÷ (1 + r)² + … + CFₙ ÷ (1 + r)ⁿ
```

An independent project is accepted if NPV is above 0 and rejected if it is below.

**Which cash flows count.** Only **incremental after-tax cash flows**: what changes if the project is approved. They include investment in working capital (and its recovery at the end) and **cannibalization** of existing products. **Sunk costs**, already paid, stay out because they do not change with the decision.

**Other indicators:**

| Indicator | What it measures | Rule | Limitation |
|---|---|---|---|
| **NPV** | Wealth created in today's euros | Accept if > 0 | Needs a discount rate |
| **IRR** | Rate at which NPV is 0 | Accept if IRR > WACC (conventional cash flows) | Fails with scale, reinvestment and sign changes |
| **Payback** | Years to recover the investment | Below the maximum accepted period | Ignores the time value of money and later cash flows |
| **Profitability index** | PV of cash flows ÷ investment | Accept if > 1 | Useful with a capped budget; ignores scale |

**Discounted payback** corrects for the time value of money, but still ignores what happens after the payback point.

**Why NPV rules for mutually exclusive projects.** If only one can be done, IRR misleads for three reasons:

1. **Scale:** a small project can have a huge IRR and create little wealth.
2. **Reinvestment:** IRR assumes intermediate cash flows are reinvested at the IRR itself; NPV assumes the cost of capital, which is more realistic.
3. **Non-conventional cash flows:** if the sign changes more than once (for example, decommissioning costs at the end), there may be several IRRs or none.

**Watch the spreadsheet.** Excel's NPV function discounts the first value as if it occurred at the end of year 1. The initial investment is added outside: `=NPV(rate, cash_flows) + investment`. For irregular dates, use XNPV.

## Worked example

Álvaro cleans up the new line's cash flows: removes the €50,000 study already paid for and subtracts each year the margin on current products that will stop selling. With a 10% WACC, Álvaro compares the two mutually exclusive projects:

| Project | Investment | Annual cash flow (3 years) | IRR | NPV at 10% |
|---|---|---|---|---|
| **A: line upgrade** | €100,000 | €56,000 | **31.2%** | €39,264 |
| **B: recyclable line** | €400,000 | €195,000 | 21.7% | **€84,936** |

NPV calculation for B: the discount factor for a 3-year annuity at 10% is 2.4869, so 195,000 × 2.4869 − 400,000 = €84,936.

Choosing A for its IRR would sacrifice €45,672 of value. A's payback is 1.8 years and B's 2.1: both are below the company's three-year maximum, so payback does not change the decision.

Álvaro presents NPV as the main criterion, IRR and payback as supporting information, and a sensitivity analysis: B remains better as long as its cash flows do not fall by more than 9%.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Choosing between exclusive projects by IRR | Rewards small projects | Rank by NPV |
| Choosing the shortest payback | Ignores later cash flows | Use it only as a liquidity indicator |
| Including sunk costs | They do not change with the decision | Incremental cash flows only |
| Forgetting cannibalization | Overstates the project | Subtract lost sales |
| Forgetting working capital | Inflates NPV | Include the investment and its recovery |
| Putting the investment inside NPV() | Discounts one year too many | Add the investment outside |

## Professional judgment

People who evaluate investments with judgment use NPV as the main criterion and present IRR and payback as supporting information. They build cash flows with discipline: incremental only, after tax, with working capital and cannibalization, and without sunk costs. They choose between exclusive projects by the value they create, not by their percentage. They check the spreadsheet mechanics. And they back the decision with a sensitivity analysis that shows how far the assumptions can miss before the conclusion changes.

## Checklist

- [ ] Cash flows are incremental and after tax.
- [ ] Sunk costs are excluded.
- [ ] Cannibalization is included.
- [ ] Working capital is included.
- [ ] The discount rate reflects the project's risk.
- [ ] Exclusive projects are ranked by NPV.
- [ ] The spreadsheet formula has been checked.
- [ ] There is a sensitivity analysis.

:::callout[Key idea]{type="key"}
NPV measures the wealth a project creates in today's euros. Between exclusive projects, the one with the higher NPV wins, even if another has a higher IRR or pays back sooner.
:::
