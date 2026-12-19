---
title: Capital structure, dilution and funding rounds
slug: capital-structure-and-dilution
objective: Evaluate debt versus equity and negotiate pre-money valuation, dilution and liquidation preferences in a funding round.
minutes: 45
---

## Debt vs. equity: the real trade-off

Every dollar raised forces a choice between **debt** and **equity**. Debt is cheaper —lenders bear less risk and interest creates a tax shield— and **does not dilute** ownership. Yet it locks in fixed principal and interest schedules plus financial **covenants** (minimum cash or leverage ratios): one slow quarter can push an otherwise viable business into default.

Equity absorbs operating volatility with no mandatory payments, but it is the most expensive long-term capital because it permanently surrenders a slice of future upside. Decision rule: use moderate debt (or capped venture debt) only against predictable recurring cash flows; use equity to fund product risk, go-to-market expansion, or R&D without collateral.

## Pre-money, post-money and the option pool shuffle

Three equations anchor every funding round cap table:

```text
Post-money = Pre-money + New Investment
Investor % = New Investment / Post-money
Founder post-round % = Prior % · (1 − Investor %)
```

Raising `3 M USD` on a `12 M USD` pre-money yields a `15 M USD` post-money and gives the new investor `3 / 15 = 20%`. Watch out for the **option pool shuffle**: when a term sheet requires creating or topping up a `10%` employee option pool **in the pre-money**, existing founders absorb 100% of that dilution. On a `15 M` post-money, a `10%` pool represents `1.5 M`, cutting your effective economic pre-money from `12 M` to `10.5 M` and dropping founder ownership to `70%` instead of `80%`. Similarly, **post-money SAFEs** (the YC standard) lock each investor's ownership percentage upon conversion, stacking all SAFE dilution onto founders ahead of Series A.

## Liquidation preferences and exit waterfalls

Liquidation preferences dictate payout order in an exit. Consider a `3 M USD` round for `20%` followed by a `10 M USD` acquisition:

| Liquidation term | Investor payout rule | Investor proceeds | Founder proceeds |
|---|---|---|---|
| **1x non-participating** (clean standard) | Greater of `1×` invested (`3 M`) or converting to `20%` (`2 M`) | 3.0 M USD | **7.0 M USD** |
| **1x participating** (double dipping) | Takes `3 M` first **plus** `20%` of the remaining `7 M` | 4.4 M USD | 5.6 M USD |
| **2x non-participating** | Greater of `2×` invested (`6 M`) or converting to `20%` (`2 M`) | 6.0 M USD | 4.0 M USD |

In a `30 M USD` exit, `1x non-participating` converts cleanly to `20%` (`6 M`), aligning everyone; `1x participating` still extracts `3 M + 20% × 27 M = 8.4 M`.

## Fundraising antipatterns

- **✗ Chasing the highest headline valuation while conceding 2× or participating preferences.**
- **✓ Run an exit waterfall across three outcomes (1×, 3×, and 10× post-money)** before signing any term sheet.
- **✗ Accepting a bloated 18%–20% pre-money option pool without hiring justification.**
- **✓ Size the option pool strictly from a bottom-up 12–18 month hiring plan.**

:::callout[A higher headline price can cost founders millions]{type="warning"}
A `16 M` pre-money offer carrying a `1x participating` preference and an `18%` pre-money option pool routinely leaves founders with **less take-home cash** in mid-sized exits than a clean `12.5 M` pre-money offer with `1x non-participating` terms and a hiring-sized pool.
:::
