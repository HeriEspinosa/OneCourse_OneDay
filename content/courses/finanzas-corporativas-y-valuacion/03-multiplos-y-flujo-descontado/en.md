---
title: Valuation multiples and discounted cash flow (DCF)
slug: multiples-and-discounted-cash-flow
objective: Calculate Enterprise Value with EV/EBITDA and EV/ARR multiples and estimate intrinsic value via DCF and terminal value.
minutes: 50
---

## The real-world situation

Sara is an analyst at an M&A boutique. A client wants to sell Distribuciones Norte, a logistics company with €8M of EBITDA, €12M of debt and €4M of cash. The draft valuation Sara receives has three problems: it applies an EV/EBITDA multiple and presents the result as the share price, without subtracting debt; the DCF model uses 6% perpetual growth; and the terminal value is added without discounting it to today. The client loves the number. Sara knows the buyer will not.

## The concept

**Enterprise value versus equity value.** **Enterprise value** (EV) is the value of the operating business for everyone who finances it, shareholders and lenders. **Equity value** is what belongs to shareholders alone:

```text
EV = equity value + debt − cash
Equity value = EV − net debt
```

If there are preferred shares or minority interests, they are also added to EV.

**Consistent multiples.** Numerator and denominator must belong to the same group of capital providers:

| Multiple | Numerator | Denominator | Use |
|---|---|---|---|
| **EV/EBITDA** | Enterprise value | Operating profit before depreciation and amortization | Mature, profitable companies |
| **EV/sales or EV/ARR** | Enterprise value | Revenue or annual recurring revenue | Growing SaaS with still-low EBITDA |
| **P/E** | Equity value | Net income | Stable businesses with similar leverage |

In SaaS, revenue multiples are read alongside the **Rule of 40**: ARR growth plus free cash flow margin of at least 40%.

**Comparable multiples.** Choose companies or transactions similar in sector, size, growth and profitability. Transaction multiples usually include a control premium.

**Normalize before applying a multiple.** EBITDA often includes one-off items: a lawsuit, a restructuring, an exceptional contract. Before multiplying, remove those items and use a recurring figure. Also check that the company and its comparables account for leases and capitalized costs in the same way, because differences in accounting policy can move EBITDA by several points.

**The DCF.** Intrinsic valuation discounts **free cash flow to the firm** (FCFF), the cash left for shareholders and lenders after reinvestment, at the WACC:

```text
FCFF = EBIT × (1 − t) + depreciation and amortization − capital expenditure − Δ working capital
Terminal value (Gordon) = FCFF_N × (1 + g) ÷ (WACC − g)      with g < WACC
EV = Σ FCFF_t ÷ (1 + WACC)^t + terminal value ÷ (1 + WACC)^N
```

- The explicit horizon is usually 5 to 10 years.
- **Perpetual growth g** cannot exceed the economy's nominal growth in the long run: 2% to 3% is typical.
- The terminal value is in year-N euros and **is discounted to today**.
- It can also be estimated with an **exit multiple** (EBITDA_N × multiple).

**Triangulate.** A professional valuation compares the DCF with multiples and presents a range, not a single number.

## Worked example

**With multiples.** Comparable transactions trade at 7.5 times EBITDA. EV = 8 × 7.5 = **€60M**. With net debt of 12 − 4 = €8M, equity value is **€52M**, not 60.

**With a DCF.** Sara projects FCFF of 4.0, 4.4, 4.8, 5.2 and 5.6 €M over the next five years, with a 10% WACC and 2.5% perpetual growth instead of 6%:

1. Present value of the five cash flows: **€17.9M**.
2. Terminal value in year 5: 5.6 × 1.025 ÷ (0.10 − 0.025) = **€76.5M**.
3. Discounted to today: 76.5 ÷ 1.10⁵ = **€47.5M**.
4. EV = 17.9 + 47.5 = **€65.4M**. Equity value: 65.4 − 8 = **€57.4M**.

The terminal value accounts for 73% of EV, a common level but one that calls for careful review of g and WACC. With g at 6%, the terminal value would have jumped to about €148M and the valuation would have made no sense.

Sara presents a range of €52M to €57M for equity, with a DCF sensitivity table on WACC and g.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Presenting EV as the share price | Ignores net debt | Subtract net debt |
| Mixing EV with net income | Inconsistent numerator and denominator | EV with pre-debt metrics |
| 6% perpetual growth | Outgrows the economy forever | g between 2% and 3% |
| Not discounting the terminal value | Greatly overstates it | Divide by (1 + WACC)^N |
| Poorly matched comparables | The multiple does not apply | Similar sector, size, growth and margin |
| Giving a single number | Hides uncertainty | A range and a sensitivity table |

## Professional judgment

People who value companies with judgment always distinguish enterprise value from equity value and pair each multiple with the right metric. They choose truly similar comparables and explain their differences. In the DCF, they anchor perpetual growth to the economy, discount the terminal value and watch how much of the value depends on it. They triangulate methods and present a range with its assumptions, because a valuation is a reasoned argument, not an exact number.

## Checklist

- [ ] Enterprise value and equity value are distinguished.
- [ ] Net debt is calculated and subtracted.
- [ ] Each multiple uses a consistent numerator and denominator.
- [ ] Comparables are genuinely comparable.
- [ ] FCFF includes capital expenditure and working capital.
- [ ] Perpetual growth is between 2% and 3%.
- [ ] The terminal value is discounted to today.
- [ ] A range is presented with a sensitivity table.

:::callout[Key idea]{type="key"}
Enterprise value is not the share price: subtract net debt. In a DCF, use prudent perpetual growth, discount the terminal value and check the result against comparable multiples.
:::
