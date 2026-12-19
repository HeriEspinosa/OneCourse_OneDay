---
title: Interface typography, modular scale and WCAG 2.2 contrast
slug: typography-and-legibility
objective: Calculate modular type scales, legible line measures and text contrast ratios meeting WCAG 2.2 AA.
minutes: 45
---

## Functional typography built for fast scanning

In product UI, typography prioritizes instant recognition and zero ambiguity over editorial flair. A strong interface typeface pairs a generous **x-height** with open counters and unambiguous glyph shapes (`1`, `I`, `l`; `0`, `O`). Whenever you display prices, KPIs or financial tables, enable tabular figures (`font-variant-numeric: tabular-nums`) so digits share equal width and columns stay aligned as numbers update.

## Modular type scales

Picking font sizes ad hoc produces muddy hierarchy where subheadings barely separate from body copy. A **modular scale** anchors on a base size (commonly `16 px` = `1rem`) and multiplies each step by a constant geometric ratio `r`:

> size(n) = base × rⁿ

| Ratio (`r`) | Name | Steps 0 / +1 / +2 (`16 px` base) | Recommended context |
|---|---|---|---|
| `1.125` | Major Second | `16 / 18 / 20.3 px` | Dense dashboards, data tables, analytical SaaS |
| `1.200` | Minor Third | `16 / 19.2 / 23.0 px` | General-purpose web and mobile applications |
| `1.250` | Major Third | `16 / 20 / 25.0 px` | Marketing pages, storefronts and spacious product sites |

Keep the active ramp disciplined at **five to six stops** (metadata, body, subheading and two to three heading levels) and express them in **`rem`** so CSS honors each user's browser root font-size setting. Avoid main reading copy below `16 px` and supporting metadata below `12–14 px`.

## Optimal line measure and proportional line height

Two proportions govern whether a text block reads smoothly or causes eye fatigue:

- **Measure (line length)**: continuous reading on screens peaks between **45 and 75 characters per line**, with a sweet spot around `60–65ch`. Shorter lines chop reading rhythm; wider lines make it harder for the eye to locate the start of the next line.
- **Line height (`line-height`)**: scales **inversely** with font size. Body copy (`16 px`) needs **`1.5`** (`24 px`, also supporting WCAG 1.4.12 text spacing); subheadings (`20–24 px`) sit cleanly at `1.25–1.35`; display headlines (`32–48 px`) tighten to `1.1–1.2` so wrapped titles stay unified.

```css
.article-copy {
  font-size: 1rem;
  line-height: 1.5;
  max-inline-size: 65ch;
}

.metric-table td {
  font-variant-numeric: tabular-nums;
}
```

- `✗` Leaving `line-height: 1.5` on a `48 px` headline (`72 px` per line): wrapped words drift apart until they read like two disconnected lines.
- `✓` Declaring unitless `line-height` values (`1.5`, `1.2`) so descendants inherit the multiplier rather than a rigid pixel height.

## Text contrast under WCAG 2.2 AA

The WCAG contrast ratio compares the relative luminance of the lighter color (`L1`) and darker color (`L2`), spanning `1:1` to `21:1`:

> contrast = (L₁ + 0.05) ÷ (L₂ + 0.05)

| Element category | WCAG 2.2 AA minimum | AAA reference | Criterion |
|---|---|---|---|
| **Normal text** (`< 24 px`, or `< 18.66 px` bold) | **4.5:1** | 7:1 | 1.4.3 |
| **Large text** (`≥ 24 px` regular, or `≥ 18.66 px` bold) | **3:1** | 4.5:1 | 1.4.3 |
| **UI components & informative icons** (input borders, controls) | **3:1** | — | 1.4.11 |

:::callout[Placeholders and light font weights still count]{type="warning"}
WCAG 1.4.3 applies to helper copy and visible input placeholders too. A muted slate like `#94a3b8` on pure white sits around `2.6:1` and fails AA—and ultra-thin weights (`300`) erode perceived contrast even when the formula barely clears the threshold.
:::
