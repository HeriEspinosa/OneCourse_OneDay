---
title: Time value of money and WACC
slug: time-value-of-money-and-wacc
objective: Calculate present value, future value, after-tax cost of debt and WACC to discount future cash flows according to their risk.
minutes: 50
---

## Why a dollar today is worth more than tomorrow

A dollar in hand today is worth more than a dollar promised three years from now for three compounding reasons: **opportunity cost** (you can invest it immediately), **inflation** (eroding purchasing power), and **risk** (uncertainty of collection). Comparing cash flows across different dates without time-adjusting them is like adding different currencies.

Two inverse operations move cash along the timeline at an effective periodic rate `r`:

```text
Future Value (compounding):  FV = PV · (1 + r)^n
Present Value (discounting): PV = FV / (1 + r)^n
Implied annual rate:         r  = (FV / PV)^(1 / n) − 1
```

At `r = 10%` per year, investing `10,000 USD` today grows to `13,310 USD` in 3 years (`10,000 × 1.10^3`). Conversely, a promise of `13,310 USD` in 3 years discounted at 10% is worth exactly `10,000 USD` today. Higher discount rates or longer horizons compress present value exponentially:

| Future cash flow | Horizon | PV at 6% | PV at 10% | PV at 15% |
|---|---|---|---|---|
| 100,000 USD | 3 years | 83,962 USD | 75,131 USD | 65,752 USD |
| 100,000 USD | 7 years | 66,506 USD | 51,316 USD | 37,594 USD |

## Cost of capital and WACC

To value a company or a project with operating risk matching the core business, the relevant hurdle rate is **WACC** (*Weighted Average Cost of Capital*): the blended minimum return required by debtholders and shareholders combined.

```text
WACC = (E / V) · Ke + (D / V) · Kd · (1 − t)     where V = E + D
```

Each term follows strict market discipline:

- **Capital weights (`E / V` and `D / V`):** always use **market values** of equity (`E`) and financial debt (`D`), never historical book values from the balance sheet.
- **Cost of equity (`Ke`):** typically estimated via **CAPM**: `Ke = Rf + β · ERP`, combining the sovereign risk-free rate (`Rf`), systematic market beta (`β`), and the equity risk premium (`ERP`).
- **After-tax cost of debt (`Kd · (1 − t)`):** because interest payments are generally tax-deductible (subject to local EBITDA deductibility caps), the government absorbs part of borrowing costs through the **interest tax shield**.

Take a firm funded at market value with **60% equity** (`Ke = 14%`) and **40% debt** (`Kd = 8%`) under a `25%` corporate tax rate. Its after-tax cost of debt is `8% × (1 − 0.25) = 6%`, yielding a WACC of `0.60 × 14% + 0.40 × 6% = 10.8%`.

## Common pitfalls when setting discount rates

- **✗ Using book equity from the balance sheet to weight WACC.** For profitable businesses, book value understates `E`, overweights cheaper debt, and artificially depresses WACC.
- **✓ Weight capital using current market capitalization or estimated market value**, updating weights whenever leverage shifts.
- **✗ Discounting nominal local-currency cash flows with a real rate or a USD-denominated WACC.**
- **✓ Keep currency, inflation, and tax basis strictly aligned** between projected cash flows and the discount rate.

:::callout[Project risk governs the discount rate, not the funding source]{type="warning"}
Financing a high-risk venture with cheap corporate debt does not lower its economic risk. The discount rate must reflect the risk profile of the cash flows being generated, not the interest rate on the specific loan funding them.
:::
