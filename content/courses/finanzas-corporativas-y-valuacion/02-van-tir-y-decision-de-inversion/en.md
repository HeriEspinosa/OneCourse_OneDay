---
title: NPV, IRR and capital budgeting decisions
slug: npv-irr-and-capital-budgeting
objective: Calculate project NPV and payback, and choose among mutually exclusive investments without falling into IRR traps.
minutes: 50
---

## NPV: the primary yardstick of value creation

**Net Present Value (NPV)** measures the exact wealth in today's dollars that a project adds above its opportunity cost of capital (`r`, typically risk-adjusted WACC):

```text
NPV = −I0 + CF1 / (1 + r)^1 + CF2 / (1 + r)^2 + ... + CFn / (1 + r)^n
```

The decision rule is unambiguous: **accept independent projects with `NPV > 0`** (they create value above the hurdle rate), **reject when `NPV < 0`** (they destroy value), and break even at `NPV = 0`. Include only **after-tax incremental cash flows**, accounting for working-capital changes and product cannibalization; sunk costs already incurred never belong in the model.

## IRR, payback and profitability index

Three companion metrics add context, yet none replaces NPV:

| Metric | What it measures | Rule for independent projects | Core limitation |
|---|---|---|---|
| **NPV** | Net wealth created in today's USD | Accept if `NPV > 0` | Depends on estimating the discount rate `r` |
| **IRR** | Rate `r*` setting `NPV = 0` | Accept if `IRR > WACC` (conventional flows) | Breaks on scale, reinvestment, and sign flips |
| **Simple payback** | Years to recover `I0` undiscounted | Shorter than liquidity cutoff | Ignores time value of money and post-cutoff flows |
| **Profitability index (PI)** | `PV of inflows ÷ I0` | Accept if `PI > 1` | Useful under hard capital rationing; ignores scale |

**Simple payback** (`I0 ÷ CF` for level annual cash flows) gauges liquidity exposure, but discards all cash earned after recovery. **Discounted payback** fixes time value yet remains blind to later cash flows.

## Why NPV beats IRR on mutually exclusive projects

When projects are **mutually exclusive** (you can build only one), IRR misleads for three structural reasons:

1. **Scale blind spot:** a tiny project can show a dazzling percentage IRR while creating far less total wealth.
2. **Reinvestment assumption:** IRR implicitly assumes intermediate cash flows are reinvested at the IRR itself (often unrealistic), whereas NPV assumes reinvestment at the firm's cost of capital (`WACC`).
3. **Non-conventional cash flows:** multiple sign changes (such as late decommissioning or migration costs) can yield multiple IRRs or none at all.

Compare two mutually exclusive investments at a `10%` WACC:

| Project | Initial outlay (`I0`) | Annual cash flow (3 yrs) | IRR | NPV at 10% |
|---|---|---|---|---|
| **A (small)** | 100,000 USD | 56,000 USD | **31.2%** | 39,264 USD |
| **B (scale)** | 400,000 USD | 195,000 USD | 21.7% | **84,936 USD** |

Picking A for its 31.2% IRR forfeits **45,672 USD** in real shareholder value compared with B.

## Capital budgeting antipatterns

- **✗ Ranking mutually exclusive options by highest IRR or shortest payback.**
- **✓ Choose mutually exclusive projects by highest absolute NPV**; reserve the Profitability Index (`PI`) for selecting bundles of independent projects under a hard capital budget cap.
- **✗ Including past feasibility studies (sunk costs) in the initial outlay.**
- **✓ Model strictly differential future cash flows** triggered by accepting versus rejecting the project.

:::callout[The classic Excel NPV() trap]{type="warning"}
Excel's `=NPV(rate, range)` assumes the first cell in `range` occurs at the end of period 1. Never include the `t = 0` initial investment inside `NPV()`; add the negative outlay outside: `=NPV(B1, C2:C5) + C1`. When cash flows land on irregular calendar dates, use `=XNPV()`.
:::
