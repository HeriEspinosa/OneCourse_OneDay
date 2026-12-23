---
title: Tailwind CSS v4, the Oxide engine and @theme
slug: tailwind-v4-and-theme
objective: Configure design systems in Tailwind CSS v4 using @import, @theme, CSS variables, oklch and @container variants.
minutes: 50
---

## The real-world situation

Mateo leads *frontend* at an agency that maintains twenty client websites with Tailwind. Each project has its own `tailwind.config.js` with hundreds of lines, different plugins and colors copied by hand from Figma. Brand colors exist only as Tailwind classes, so when a component written in plain CSS needs the main color, someone copies it again as hex. Over time, the brand blue exists in five slightly different shades.

In addition, compiling the CSS of the largest project takes several seconds on every change, and using *container queries* requires installing a separate plugin. The agency wants to standardize new projects on Tailwind CSS v4 and define brand tokens only once.

## The concept

**Configuration in CSS.** Tailwind CSS v4 moves configuration into the CSS itself. The three `@tailwind` directives are replaced by one line:

```css
@import "tailwindcss";
```

Design tokens are declared with the `@theme` directive, using namespaces Tailwind recognizes:

```css
@theme {
  --color-brand: oklch(0.56 0.21 255);
  --font-display: "Inter", sans-serif;
  --breakpoint-3xl: 120rem;
}
```

Each variable generates **two things**: the matching utilities (`bg-brand`, `text-brand`, `font-display`, `3xl:`) and a real CSS variable on `:root` (`var(--color-brand)`), usable from any CSS. The token exists once and serves both the classes and hand-written CSS.

**The Oxide engine.** Version 4 rewrote the engine with parts in Rust: full builds and, above all, incremental builds are much faster. It detects content files automatically, and `@source` lets you add paths it does not find.

**Colors in `oklch`.** The default palette uses `oklch()`, a perceptually uniform color space: varying lightness produces visually even steps and makes accessible scales easier to build. `color-mix()` lets you derive variants, such as transparencies, from a token.

**Built-in features.** *Container queries* are included: `@container` on the parent and variants like `@md:grid-cols-2` on the children. `@utility` defines your own utilities, `@custom-variant` creates variants (for example, a dark mode toggled by attribute) and `@variant` applies variants inside CSS.

**Layers and your own styles.** Tailwind v4 uses native cascade layers (`theme`, `base`, `components`, `utilities`). Your own **unlayered** CSS, such as a `* { margin: 0; padding: 0; }` reset, beats every utility and cancels classes like `p-6`. Your own styles go in the right layer.

**Versions and compatibility.** Tailwind v4 targets modern browsers (Safari 16.4, Chrome 111 and Firefox 128 or later), because it relies on layers, registered properties and `color-mix()`. Version 4.2, from February 2026, added a webpack plugin, new palettes and logical property utilities, and 4.3 brought scrollbar utilities.

## Worked example

Mateo builds the agency's base template. The main file starts with `@import "tailwindcss";` followed by a `@theme` block with brand tokens exported from Figma: the main color in `oklch(0.56 0.21 255)`, its text version for light backgrounds, the heading font and an extra breakpoint. Colors are no longer copied: the carousel component written in CSS uses `var(--color-brand)`, the same value as `bg-brand`.

For the soft background tint, instead of inventing another color Mateo uses `color-mix(in oklch, var(--color-brand) 12%, white)`. For attribute-based dark mode, the template declares `@custom-variant dark (&:where([data-theme=dark], [data-theme=dark] *));`.

Product cards use `@container` on the wrapper and `@md:grid-cols-2` on the content, with no plugin. When migrating the first project, padding utilities were not applied: an old unlayered reset was cancelling them. Mateo moves it into `@layer base` and the problem disappears.

Results: the JavaScript configuration file disappears, the brand blue exists only once, incremental builds go from seconds to milliseconds and new projects start from the template in minutes.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Keeping tokens in JavaScript and copying them into CSS | Duplicated values that drift | Tokens in `@theme`, available as variables |
| Unlayered custom CSS | It cancels Tailwind utilities | Put it in `@layer base` or `components` |
| Installing the container queries plugin | An unnecessary dependency | Built-in `@container` variants |
| Inventing a color for every variant | An incoherent palette | `color-mix()` from the token |
| Ignoring v4 minimum browsers | Broken styles in older browsers | Check compatibility before migrating |

## Professional judgment

Treat `@theme` as your design system's API. Every brand value enters there once and comes out as a utility and as a variable. If someone needs to type a hex value by hand, a token is missing.

Take advantage of everything being standard CSS. Variables, layers and `color-mix()` work outside Tailwind, so hand-written components, third-party libraries and Tailwind can share the same tokens.

Before adopting version 4 in an existing project, review which browsers it must serve. If a meaningful share of your users runs browsers older than the minimums, that constraint outweighs the benefits of the new engine.

## Checklist

- [ ] The main stylesheet uses `@import "tailwindcss"` and not the old directives.
- [ ] Brand tokens are declared once in `@theme`.
- [ ] Custom CSS uses `var(--color-…)` instead of copied values.
- [ ] Custom styles live in layers and do not cancel utilities.
- [ ] Target browsers have been checked against the v4 minimums.

:::callout[Key idea]{type="key"}
In Tailwind v4 the CSS is the configuration: import `tailwindcss`, declare tokens once in `@theme` to get utilities and variables, use `oklch` and `color-mix()` for coherent palettes, rely on built-in *container queries* and put your own CSS in layers.
:::
