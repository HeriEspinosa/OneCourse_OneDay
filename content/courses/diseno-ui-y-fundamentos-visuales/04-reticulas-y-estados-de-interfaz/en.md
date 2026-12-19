---
title: Responsive grids, touch targets and the 5 UI states
slug: responsive-grids-and-ui-states
objective: Design responsive grids with WCAG 2.2 touch targets and build all five real interface states.
minutes: 50
---

## Anatomy of a responsive UI grid

A layout grid structures horizontal space so components align predictably across every viewport. Every grid relies on three parts: **columns** (flexible tracks anchoring blocks), **gutters** (consistent gaps pulled from the 8 px scale) and **outer margins** (breathing room protecting content from screen edges).

| Viewport range | Columns | Gutter (`gap`) | Outer margin | Recommended pattern |
|---|---|---|---|---|
| Mobile (`< 640 px`) | 4 | `16 px` | `16 px` | Single stacked track (`1fr`) focused on the primary action |
| Tablet (`640–1023 px`) | 8 | `20–24 px` | `24–32 px` | Balanced two-column flow or collapsible sidebar |
| Desktop (`≥ 1024 px`) | 12 | `24 px` | Centered (`max 1280 px`) | Three to four cards per row inside a capped container |

For uniform card grids, CSS Grid supports both responsive `@media` steps and intrinsic layouts (`grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr))`) that prevent horizontal overflow even on narrow `320 px` phones.

## Touch targets and ergonomics under WCAG 2.2

Tiny icon buttons and cramped controls multiply mis-taps on touchscreens and block users with motor impairments. **WCAG 2.2 level AA** introduced criterion **2.5.8 (Target Size — Minimum)**:

- **Mandatory AA minimum**: **24 × 24 CSS pixels** for interactive controls (or an equivalent 24 px spacing clearance around each target).
- **Mobile ergonomic target** (WCAG 2.5.5 AAA, iOS/Android guidelines): **44 × 44 px** to **48 × 48 px** for primary buttons and tap actions, separated by at least **`8 px`** between neighboring controls.
- **Visible unobscured focus** (WCAG 2.4.7 & 2.4.11): preserve a high-contrast `:focus-visible` ring (`outline` + `outline-offset`) and keep sticky bars from covering the focused control.

## All five real interface states

Designing only the idealized full-data screen guarantees broken experiences in production. Every data-driven view (Scott Hurff's framework) should specify five states from Figma handoff through HTML/CSS:

| State | When it occurs | What the UI must solve |
|---|---|---|
| **Ideal** | Complete, balanced dataset | Clear hierarchy, primary actions and comfortable density |
| **Empty** | First-time use or zero search matches | Explain briefly why nothing appears and provide a primary CTA to create the first item or reset filters |
| **Loading** | Request in flight | Geometry-reserving skeletons (`CLS ≤ 0.1`) with `aria-busy="true"` |
| **Partial** | Only 1–2 items, long strings or missing images | Keep the grid stable with controlled truncation and clean image fallbacks |
| **Error** | Network failure, permission issue or bad input | Human language (never bare "Error 500"), `role="alert"` and a direct retry button |

```html
<section class="loading-state" aria-busy="true">
  <div class="skeleton"></div>
</section>
<section class="error-state" role="alert">
  <p>We could not load your projects. Check your connection.</p>
  <button class="action-btn" type="button">Retry</button>
</section>
```

- `✗` Rendering a blank white box when no records exist, or an unreserved spinner that shifts the entire layout once data arrives (poor *Cumulative Layout Shift*).
- `✓` Reserving fixed-height skeleton placeholders, providing clear recovery buttons in empty and error states, and enforcing `≥ 24 × 24 px` targets (`44 × 44 px` on primary actions).

:::callout[Review empty and error states before polishing the ideal screen]{type="info"}
Empty states drive new-user activation while error states preserve trust when networks fail. Auditing all five states before frontend handoff eliminates most QA rework.
:::
