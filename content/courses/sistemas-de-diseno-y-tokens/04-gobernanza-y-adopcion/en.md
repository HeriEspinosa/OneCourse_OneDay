---
title: Governance, versioning and adoption at scale
slug: governance-and-adoption
objective: Plan core-inclusion criteria, semantic versioning and safe migrations for a multi-team design system.
minutes: 45
---

## Governance models: why federated ownership scales

A design system shared across four or more product squads rarely fails for lack of components; it stalls on organizational friction. A strictly **centralized** model preserves consistency but turns the core team into a delivery bottleneck, whereas an unreviewed **distributed** model ships fast at first and fractures APIs and accessibility within months.

A **federated** model balances both sides: a small core team owns token architecture, base primitives, WCAG 2.2 AA standards and release automation, while product squads propose and contribute shared patterns through lightweight RFCs and paired review.

Keep federated contributions fast and low-friction through three concrete habits: a one-page RFC template defining API and accessibility criteria, automated per-PR Storybook visual-regression previews, and weekly design-system office hours to unblock squads before implementation begins.

## Core vs. local decisions: the rule of three

Pushing single-domain widgets into the core package bloats APIs and saddles every consuming team with ephemeral business logic. Enforce an explicit maturity ladder:

| Layer | When it belongs here | Owner |
|---|---|---|
| **Local** | Pattern needed by 1 squad (e.g., checkout installment breakdown) | Product squad composing core tokens and primitives |
| **Experimental / Recipe** | Pattern shared by 2 squads still iterating | Sponsoring squads with light core advisory review |
| **Core** | Stable, reused across **3+ squads** (or critical brand surface), tested and accessible | Core team with SemVer guarantees and migration support |

- `✗` Blocking a squad's launch for weeks over a single-domain widget, or merging a one-off component into core with fifteen optional props.
- `✓` Composing locally on top of system tokens and promoting patterns to core only once cross-team reuse is proven.

## Semantic versioning and breaking changes without stalling teams

In a shared UI package (`@acme/ui`), tokens, props and structural styles form a public contract. Apply **SemVer** predictably:

- **PATCH (`2.4.1`)**: bug fixes, contrast fixes or internal refactors with zero breaking impact.
- **MINOR (`2.5.0`)**: new components, additive variants and new tokens—including marking legacy tokens `$deprecated` while keeping backward-compatible aliases alive.
- **MAJOR (`3.0.0`)**: removing deprecated tokens or props and shipping breaking layout or API changes.

```json
{
  "color": {
    "action": {
      "primary": { "$type": "color", "$value": "{color.brand.500}" }
    },
    "brandPrimary": {
      "$type": "color",
      "$value": "{color.action.primary}",
      "$deprecated": "Use color.action.primary; scheduled for removal in v3.0.0"
    }
  }
}
```

Safe breaking changes always run in two steps: ship the additive replacement and deprecation warning in a `MINOR` release paired with an automated **codemod**, then drop the legacy alias in the next scheduled `MAJOR` window.

## Measuring real system health and adoption

Skip vanity counts like total components published. Track **production adoption rate** (core components and tokens vs. custom CSS), **detached Figma instances**, and **override frequency** across product repositories.

:::callout[Treat overrides as product telemetry]{type="info"}
Repeated `!important` overrides or detached Figma instances rarely indicate careless squads—they signal a missing variant or an overly rigid API. Audit those escape hatches with consuming teams and ship additive improvements instead of policing overrides without offering an alternative.
:::
