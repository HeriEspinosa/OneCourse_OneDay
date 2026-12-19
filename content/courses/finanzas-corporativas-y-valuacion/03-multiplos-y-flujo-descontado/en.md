---
title: Valuation multiples and discounted cash flow (DCF)
slug: multiples-and-discounted-cash-flow
objective: Calculate Enterprise Value with EV/EBITDA and EV/ARR multiples and estimate intrinsic value via DCF and terminal value.
minutes: 45
---

## Enterprise Value (EV) vs. Equity Value

Before valuing any business, separate two metrics that are routinely mixed up. **Equity Value** (market cap) belongs strictly to shareholders. **Enterprise Value (EV)** is the total operating value of the business available to all capital providers (debtholders plus shareholders), net of excess cash:

```text
EV = Equity Value + Total Debt − Cash & Equivalents
Equity Value = EV − Total Debt + Cash & Equivalents
```

Net debt (`Debt − Cash`) bridges the two figures. Preferred equity and minority interest, when present, are also added to EV. The golden rule of valuation is **claimant consistency**: numerator and denominator must match the exact same group of capital holders.

## Relative valuation: EV/EBITDA and EV/ARR

Market multiples benchmark a firm against comparable public companies or recent M&A transactions:

| Multiple | Numerator | Denominator | Typical use case |
|---|---|---|---|
| **EV / EBITDA** | Total operating value | Operating cash earnings pre-debt & tax | Mature or EBITDA-positive businesses |
| **EV / ARR** | Total operating value | Annual recurring revenue | High-growth B2B SaaS (paired with Rule of 40) |
| **P / E** | Equity Value | Net income (post-interest & tax) | Stable firms with comparable leverage |

Worked bridge: a firm generating `8 M USD` in EBITDA valued at `7.5x EV/EBITDA` carries an EV of `60 M USD`. With `12 M USD` of debt and `4 M USD` of cash (`8 M USD` net debt), its **Equity Value** is `60 − 8 = 52 M USD`. In B2B SaaS, `EV / ARR` captures recurring growth when heavy sales and R&D spend still compress EBITDA, weighed alongside the **Rule of 40** (`ARR growth % + FCF margin % ≥ 40%`).

## Discounted cash flow (DCF) and terminal value

Intrinsic valuation discounts **Free Cash Flow to the Firm (FCFF)** —cash available to both debt and equity after reinvestment— at WACC across an explicit forecast window (5–7 years) plus a **Terminal Value (TV)** at year `N`:

```text
FCFF = EBIT · (1 − t) + D&A − CapEx − ΔNet Working Capital
TV_N (Gordon Growth) = FCFF_N · (1 + g) / (WACC − g)    where g < WACC
EV   = Σ [ FCFF_t / (1 + WACC)^t ] + TV_N / (1 + WACC)^N
```

Alternatively, `TV_N` can be derived via an **exit multiple** (`EBITDA_N × Exit Multiple`). Either way, `TV_N` sits at year `N` and **must be discounted back to today** by dividing by `(1 + WACC)^N`.

## Valuation antipatterns

- **✗ Pairing EV with Net Income or Equity Value with EBITDA.**
- **✓ Match unlevered metrics (Revenue, ARR, EBITDA, FCFF) exclusively with EV**, and levered metrics (Net Income, FCFE) exclusively with Equity Value.
- **✗ Plugging a 6%–8% perpetual growth rate `g` or forgetting to discount terminal value to `t = 0`.**
- **✓ Anchor `g` near long-run nominal GDP growth (2%–3%)**, discount `TV_N` by `(1 + WACC)^N`, and present a **sensitivity table** across WACC and `g`.

:::callout[Always triangulate DCF and multiples]{type="key"}
No senior analyst delivers a single point estimate. DCF forces explicit assumptions on margins, reinvestment, and WACC, while trading and transaction multiples sanity-check what the market pays today. If the present value of terminal value exceeds 75%–80% of total EV, lengthen the explicit forecast or revisit `g`.
:::
