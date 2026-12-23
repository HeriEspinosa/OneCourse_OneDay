---
title: CSS variables, @layer, logical properties and :has()
slug: css-variables-layers-and-has
objective: Structure the cascade with :root variables, @layer, logical properties and :has() without relying on !important.
minutes: 50
---

## The real-world situation

Lucas maintains the website of NubeFlow, a storage SaaS. The stylesheet is six years old, 9,000 lines long and contains 140 `!important` declarations. Every color change means hunting for the same hex value in dozens of places, and one component's styles override another's depending on the order in which files load. To highlight the recommended plan card, a *script* adds a class when it detects the "Popular" badge inside it.

The company is about to launch in Arabic and Hebrew-speaking markets, which read right to left. In the first test, every side margin, padding and border ends up reversed. Lucas needs a CSS foundation that is predictable, easy to change and ready for any writing direction.

## The concept

**CSS variables (*custom properties*).** They are declared with `--name` and used with `var(--name)`. Unlike preprocessor variables, they exist at runtime: they inherit, can be redefined on a specific selector and changed with JavaScript or a *media query*. Declaring design values in `:root` (colors, spacing, radii) creates a single source of truth.

**Cascade layers with `@layer`.** They let you decide priority by blocks, regardless of each selector's specificity:

```css
@layer base, components, utilities;
```

A rule in a later layer beats one in an earlier layer even with lower specificity. **Unlayered** styles beat everything in layers, which matters when combining your own CSS with libraries. Priority stops depending on file load order or on writing longer selectors.

**Controlled specificity.** `:where()` has zero specificity and suits base styles that should be easy to override; `:is()` takes the specificity of its strongest argument. With layers and `:where()`, `!important` becomes unnecessary except in very specific cases.

**`:has()`, the relational selector.** It selects an element based on what it contains or what follows it: `.plan:has(.badge)` styles the card that contains a badge. It has been Baseline since late 2023 and replaces many *scripts* that only added classes.

**Logical properties.** Instead of `left` and `right`, you use directions relative to the text flow: `inline` (reading direction) and `block` (paragraph direction). `padding-inline`, `margin-block-start` or `border-inline-start` flip on their own when the document uses `dir="rtl"`.

**Native nesting.** CSS allows nesting rules without a preprocessor (`.card { &:hover { … } }`), which groups a component's states together.

## Worked example

Lucas starts with the plan cards. The layer order `@layer base, components;` comes first. In `base`, `:root` declares the variables `--surface: #f8fafc`, `--ink: #0f172a` and `--accent: #1d4ed8`, along with the `body` style.

In `components`, the `.plan` card uses `background-color: var(--surface)`, `color: var(--ink)`, `padding-inline: 1.25rem`, `padding-block: 1rem` and `border-inline-start: 4px solid #cbd5e1`. The recommended card is highlighted without JavaScript:

```css
.plan:has(.badge) {
  border-inline-start-color: var(--accent);
  background-color: #eff6ff;
}
```

When the page switches to `dir="rtl"`, the colored border and padding move to the right side without touching the CSS. Lucas then extends the pattern across the site: repeated values become variables (46 distinct colors become 12 variables), each component moves into the `components` layer, the *reset* into `base` and utility classes into `utilities`. The 140 `!important` declarations drop to 3, all in utilities that must always win. The script that flagged the popular card disappears.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Values repeated by hand | Slow, inconsistent changes | Variables in `:root` |
| Winning the cascade with `!important` | An unmaintainable priority arms race | Layers with `@layer` and `:where()` |
| Depending on file load order | Styles change when imports are reordered | Explicit layer order |
| `left`, `right`, `margin-left` | Broken layouts in right-to-left languages | Logical properties |
| JavaScript only to add classes based on content | More code and flicker | `:has()` |

## Professional judgment

Design the cascade before writing styles. Decide which layers exist and in what order, and let every rule live in the right one. Specificity should be low and predictable; if you need a very long selector or `!important`, the rule is probably in the wrong layer.

Use variables for any design value that may repeat or change. Besides easing maintenance, they lay the groundwork for themes, dark mode and per-customer customization.

Write logical properties by default, even if today you only publish in left-to-right languages. It costs the same and avoids a rewrite the day another market arrives.

## Checklist

- [ ] Design values live in variables on `:root`.
- [ ] The layer order is declared at the top of the stylesheet.
- [ ] There is no `!important` except in justified utilities.
- [ ] Side spacing and borders use logical properties.
- [ ] Content-dependent styles use `:has()` instead of JavaScript.

:::callout[Key idea]{type="key"}
Make the cascade predictable: design values in `:root` variables, priorities declared with `@layer` instead of `!important`, logical properties that work in any writing direction and `:has()` to style by content without JavaScript.
:::
