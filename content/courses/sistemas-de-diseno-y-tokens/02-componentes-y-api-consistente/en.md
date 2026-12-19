---
title: Composable components and accessible APIs
slug: composable-components-and-accessible-apis
objective: Design component APIs with variants, sizes, slots and built-in WCAG 2.2 AA accessible states.
minutes: 45
---

## Preventing prop explosion with orthogonal axes and slots

When a UI component collects boolean flags for every product request (`isPrimary`, `isDanger`, `isLarge`, `hasLeftIcon`, `hasFooterDivider`), its API turns brittle and permits impossible states such as `isPrimary` combined with `isDanger`.

A consistent component API models choices as **orthogonal axes** (mutually exclusive values per axis) paired with **composable slots** for internal layout:

- **`variant`**: visual hierarchy and intent (`primary`, `secondary`, `ghost`, `danger`).
- **`size`**: predefined rhythm and touch-target scale (`sm`, `md`, `lg`).
- **Explicit slots**: structural hooks (`icon`, `label`, `header`, `actions`) that let product teams compose content without requesting a new prop for every edge case.

| API pattern | Example | Scaling behavior |
|---|---|---|
| Boolean flag soup | `<Button isPrimary isOutline isBig hasIcon />` | Conflicting states and growing prop matrix |
| Orthogonal variants & sizes | `data-variant="primary" data-size="md"` | Finite, predictable, valid combinations |
| Composable slots | `<span class="ds-btn__icon">…</span><span class="ds-btn__label">…</span>` | Flexible composition without bloating props |

Exposing variants and sizes through `data-*` attributes ties CSS rules to explicit contracts instead of fragile class permutations and aligns smoothly with headless primitives and Web Components.

Preserve native HTML element semantics as part of the API contract: in-page actions always render `<button type="button">` (responding to :kbd[Enter] and :kbd[Space]), whereas route transitions render `<a href="…">`. Never nest interactive controls inside a button or clickable card slot.

## Built-in WCAG 2.2 AA accessibility by default

Accessibility erodes whenever compliance relies on individual developers remembering rules on every screen. A design system bakes **WCAG 2.2 Level AA** guarantees directly into the base component:

- **Guaranteed contrast**: at least **4.5:1** for normal text and **3:1** for large text, control borders and focus indicators via audited semantic tokens.
- **Target size**: WCAG 2.2 SC 2.5.8 mandates a **24×24 CSS px** minimum; primary interactive controls should target **44×44 px** (`2.75rem`) for reliable touch ergonomics.
- **Visible, unobscured focus**: style `:focus-visible` with `outline` and `outline-offset` driven by a dedicated token (`--color-focus-ring`) to satisfy SC 2.4.7 and 2.4.11 without visual noise on mouse clicks.
- **Icons and reduced motion**: mark decorative icons `aria-hidden="true"`, require `aria-label` on icon-only controls, and disable transitions inside `@media (prefers-reduced-motion: reduce)`.

```css
.ds-btn {
  min-block-size: 2.75rem;
  padding-inline: var(--space-btn-md);
}
.ds-btn:focus-visible {
  outline: 2px solid var(--color-focus-ring);
  outline-offset: 2px;
}
.ds-btn:disabled,
.ds-btn[aria-disabled="true"] {
  opacity: 0.5;
  cursor: not-allowed;
}
```

## Disabled states: native `disabled` vs `aria-disabled`

Use native `disabled` when an action does not apply in the current flow and should leave the tab order. Use `aria-disabled="true"` (preventing submission in code) when keyboard users still need to focus the control to read an explanation of why the action is unavailable.

- `✗` Stripping keyboard focus with `outline: none` or dimming active labels below 4.5:1 contrast.
- `✓` Encapsulating contrast, focus rings, target sizing and disabled cues inside the core component so feature teams inherit compliance automatically.

:::callout[Component API golden rule]{type="key"}
A strong component API makes the token-backed, accessible path the default, so deviating from system standards requires a deliberate choice visible in code review.
:::
