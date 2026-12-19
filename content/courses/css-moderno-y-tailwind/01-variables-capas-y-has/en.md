---
title: CSS variables, @layer, logical properties and :has()
slug: css-variables-layers-and-has
objective: Structure the cascade with :root variables, @layer, logical properties and :has() without relying on !important.
minutes: 45
---

## Why the traditional cascade breaks down

As a stylesheet grows across component libraries, utilities and local overrides, teams end up in a specificity arms race: chained selectors like `.panel .card h3.title` patched with `!important`. That approach couples CSS tightly to DOM markup and makes future edits brittle.

Modern CSS removes that fragility through four native, universally supported primitives: **CSS variables on `:root`**, **Cascade Layers (`@layer`)**, **logical properties** and the **relational `:has()` selector**.

## Native CSS variables and runtime inheritance

Unlike Sass variables, which vanish at compile time, custom properties (`--name`) participate in the browser's live cascade and **inherit** down the DOM tree. Declaring base tokens on `:root` lets you override values on any subtree without duplicating component rules.

```css
@layer base, components;

@layer base {
  :root {
    --surface: #f8fafc;
    --ink: #0f172a;
    --accent: #1d4ed8;
    --space-inline: 1.25rem;
    --space-block: 1rem;
  }
}

@layer components {
  .card {
    background-color: var(--surface);
    color: var(--ink);
    padding-inline: var(--space-inline);
    padding-block: var(--space-block);
    border-inline-start: 4px solid transparent;
  }
}
```

When a custom property needs smooth animation interpolation or strict type checking (such as `<color>` or `<length>`), `@property` registers its syntax, initial value and inheritance behavior explicitly.

## `@layer`: architectural priority over specificity

**Cascade Layers** introduce a higher precedence level than selector specificity: the declared layer order wins regardless of how many IDs or classes a selector carries.

| Rule | Winner for normal declarations | Winner with `!important` |
|---|---|---|
| Declared layers (`@layer a, b;`) | Later layer wins (`b` beats `a`) | Reversed order (`a` beats `b`) |
| Unlayered styles vs `@layer` | **Unlayered** styles always win | Layered `!important` wins |
| Within the same layer | Specificity, then source order | Specificity, then source order |

Declare the full layer order on line one (`@layer reset, base, components, utilities;`) so file import order never shifts priority unexpectedly.

- `✗` `#checkout .card.is-active { border-color: #1d4ed8 !important; }` — inflated specificity that blocks legitimate overrides.
- `✓` Place third-party styles inside `@layer vendor` and your own UI in `@layer components`: a single class cleanly overrides complex vendor selectors without `!important`.

## Logical properties for international layouts

Physical properties (`padding-left`, `margin-top`, `width`) hardcode horizontal left-to-right assumptions. **Logical properties** map to the writing flow axes: **inline** (reading direction) and **block** (stacking direction).

| Physical property | Logical equivalent | Immediate benefit |
|---|---|---|
| `padding-left` / `padding-right` | `padding-inline` | Automatic symmetry with less code |
| `margin-top` / `margin-bottom` | `margin-block` | Consistent across vertical writing modes |
| `border-left` | `border-inline-start` | Mirrors automatically in RTL languages (`dir="rtl"`) |
| `width` / `max-width` | `inline-size` / `max-inline-size` | Aligns sizing terminology with Container Queries |

## The relational `:has()` selector

`:has()` inspects descendants or following siblings to style a parent element without JavaScript. A common production pattern highlights a pricing card whenever it contains a badge or a checked input:

```css
@layer components {
  .plan:has(.badge),
  .plan:has(input:checked) {
    border-inline-start-color: var(--accent);
  }
}
```

Keep performance tight by scoping the anchor selector (`.plan:has(...)`, `.field:has(input:invalid)`) and avoiding broad global selectors such as `:root:has(*)` that force style recalculation across large DOM subtrees.

:::callout[Practical rule for @layer]{type="warning"}
Any style declared outside `@layer` outranks every layered rule. If you load global resets or third-party stylesheets unlayered, they will silently override your utilities and components even with lower specificity.
:::
