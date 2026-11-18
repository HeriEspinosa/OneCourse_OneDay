---
title: Semantic HTML and alternative text
slug: semantic-html-and-alt-text
objective: Transform a div-based page into semantic HTML with landmarks, headings, real buttons and correct alternative text.
minutes: 45
---

## Accessibility is quality, not an extra

One in six people worldwide lives with a significant disability, according to the World Health Organization. Many browse with a **screen reader**, with the **keyboard** only, with zoom or with voice control. The W3C **Web Content Accessibility Guidelines (WCAG)** define how to make the web work for all of them. The current version is **WCAG 2.2** (a W3C Recommendation since October 2023) and the level most laws and contracts require is **AA**. In the European Union, for example, the European Accessibility Act has applied since 28 June 2025 to products and services such as e-commerce and banking.

## Correct HTML is already accessible

A screen reader does not see colors or sizes: it reads the **structure**. That is why the first rule is to use the element that means what you want to say:

| Instead of… | Use… | Because… |
|---|---|---|
| `<div class="header">` | `<header>`, `<nav>`, `<main>`, `<footer>` | They create **landmarks** users can jump to with a shortcut. |
| `<div class="big-title">` | `<h1>` … `<h6>` | Headings are the page's table of contents. |
| `<div onclick="…">Buy</div>` | `<button>Buy</button>` | A button gets focus, responds to Enter and Space and is announced as a button. |

Use **a single `<h1>`** per page and do not skip levels for looks (from `h2` to `h4`): size is changed with CSS. Declare the language with `<html lang="en">` so the reader pronounces correctly.

## Alternative text: describe the purpose

Every image needs the `alt` attribute (success criterion 1.1.1, level A):

- **Informative image:** describe what it contributes. `alt="Bag of Chiapas coffee, 500 g"`, not `alt="image"` or the file name.
- **Decorative image** (a divider, an ornament): an empty `alt=""`. The reader skips it. Without `alt`, many readers read out the file name instead.
- **Image inside a link or button:** the `alt` describes the **action** ("Go to cart"), not the drawing.

:::callout[First rule of ARIA]{type="key"}
If a native HTML element exists with the meaning and behavior you need, use it instead of reinventing it with a `div` and `role` attributes. Misused ARIA makes accessibility worse.
:::

In the practice you will turn a coffee shop page built only with `div`s into semantic HTML, without changing what it looks like.
