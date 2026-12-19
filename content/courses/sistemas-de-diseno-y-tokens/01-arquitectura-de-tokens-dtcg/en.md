---
title: Design Token architecture with W3C DTCG
slug: dtcg-token-architecture
objective: Structure 3-tier tokens under W3C DTCG 2025.10 and resolve aliases into CSS variables without circular references.
minutes: 50
---

## From hardcoded values to a tool-agnostic contract

Raw hex codes scattered across stylesheets and design files break down as soon as a product adds dark mode, multi-brand themes or native mobile clients. A **Design Token** replaces literal values with a named decision stored in JSON and compiled to web, iOS and Android from one source of truth.

Since October 2025, the interoperable baseline is the first stable **W3C Design Tokens Community Group specification (DTCG 2025.10)**. Reserved keys carry a `$` prefix so metadata never collides with nested token groups:

- **`$value`**: the token's literal value or an alias reference wrapped in braces (`{color.brand.500}`).
- **`$type`**: semantic type (`color`, `dimension`, `duration`, `fontFamily`, `number`, `shadow` and more). Declaring `$type` on a parent group lets child tokens inherit it.
- **`$description`** and **`$deprecated`**: inline documentation and retirement flags read by both humans and build pipelines.

Beyond atomic types, DTCG 2025.10 defines structured color objects with explicit color spaces (`srgb`, `oklch`, `display-p3`) and composite tokens (`typography`, `shadow`, `border`) that bundle coupled visual properties without scattering a single design decision across disconnected keys.

## The three-tier token architecture

Decoupling raw palette scales from interface intent keeps theme switches and brand refreshes from rippling through every component file.

| Tier | What it represents | Example DTCG path | Intended consumer |
|---|---|---|---|
| **1. Primitive** | Context-free raw scale | `color.blue.600`, `space.4` | Semantic tokens only |
| **2. Semantic** | UI intent and theming pivot | `color.action.primary`, `color.surface.page` | Components, layouts and light/dark modes |
| **3. Component** | Scoped contract for one UI pattern | `button.primary.bg`, `input.border.focus` | That single component when independent overrides are needed |

A common trap is minting hundreds of component-tier tokens on day one. Introduce a component token only when a specific widget needs to diverge from its semantic role without affecting neighboring UI.

- `✗` Reading `var(--color-blue-600)` directly inside a card or naming a semantic token `--color-blue-button`.
- `✓` Pointing `--color-action-primary` to `{color.blue.600}` in light mode and remapping it to `{color.blue.300}` in dark mode.

## DTCG JSON contract and safe alias resolution

A DTCG file chains aliases top-down: a component token references a semantic token, which resolves to a primitive value.

```json
{
  "color": {
    "$type": "color",
    "brand": {
      "500": { "$value": "#1d4ed8", "$description": "Core brand blue" }
    },
    "action": {
      "primary": { "$value": "{color.brand.500}" }
    }
  },
  "button": {
    "primary": {
      "bg": { "$type": "color", "$value": "{color.action.primary}" }
    }
  }
}
```

When compiling this tree into CSS custom properties (`--color-action-primary`, `--button-primary-bg`), the resolver must ignore `$`-prefixed group metadata, follow multi-hop aliases transitively, and fail deterministically on two classic CI bugs: **missing references** (broken paths) and **circular aliases** (`a -> b -> a` or self-references).

Production pipelines either flatten aliases at build time or emit `var(--...)` indirection at the semantic boundary so runtime theme switches work without loading separate stylesheets.

:::callout[Guard against silent alias cycles]{type="warning"}
Circular aliases between semantic tokens trigger infinite recursion in naive compilers or resolve to invalid empty values in browser CSS. Track a visiting path set during resolution and fail CI immediately when any cycle appears.
:::
