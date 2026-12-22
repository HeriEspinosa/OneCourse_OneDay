---
title: CSS selectors, cascade, and specificity
slug: css-selectors
objective: Style elements with precise CSS selectors honoring cascade and specificity without editing HTML.
minutes: 50
---

## Real-world situation

You work on the frontend of a digital publication whose HTML is output by a CMS template you cannot freely edit on every page. You pick up a straightforward ticket: remove underlines only from navigation links, change their hover color, ensure keyboard focus stays visible, and bold only the first step of recipe instructions. A teammate writes `a { text-decoration: none !important; }` and wipes underlines off every inline link inside articles—hurting internal click-throughs and violating accessibility because body links blend into plain text. Mastering CSS selectors and the cascade lets you target elements surgically without modifying HTML or reaching for `!important`.

## The concept

Every CSS rule pairs a **selector** (which elements match) with a declaration block (`property: value`). In daily production work, 95% of styling precision comes from combining five selector families:

| Kind | Syntax | What it matches | Specificity `(a, b, c)` |
|---|---|---|---|
| **Type / element** | `p`, `a`, `li` | Every element of that tag | `(0, 0, 1)` |
| **Class / attribute** | `.highlight`, `[type="email"]` | Elements carrying that class or attribute | `(0, 1, 0)` |
| **Pseudo-class** | `:hover`, `:focus-visible`, `:first-child` | Interactive state or sibling position | `(0, 1, 0)` |
| **Combinator** | `nav a` (descendant), `ol > li` (direct child) | Structural relationship between elements | Sum of parts |
| **ID** | `#header` | One element with that `id` (avoid in CSS) | `(1, 0, 0)` |

Whenever two rules declare different values for the same property on the same element, the browser resolves the conflict through the **cascade** in strict order:

1. **Origin and importance:** `!important` declarations override normal rules—which is why overusing `!important` triggers an unmaintainable arms race.
2. **Specificity `(a, b, c)`:** compare `a` (IDs) first, then `b` (classes, attributes, pseudo-classes), then `c` (element types and pseudo-elements). No number of type selectors beats a single class: `(0, 1, 0)` always beats `(0, 0, 12)`.
3. **Source order:** when specificity ties, **the rule declared later wins**.

In addition, typographic properties such as `color`, `font-family`, and `line-height` **inherit** from parent to child (unless user-agent defaults intervene, as with `<a>` link color and underline), while box properties like `background-color`, `border`, and `padding` never inherit.

## Worked example

Consider a recipe page with links in `<nav>`, `<main>`, and `<footer>`, elements carrying `.highlight`, and an ordered `<ol>` list of steps. You can satisfy five exact requirements without editing a single character of HTML:

```css
/* 1. Readable dark gray paragraphs (specificity 0,0,1) */
p {
  color: #333333;
}

/* 2. Reusable highlight class across elements (0,1,0) */
.highlight {
  background-color: #fff3c4;
}

/* 3. Menu links only: leaves <main> and <footer> links underlined (0,0,2) */
nav a {
  text-decoration: none;
}

/* 4. Interactive states scoped to menu: pointer hover + keyboard focus (0,1,2) */
nav a:hover {
  color: #0b6e4f;
}

nav a:focus-visible {
  outline: 2px solid #0b6e4f;
}

/* 5. Only the first direct <li> inside <ol> (0,1,2) */
ol > li:first-child {
  font-weight: 700;
}
```

Notice two subtle points:
- `nav a` carries specificity `(0, 0, 2)` and scopes `text-decoration: none` strictly to the menu, preserving browser underlines on article and footer links.
- `ol > li:first-child` pairs the direct-child combinator `>` with `:first-child`, preventing styles from leaking into nested lists or later steps.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Writing overly broad tag rules like `a { text-decoration: none; }` | Body copy links lose underlines and become indistinguishable from regular text | Scope rules contextually (`nav a`) instead of stripping defaults globally |
| Fighting specificity wars with `!important` or `#id` selectors | Every new override demands another `!important` or brittle chains like `#app .box div p` | Keep specificity flat and low using classes and short combinators; order rules from general to specific |
| Adding extra classes or inline `style="..."` for every minor style tweak | Markup grows bloated and mixes presentation into semantic HTML | Reach for combinators (`>`, `+`) and pseudo-classes (`:first-child`, `:not()`, `:focus-visible`) first |
| Styling `:hover` while forgetting `:focus-visible` (or setting `outline: none`) | Keyboard users tabbing through links have no visible cue where focus sits | Keep or style a high-contrast `:focus-visible` outline meeting WCAG AA |
| Confusing `div p` (any descendant) with `div > p` (direct child only) | Styles bleed unexpectedly into nested cards or lists | Use `>` whenever a rule should target only immediate children |

## Professional judgment

Keeping **specificity low and predictable** is the hallmark of maintainable stylesheets. Avoid styling via `#id`: one ID `(1, 0, 0)` outweighs ten chained classes and makes component overrides brittle. Reserve `id` attributes for anchor targets, `<label for>` bindings, and testing, leaving classes, semantic elements, and pseudo-classes for CSS.

Also distinguish `:focus` from **`:focus-visible`**: while `:focus` shows an outline even on mouse click, `:focus-visible` appears specifically for keyboard and assistive-technology navigation, giving pointer users a crisp UI while keeping keyboard focus 100% accessible (WCAG 2.2 criterion 2.4.7).

## Checklist

- [ ] Scoped every selector to its exact context (`nav a`, `ol > li:first-child`) to prevent side effects.
- [ ] Avoided inline `style="..."`, `#id` styling selectors, and `!important`.
- [ ] Verified excluded elements (body links, remaining list steps) keep their intended styling.
- [ ] Styled interactive states for both mouse (`:hover`) and keyboard (`:focus-visible`).
- [ ] Ordered stylesheet rules cleanly from broad element defaults to specific classes and states.

:::callout[Key takeaway]{type="key"}
Precision in CSS comes from contextual selectors and low specificity: target exactly the elements you intend to style without breaking neighboring elements or altering the HTML.
:::
