---
title: Themes, dark mode, and accessible contrast
slug: themes-and-accessible-contrast
objective: Design light, dark, and multi-brand themes on semantic tokens and verify their WCAG 2.2 AA contrast automatically.
minutes: 50
---

## The real-world situation

Acme wants to launch dark mode within a month, plus a second brand for its business line. The first design proposal inverts the colors: pure black background, pure white text and the same blue for buttons. In testing, secondary text is barely readable in dark mode, input borders disappear and the new brand green makes button text illegible. Rubén, a design system engineer, wants every theme to be correct by construction and contrast to be checked automatically.

## The concept

**Themes pivot on semantic tokens.** A theme is a set of values for the same semantic tokens. `color.surface.page` or `color.text.muted` exist in every theme; what changes is which primitive they point to in each mode. Components do not know which theme is active: they always consume the same names.

**Dark mode is not an inversion.** Some guidelines for designing it well:

- **Avoid pure black** as a background: with pure white text it causes excessive contrast and halos on some screens. Very dark grays are typically used.
- **Express elevation with slightly lighter surfaces,** since shadows barely show on dark backgrounds.
- **Desaturate or lighten action colors,** which vibrate or lose contrast on dark backgrounds.
- **Check contrast again:** a pair that passes in light mode may fail in dark.

**Multi-brand.** A second brand is just another mode: the same semantic tokens with different primitives. If the three-tier architecture is sound, adding a brand requires no component changes.

**Contrast according to WCAG 2.2.** The standard defines a color's **relative luminance** from its linearized sRGB channels, and the **contrast ratio** as `(lighter L + 0.05) / (darker L + 0.05)`, ranging from 1 to 21. The level AA minimums are:

| Element | Minimum | Criterion |
|---|---|---|
| Normal text | 4.5:1 | 1.4.3 |
| Large text (18 pt, or 14 pt bold) | 3:1 | 1.4.3 |
| Interface components and graphics (field borders, icons, focus) | 3:1 | 1.4.11 |

The ratio is not rounded in your favor: 4.49 does not meet 4.5. An alternative method is being studied for a future version of the guidelines, but today the enforceable reference is WCAG 2.2.

**Respect the user's preference.** The `prefers-color-scheme` query lets you start from the operating system's preference, but users must be able to choose and their choice must be remembered. The CSS `color-scheme` property tells the browser which themes the page supports, so native controls and scrollbars adapt.

**Automate the check.** The system defines a list of pairs that must meet contrast (text on surface, text on button, field border on surface) and continuous integration checks them in every mode on every token change.

## Worked example

Rubén sets up the automated audit and runs it on the first proposal.

1. **Pairs.** Four critical pairs are defined: primary text on page, secondary text on page, button text on button and field border on page.
2. **Light mode.** Primary text gives 17.85:1 and secondary text, `#767676` on white, 4.54:1: it passes, but only just. The field border, `#94a3b8`, gives 2.56:1 and misses the 3:1 required for components. It is darkened.
3. **Dark mode.** Secondary text, `#64748b` on `#0f172a`, gives 3.75:1 and fails. The gray is lightened. The background moves from pure black to a very dark bluish gray, and the button blue is lightened to `#60a5fa` with dark text: 7.02:1.
4. **New brand.** Green `#16a34a` with white text gives 3.30:1: it fails for normal text. Design picks a darker green for the button background and keeps the light green for illustrations.
5. **Continuous integration.** The audit becomes a gate: no token change is merged with pairs below the minimum.

Dark mode and the second brand launch with no contrast issues in the external audit.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Inverting the colors | Broken contrast and eye strain | Design dark mode deliberately |
| Components that know the theme | Duplication and bugs | Themes only in semantic tokens |
| Checking contrast only in light mode | Dark mode fails | Audit every mode |
| Forgetting borders and icons | They fail the 3:1 for components | Include them in the pairs |
| Rounding in your favor | 4.49 is not 4.5 | Compare the exact value |
| Ignoring the user's choice | An imposed experience | `prefers-color-scheme` plus a saved choice |

## Professional judgment

Engineers who design themes with judgment build them at the semantic tier, so components do not change when a mode or brand is added. They design dark mode properly, without inverting colors, and check text and component contrast in every mode with the WCAG formula. They turn that check into an automated gate and respect the user's preference.

## Checklist

- [ ] Themes change only the values of semantic tokens.
- [ ] Components do not know which theme is active.
- [ ] Dark mode uses neither pure black nor inverted colors.
- [ ] Normal text meets 4.5:1 in every mode.
- [ ] Borders, icons and focus meet 3:1.
- [ ] Ratios are not rounded in your favor.
- [ ] CI audits the contrast of every mode.
- [ ] Users can choose a theme and their choice is remembered.

:::callout[Key idea]{type="key"}
A theme is another set of values for the same semantic tokens. Design dark mode properly and check in CI the WCAG 2.2 contrast of every pair in every mode: 4.5:1 for text and 3:1 for components.
:::
