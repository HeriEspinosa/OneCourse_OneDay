---
title: Interface typography, modular scale and WCAG 2.2 contrast
slug: typography-and-legibility
objective: Calculate modular type scales, legible line measures and text contrast ratios meeting WCAG 2.2 AA.
minutes: 50
---

## The real-world situation

Mateo designs the dashboard for Cifra, a finance app for small businesses. Customers complain that it is "hard to read." Reviewing it, Mateo finds eleven different text sizes (13, 14, 15, 17 px…), subtitles barely distinguishable from body text, help paragraphs 120 characters per line long and help text in light gray on white. In the transactions table, figures jump around when they update because each digit has a different width. A customer with low vision has written to support: the form field text is unreadable.

## The concept

**Functional typography.** In product design, typography aims for fast recognition and zero ambiguity. A good interface font has a generous x-height, open shapes and clearly distinguishes `1`, `I`, `l` and `0`, `O`. For prices, metrics and tables, turn on **tabular figures** (`font-variant-numeric: tabular-nums`): every digit takes the same width and columns stay put.

**Modular scale.** Start from a base size (usually 16 px = `1rem`) and multiply each level by a constant ratio:

> size(n) = base × rⁿ

| Ratio | Name | Levels 0 / +1 / +2 (16 px base) | Context |
|---|---|---|---|
| 1.125 | Major second | 16 / 18 / 20.3 px | Dense dashboards and tables |
| 1.200 | Minor third | 16 / 19.2 / 23 px | General-purpose apps |
| 1.250 | Major third | 16 / 20 / 25 px | Product and commerce sites |

Keep it to five or six steps and express them in `rem` to respect the size the user set in the browser. Reading text stays at 16 px or more, and metadata at 12–14 px or more.

**Line length and line height.**

- **Measure:** **45 to 75 characters per line** for continuous reading, with a sweet spot around 60–65 (`max-inline-size: 65ch`).
- **Line height:** varies **inversely** with size. 16 px body: `1.5`. 20–24 px subtitles: `1.25–1.35`. 32–48 px headings: `1.1–1.2`. Declare it unitless so children inherit the factor.

**Contrast under WCAG 2.2 AA.** The contrast ratio compares the relative luminance of the lighter color (L₁) and the darker one (L₂), from 1:1 to 21:1:

> contrast = (L₁ + 0.05) ÷ (L₂ + 0.05)

| Element | AA minimum | AAA reference | Criterion |
|---|---|---|---|
| Normal text (under 24 px, or under 18.66 px bold) | 4.5:1 | 7:1 | 1.4.3 |
| Large text (24 px or more, or 18.66 px or more bold) | 3:1 | 4.5:1 | 1.4.3 |
| UI components and informative icons | 3:1 | — | 1.4.11 |

Criterion 1.4.3 also applies to help text and visible placeholders. Very thin weights lower perceived contrast even when the calculation is borderline.

## Worked example

Mateo rebuilds the dashboard typography:

1. **Scale.** A 1.2 ratio suits a general-purpose app with tables: 13.3 px (metadata, `0.833rem`), 16 px (body), 19.2 px (subtitle), 23 px (section title) and 27.6 px (page title). Eleven sizes become five.
2. **Figures.** `tabular-nums` goes on the transactions table, with amounts right-aligned.
3. **Measure and line height.** Help text is capped at `65ch` with `line-height: 1.5`; headings move to `1.2`.
4. **Contrast.** The help text gray, `#94a3b8` on white, gives about 2.6:1 and fails. It becomes `#475569`, about 7.6:1. Placeholders move to `#64748b`, about 4.8:1, and every field gets a visible label so nothing depends on the placeholder.

In the next round of testing, time to find a specific transaction drops 30%, and the customer with low vision confirms the forms are now usable.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Arbitrary sizes | Soft, inconsistent hierarchies | A modular scale of five or six steps |
| Fixed px sizes | Ignores the size the user configured | Use `rem` |
| Lines over 75 characters | Readers lose the next line | Cap at about 65 characters |
| `line-height: 1.5` on large headings | Lines look like separate sentences | Line height inverse to size |
| Light gray help text or placeholders | Fails 4.5:1 | Check contrast on all text |
| Proportional figures in tables | Columns jump around | `tabular-nums` |

## Professional judgment

A designer with good judgment wants interface text to be read effortlessly and scanned quickly. They work with a closed scale of few steps in relative units and adjust measure and line height by size. They check the contrast of all text, including help text, placeholders and disabled states that convey information, instead of trusting their eyes. They use tabular figures wherever numbers are compared. And they test with people of varied visual abilities, because text makes up most of almost any interface.

## Checklist

- [ ] There is a modular scale of five or six steps in `rem`.
- [ ] Reading text is at least 16 px.
- [ ] Text blocks do not exceed 75 characters per line.
- [ ] Line height is larger for body text and smaller for headings, unitless.
- [ ] All normal text meets 4.5:1 and large text 3:1.
- [ ] Placeholders and help text also meet contrast.
- [ ] Numeric tables use tabular figures.

:::callout[Key idea]{type="key"}
Good interface typography is predictable: a short modular scale in `rem`, lines of 45–75 characters, line height inverse to size and a minimum contrast of 4.5:1 for normal text, including help text and placeholders.
:::
