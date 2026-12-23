---
title: Automated chart review with a style guide
slug: automated-chart-review
objective: Implement an automatic reviewer that applies the chart style guide, including WCAG contrast calculation, before publishing.
minutes: 50
---

## The real-world situation

The analytics team publishes more than 200 charts a month across reports, dashboards and presentations. It has an excellent style guide in a PDF that almost nobody opens. The last audit found bars with a cropped axis, nine-slice pie charts, untitled charts and light-gray text that was unreadable on white backgrounds. Reviewing every chart by hand does not scale and depends on how tired the reviewer is. The team lead proposes turning the rules into code: the reporting tool already exports a specification of every chart, and an automatic reviewer can block the ones that break the guide from being published.

## The concept

**The style guide as code.** Just as a *linter* checks source code before it is merged, a chart reviewer checks objective rules against the chart's **specification**: type, values, axis limits, colors, title. Many modern tools describe charts declaratively (Vega-Lite, Plotly configurations or dashboard library settings), so the specification is data that can be analyzed without looking at the image.

**What can and cannot be automated.** Objective rules are good candidates: bars or areas with the axis above zero, dual axes, 3D effects, pies with more than five slices or percentages that do not add up to 100, line charts with too many series, a missing title and insufficient contrast. Judgment calls, such as whether the chart answers the question or whether the headline is honest, still need a person. The automatic reviewer does not replace peer review, but it frees it from the mechanical part.

**Stable issue codes.** Each rule returns a short, documented code (`BASELINE`, `DUAL_AXIS`, `PIE_SLICES`, `TEXT_CONTRAST`…). Stable codes make it possible to count issues, link each one to its explanation in the guide and compare runs. Returning the list sorted and without duplicates makes the result deterministic and easy to test.

**WCAG contrast, step by step.** Contrast is not estimated by eye: it is calculated. For each hexadecimal color:

1. Split the red, green and blue channels and divide them by 255.
2. **Linearize** each channel: if `c ≤ 0.04045`, `c / 12.92`; otherwise `((c + 0.055) / 1.055)^2.4`. This undoes the screen's gamma correction.
3. **Relative luminance** is `0.2126 R + 0.7152 G + 0.0722 B`: the eye is far more sensitive to green than to blue.
4. **Contrast** is `(L_lighter + 0.05) / (L_darker + 0.05)`, between 1:1 and 21:1.

WCAG 2.2 requires 4.5:1 for normal text (1.4.3) and 3:1 for the graphical marks needed to understand the chart (1.4.11). The short `#RGB` notation means doubling each digit: `#fff` is `#FFFFFF`.

**Invalid data and defaults.** A real specification arrives incomplete or with errors: colors written as "red", missing keys, odd values. The reviewer must apply documented defaults (white background, black text) and flag invalid colors with their own code instead of crashing or silently ignoring them.

## Worked example

A bar chart specification: `y_min` = 60, bars in `#FFD700` (yellow), text in `#AAAAAA`, white background and the title "Sales".

1. **Title:** present and not blank. No issue.
2. **Axis:** it is a bar chart and starts at 60 → `BASELINE`.
3. **Text contrast:** the luminance of `#AAAAAA` is 0.402 and white's is 1. Contrast = 1.05 ÷ 0.452 ≈ 2.32 < 4.5 → `TEXT_CONTRAST`.
4. **Mark contrast:** `#FFD700` has a luminance of 0.699. Contrast = 1.05 ÷ 0.749 ≈ 1.40 < 3 → `MARK_CONTRAST`.
5. **Result:** `["BASELINE", "MARK_CONTRAST", "TEXT_CONTRAST"]`.

Two useful calibration checks: gray `#767676` on white gives 4.54:1, just above the minimum for text; Okabe-Ito orange `#E69F00` gives 2.25:1, so on a white background it needs direct labels or a darker shade.

## Common mistakes and anti-patterns

| Mistake | Consequence | Fix |
|---|---|---|
| Reviewing only by hand | Errors that depend on fatigue | Automate the objective rules |
| Automating judgment too | False positives and distrust of the tool | Leave judgment to peer review |
| Free-text messages instead of codes | Impossible to count or link issues | Stable, documented codes |
| Computing contrast without linearizing | Wrong ratios near the threshold | Apply the full WCAG formula |
| Crashing on an invalid color | The reviewer breaks on real data | Flag `BAD_COLOR` and continue |
| Results in varying order | Fragile tests | A sorted list without duplicates |

## Professional judgment

Start with a few high-precision rules: a reviewer that is often wrong is quickly ignored. Add new rules when an audit finds a recurring error.

Integrate the reviewer where people already work: in the reporting tool's export, in the continuous integration of the dashboards repository or as a pre-publish check. Distinguish between blocking issues (truncated bar axis, text contrast) and warnings that only inform.

Remember the nuances: WCAG 1.4.11 requires 3:1 for graphical elements needed to understand the information. If every bar carries its labeled value, color is no longer essential. Document these exceptions in the guide so the reviewer and people apply the same criteria.

## Checklist

- The style guide's objective rules are written as code.
- Each rule returns a stable code linked to its explanation.
- Contrast is calculated with the WCAG relative luminance formula.
- `#RGB` and `#RRGGBB` colors are accepted, case-insensitive.
- Defaults are documented, and invalid colors are flagged.
- The result is a sorted list without duplicates.
- There are tests with clean cases, cases with several issues and invalid data.
- Peer review remains in place for judgment calls.

:::callout[Key idea]{type="key"}
What can be measured gets automated: axes, chart types, titles and WCAG contrast. A reviewer with stable codes and clear defaults frees people for what truly requires judgment.
:::
