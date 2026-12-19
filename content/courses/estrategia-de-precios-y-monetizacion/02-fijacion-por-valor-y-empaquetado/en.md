---
title: Value-based pricing, Good-Better-Best packaging, and willingness to pay
slug: value-based-pricing-and-packaging
objective: Design value-based Good-Better-Best tiers, interpret Van Westendorp ranges, and calculate how price changes impact operating margin.
minutes: 50
---

## Value-based pricing versus cost-plus

Three anchors govern pricing decisions: **cost-plus**, **competitor matching**, and **value-based pricing**. Cost sets only your **floor** (below it you burn cash); willingness to pay (WTP), grounded in the economic advantage over the buyer's next-best alternative, defines the **ceiling**.

Quantify that ceiling with **Economic Value Estimation (EVE)**:

> EVE = reference price + positive differentiation value − switching costs

A durable price typically captures **15% to 35%** of the differentiation value above the reference price, leaving an indisputable return for the buyer. Pricing also carries the sharpest operating leverage on the income statement: in a business running a 20% operating margin, a 5% price increase at flat volume boosts operating profit by **25%** (`5% ÷ 20%`). When assessing a price rise, the maximum tolerable volume drop that preserves total contribution margin equals `ΔP ÷ (CM% + ΔP)`.

## Good-Better-Best architecture without cannibalization

Packaging into three tiers (*Good*, *Better*, *Best*) captures distinct willingness to pay through explicit **versioning fences**: value-metric allowances, team workflows, key integrations, governance, and service-level agreements (SLAs).

| Tier | Commercial role | Target buyer | Recommended fence |
|---|---|---|---|
| **Good** (*Starter*) | Low-friction entry point | Small teams or single-location shops | Core workflow with clear usage caps |
| **Better** (*Growth*) | Anchor tier where most buyers land | Mid-market teams scaling repeatable ops | Automation, integrations, and team collaboration |
| **Best** (*Enterprise*) | High-value capture in complex accounts | Large organizations with compliance needs | SSO/SAML, audit logs, granular roles, and SLA |

- ✗ **Overstuffing the Good tier**: if 80% of mid-market buyers get everything they need in your cheapest tier, downward cannibalization stalls average revenue per account (ARPA).
- ✗ **Gating baseline security in Best**: locking multi-factor authentication (MFA) or basic encryption behind an enterprise plan erodes buyer trust and violates modern security expectations.
- ✓ **Mapping each tier to a distinct buyer profile**: stepping from *Good* to *Better* unlocks team productivity, while stepping to *Best* unlocks governance, compliance, and scale.

## Measuring willingness to pay with Van Westendorp

The **Van Westendorp Price Sensitivity Meter (PSM)** asks respondents within a homogeneous segment four questions about a clearly scoped offer: at what price is it **too cheap** (quality becomes suspect), **cheap** (a bargain), **expensive** (worth thinking twice, yet still considered), and **too expensive** (rejected outright).

Plotting cumulative frequencies reveals the **Range of Acceptable Prices**: the **Point of Marginal Cheapness (PMC)** (where *too cheap* intersects *expensive*) sets the lower bound, and the **Point of Marginal Expensiveness (PME)** (where *too expensive* intersects *cheap*) sets the upper bound. The intersection of *too cheap* and *too expensive* marks the **Optimal Price Point (OPP)** of minimal perceived resistance.

:::callout[Segment respondents before reading Van Westendorp curves]{type="info"}
Van Westendorp captures stated perception, not actual checkout behavior. Pooling solo operators and 500-person enterprises into one chart produces a meaningless middle ground; always segment by buyer persona, pair with conjoint analysis when testing feature bundles, and validate final prices through live offers.
:::
