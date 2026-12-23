---
title: Building a reliable DCF model, sensitivity and scenarios
slug: dcf-model-and-sensitivity
objective: Build a DCF model with consistent assumptions, calculate its sensitivity table and scenarios, and detect valuations that rely too heavily on terminal value.
minutes: 50
---

## The real-world situation

Marcos is an analyst at a family office considering buying Distribuciones Norte, a logistics company with 10 million shares. The seller has sent a DCF that gives €5.74 per share. Marcos reviews it and finds a spreadsheet with hundreds of linked formulas, assumptions typed by hand inside cells and a single result. There is no way to know how much the value would change if WACC were a point higher or if growth slowed down. The committee wants to know not only what the company is worth, but how wrong that figure could be.

## The concept

**An orderly model.** A reliable DCF separates three blocks:

1. **Assumptions**, in a single place and with their source: sales growth, operating margin, capital expenditure, working capital, tax rate, WACC and perpetual growth.
2. **Calculations**, with no hand-typed numbers: from EBIT to free cash flow to the firm (FCFF) each year.
3. **Results**: present value of cash flows, terminal value, enterprise value, equity value and value per share.

**Consistent assumptions.** Growth requires investment. One way to check it is the link between growth, return and reinvestment: **g ≈ reinvestment rate × return on invested capital (ROIC)**. If a model grows 5% forever without reinvesting, something is wrong.

**Weight of the terminal value.** If the present value of the terminal value exceeds 75–80% of enterprise value, the valuation depends almost entirely on what happens after the explicit horizon. It is worth extending the horizon or reviewing its assumptions.

**Implied multiple.** Divide the terminal value by the final year's EBITDA. If the resulting multiple is very different from comparable companies, perpetual growth or WACC is not consistent with the market.

**Sensitivity table.** It shows value per share for different combinations of WACC and perpetual growth. If g is equal to or above WACC, the Gordon formula makes no sense: those cells are left empty.

**Scenarios.** Unlike sensitivity, which moves one or two variables, a scenario changes several assumptions at once in a consistent way (for example, a recession lowers sales and margins). A pessimistic, a base and an optimistic scenario are usually prepared, with explicit probabilities.

**Reverse DCF.** Instead of calculating value, start from the asking price and find which growth or margin is needed to justify it. It helps judge whether the price is reasonable.

**Mid-year convention.** Some models discount cash flows at the middle of each year, because cash arrives throughout the year rather than on the last day. You need to know which convention each model uses before comparing them.

## Worked example

Marcos rebuilds the model with FCFF of 4.0, 4.4, 4.8, 5.2 and 5.6 €M, a 10% WACC, 2.5% perpetual growth and €8M of net debt:

- Present value of cash flows: €17.91M. Terminal value: €76.53M, worth €47.52M today.
- Enterprise value: €65.43M. Equity: €57.43M. **Value per share: €5.74**.
- The terminal value accounts for **72.6%**: high, but below the warning threshold.
- Implied multiple: with €9M of EBITDA in year 5, 76.53 ÷ 9 ≈ 8.5 times, somewhat above the 7.5 times of comparable transactions.

**Sensitivity table (€ per share):**

| WACC \ g | 2.0% | 2.5% | 3.0% |
|---|---|---|---|
| 9% | 6.34 | 6.78 | 7.29 |
| 10% | 5.42 | **5.74** | 6.11 |
| 11% | 4.71 | 4.95 | 5.22 |

**Scenarios.** Pessimistic (lower cash flows): €4.44; base: €5.74; optimistic: €7.05. With probabilities of 25%, 50% and 25%, the expected value is about €5.74.

Marcos recommends offering at most €5.40 per share: at the low end of the table, because the implied multiple is above the market.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Assumptions typed inside formulas | Nobody can review them | An assumptions sheet with sources |
| Growing without reinvesting | Inconsistent assumptions | Check g ≈ reinvestment × ROIC |
| Giving a single value | Hides uncertainty | A sensitivity table and scenarios |
| Calculating with g ≥ WACC | The Gordon formula does not hold | Leave those combinations out |
| Ignoring the terminal value's weight | The valuation rests on distant assumptions | Watch the percentage and extend the horizon |
| Comparing models with different conventions | Differences that are not real | State the discounting convention |

## Professional judgment

People who build a DCF with judgment separate assumptions, calculations and results, and document where each assumption comes from. They check that growth is consistent with reinvestment and return. They watch the terminal value's weight and compare the implied multiple with the market. They present a sensitivity table and several scenarios, and use a reverse DCF to test the price. And they understand that a model's value lies in making assumptions explicit, not in the precision of the final figure.

## Checklist

- [ ] Assumptions are in one place and sourced.
- [ ] Calculations have no hand-typed numbers.
- [ ] Growth is consistent with reinvestment.
- [ ] The terminal value's weight was calculated.
- [ ] The implied multiple was compared with the market.
- [ ] There is a sensitivity table for WACC and g.
- [ ] There are scenarios with explicit probabilities.
- [ ] The discounting convention is stated.

:::callout[Key idea]{type="key"}
A DCF is worth as much as its explicit assumptions: separate them from the calculations, check their consistency and show how value changes with a sensitivity table and scenarios.
:::
