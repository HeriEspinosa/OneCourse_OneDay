---
title: Semantic dark theme, WCAG 2.2 accessibility and zero CLS
slug: dark-theme-and-accessible-motion
objective: Implement light and dark themes with semantic tokens, WCAG 2.2 AA contrast, :focus-visible, reduced motion and zero CLS.
minutes: 50
---

## The real-world situation

Alba is a developer on a personal banking app. The team added a dark mode by inverting colors with a filter and duplicating rules with a `.dark` prefix. The result has unreadable gray-on-gray text, links that vanish and, on load, a half-second white flash before the dark theme applies. Keyboard users cannot see where focus is, because a reset removed every outline.

In addition, the home page has a card animation that spins and slides, and some users with vestibular disorders have complained of dizziness. And header images reserve no space: on load they push all content down, and users tap the wrong button. Alba wants solid, accessible and stable themes.

## The concept

**Semantic tokens.** Instead of using colors by name (`--blue-700`), components use tokens by function: `--surface`, `--text`, `--accent`, `--border`. Each theme reassigns those tokens, and components do not change. A dark theme is not inverting colors: it is choosing another palette with its own contrast, usually with backgrounds that are not fully black and lighter accents.

**`color-scheme` and `light-dark()`.** The `color-scheme: light dark` property tells the browser the page supports both schemes, so native controls, scrollbars and form fields adapt. The `light-dark(light, dark)` function picks a value based on the active scheme.

**System preference and manual choice.** The default theme follows `prefers-color-scheme`, and a toggle lets users force it with an attribute such as `data-theme="dark"` on `<html>`. To avoid the initial flash, the attribute is applied by a small inline *script* before the page paints, or by the server using the saved preference.

**Contrast under WCAG 2.2 AA.**

| Element | Minimum contrast |
|---|---|
| Normal text | 4.5:1 |
| Large text (24 px, or 18.66 px bold) | 3:1 |
| UI components and focus indicators | 3:1 against adjacent colors |

Each theme must meet them on its own; an accent that works on white may fail on a dark background.

**Visible focus.** `:focus-visible` shows an indicator when navigating by keyboard without bothering mouse users. Never remove the outline without replacing it. WCAG 2.2 adds that the focused element must not be entirely hidden by other elements, such as sticky headers, and that touch targets be at least 24 × 24 pixels.

**Reduced motion.** `@media (prefers-reduced-motion: reduce)` lets you remove or soften sliding, spinning and parallax animations for those who asked for it in their system.

**Zero CLS.** Cumulative layout shift (CLS) measures how much content moves while loading. Images and videos reserve their space with `width` and `height` attributes or with `aspect-ratio`.

## Worked example

Alba declares on `:root` `color-scheme: light dark` and the tokens `--surface: #ffffff`, `--text: #0f172a` and `--accent: #1d4ed8`. In `[data-theme="dark"]` the rules set `color-scheme: dark` and reassign `--surface: #0f172a`, `--text: #f8fafc` and `--accent: #93c5fd`. Alba checks the pairs: dark text on white and light text on the dark background comfortably exceed 4.5:1, and so does the light accent on the dark background. The panel uses only tokens: `background-color: var(--surface)` and `color: var(--text)`.

A three-line *script* in the `<head>` reads the saved or system preference and sets `data-theme` before painting: the flash disappears.

The `.action` buttons get `min-block-size: 2.75rem` for a comfortable touch area and a clear focus: `outline: 2px solid var(--accent)` with `outline-offset: 2px` on `:focus-visible`. Cards keep `transition: transform 0.2s ease`, but inside `@media (prefers-reduced-motion: reduce)` it becomes `transition: none`.

Header images get `width="640"` and `height="360"` in the HTML and `aspect-ratio: 16 / 9` in CSS. The measured CLS of the home page drops from 0.21 to 0.01, below the 0.1 threshold considered good.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Inverting colors with filters | Unpredictable contrast and altered images | A dark palette with semantic tokens |
| Duplicating `.dark` rules in every component | Double maintenance | Reassign tokens per theme |
| Applying the theme after load | A flash of the wrong theme | Inline *script* or server-side theme |
| `outline: none` with no replacement | Lost keyboard users | `:focus-visible` with 3:1 contrast |
| Images without dimensions | Layout shifts and wrong taps | `width`, `height` and `aspect-ratio` |

## Professional judgment

Design themes from each color's function, not its hue. With semantic tokens, adding a third theme, for example high contrast, means reassigning values, not touching components.

Verify accessibility in each theme separately and with tools: contrast, focus and touch area break easily when a palette changes. Include these checks in automated tests and visual review.

Respect user preferences as a requirement, not an extra: color scheme, reduced motion and zoom. They are settings someone chose for a reason, often a health one.

## Checklist

- [ ] Components use only semantic tokens.
- [ ] Each theme meets WCAG 2.2 AA contrast.
- [ ] The theme is applied before painting, with no flash.
- [ ] Focus is visible with `:focus-visible` and touch targets are large enough.
- [ ] Animations respect `prefers-reduced-motion` and images reserve their space.

:::callout[Key idea]{type="key"}
Build themes with semantic tokens that each theme reassigns, check contrast in each one, apply the theme before painting, make focus visible, respect reduced motion and reserve image space to keep CLS at zero.
:::
