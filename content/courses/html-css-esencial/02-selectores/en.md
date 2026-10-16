---
title: Precise CSS selectors
slug: css-selectors
objective: Style elements with type, class, descendant, position and state selectors without modifying the HTML.
minutes: 40
---

## A CSS rule = who + what

```css
nav a {
  text-decoration: none;
  color: #0b6e4f;
}
```

The **selector** (`nav a`) says *who* the rule applies to; the **declarations** say *what* changes. Writing good CSS is mostly about choosing the right selector: not so broad that it hits everything, not so narrow that you must edit the HTML.

## The selectors you will use 90% of the time

| Selector | Picks | Example |
|---|---|---|
| Type | every tag of that type | `p` |
| Class | elements with that class | `.highlight` |
| Descendant | those inside another one | `nav a` (only the menu links) |
| Position | by their place among siblings | `li:first-child` |
| State | by what the user is doing | `a:hover` (mouse over it) |

They combine: `nav a:hover` means "the menu links, while the mouse is over them".

## When two rules clash: specificity

If two rules give the same element different values, the **more specific** one wins: an id (`#x`) beats a class or a state (`.x`, `:hover`), and those beat a tag (`p`). With equal specificity, **the later one** wins. That is why `nav a { color: green }` beats `a { color: blue }` even when it comes first.

:::callout[Do not touch the HTML to style it]{type="key"}
If you need to add a class or a `style="…"` to paint something, first look for a selector that already reaches it. HTML describes the content; CSS decides how it looks. Keeping them apart is what makes a site easy to maintain.
:::

In the practice you will style a page **without changing a single line of its HTML**. The result is checked, not the exact selector you write: any correct selector works, but if your rule reaches elements it should not, it will show.
