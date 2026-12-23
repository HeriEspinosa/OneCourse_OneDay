---
title: Semantic HTML and alternative text
slug: semantic-html-and-alt-text
objective: Transform a div-based page into semantic HTML with landmarks, headings, real buttons and correct alternative text.
minutes: 50
---

## The real-world situation

The Altura Coffee online store sells across the European Union. A blind person tried to buy with their screen reader and gave up: the page had no landmarks or headings, the "Buy" button did not respond to the keyboard, and the photos were announced as "IMG_4032.jpg". With the European Accessibility Act in force, management asks you to make the home page navigable and usable without seeing the screen, without changing the design.

## The concept

**Accessibility is quality, not an extra.** One in six people in the world lives with a significant disability, according to the World Health Organization. Many browse with a **screen reader**, with the **keyboard** only, with zoom, or with voice control, and anyone may need these temporarily, because of an injury or age. The W3C's **Web Content Accessibility Guidelines (WCAG)** define how to make the web work for all of them.

**The current framework:**

- **WCAG 2.2** has been a W3C Recommendation since October 2023, and the level most laws and contracts require is **AA**. WCAG 3.0 is still a draft and does not replace WCAG 2.
- In the European Union, the **European Accessibility Act** has applied since 28 June 2025 to products and services such as e-commerce and banking. The technical standard that accompanies it, EN 301 549, published version 4.1.1 in September 2026, which takes WCAG 2.2 AA as the reference for the web.

**Correct HTML is already accessible.** A screen reader does not see colors or sizes: it reads the **structure**. That is why the first rule is to use the element that means what you want to say:

| Instead of… | Use… | Because… |
|---|---|---|
| `<div class="header">` | `<header>`, `<nav>`, `<main>`, `<footer>` | They create **landmarks** you can jump to with a shortcut |
| `<div class="big-title">` | `<h1>` … `<h6>` | Headings are the page's table of contents |
| `<div onclick="…">Buy</div>` | `<button>Buy</button>` | It gets focus, responds to Enter and Space, and is announced as a button |
| A `<div>` with links | `<ul>` and `<li>` | The screen reader announces how many items there are |

Use **a single `<h1>`** per page and do not skip levels for looks, from `h2` to `h4`: size is changed with CSS. Declare the language with `<html lang="en">` so the screen reader pronounces correctly, and give each page a `<title>` that identifies it.

**Alternative text: describe the function.** Every image needs the `alt` attribute (criterion 1.1.1, level A):

- **Informative image:** describe what it contributes. `alt="Bag of Chiapas coffee, 500 g"`, not `alt="image"` or the file name.
- **Decorative image**, such as a divider or an ornament: an empty `alt=""`, and the screen reader skips it. Without `alt`, many screen readers read the file name.
- **Image inside a link or button:** the `alt` describes the **action**, such as "Go to cart", not the drawing.
- **Complex graphics:** a short text in `alt` and the full information in the page text or in a table.

**The first rule of ARIA.** If a native HTML element exists with the meaning and behavior you need, use it instead of reinventing it with `div` and `role` attributes. Misused ARIA makes accessibility worse.

## Worked example

**Step 1. Listen to the page.** With a screen reader, the home page is announced as a stream of unstructured text, and the headings key finds none.

**Step 2. Landmarks.** The header becomes `<header>`, the menu `<nav>`, the products `<main>`, and the footer `<footer>`.

**Step 3. Headings.** The store name is the only `<h1>`, and each product has its `<h2>`. The look does not change, because size is controlled with CSS.

**Step 4. Buttons and images.** "Buy" becomes a `<button>`. The photos describe the product, and the ornaments get `alt=""`.

**Step 5. Verify.** The person who filed the complaint moves through the page by landmarks and headings and completes the purchase in two minutes.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Everything built with `div` | The screen reader finds no landmarks or headings | Semantic elements |
| A `div` with `onclick` | It does not work with the keyboard | `<button>` |
| Skipping levels for looks | From `h2` to `h4` | Correct levels and CSS for size |
| `alt` with the file name | "IMG_4032.jpg" announced | Describe the function |
| Decorative images without `alt` | Noise for the screen reader | `alt=""` |
| A page without `lang` | Wrong pronunciation | `<html lang="en">` |

## Professional judgment

- **Correct HTML is the foundation.** No later layer makes up for a badly built structure.
- **Test with a screen reader.** Ten minutes with NVDA, VoiceOver, or TalkBack teach more than any checklist.
- **`alt` depends on context.** The same image may need different text on different pages.
- **Accessibility from the design stage.** It is cheaper to build it in than to repair it.

## Checklist

- [ ] The page declares its language and has its own title.
- [ ] There are `header`, `nav`, `main`, and `footer` landmarks.
- [ ] There is a single `h1`, and heading levels are not skipped.
- [ ] Actions use `<button>`, and navigation uses `<a>`.
- [ ] Informative images describe their function, and decorative ones have `alt=""`.
- [ ] I tested the page with a screen reader.

:::callout[Key idea]{type="key"}
A screen reader reads the structure, not the look. Using the HTML element that means what you want to say, with landmarks, headings, real buttons, and alt text that describes the function, solves most of accessibility before you write a single line of ARIA.
:::
