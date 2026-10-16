---
title: Structure with semantic HTML
slug: semantic-html
objective: Structure a page with semantic tags (header, nav, main, article and footer) that everyone can access.
minutes: 35
---

## A `<div>` says nothing; a `<nav>` says it all

HTML describes **what** each part of a page is, not how it looks. A `<div>` is a box with no meaning: to a browser, a screen reader or Google, a page made only of `<div>` elements is a wall of text. **Semantic** tags give each part a name:

```html
<header>…</header>   <!-- header: logo, title, menu -->
<nav>…</nav>         <!-- main navigation -->
<main>…</main>       <!-- the main content (one per page) -->
<article>…</article> <!-- a complete piece: a post, a news story -->
<footer>…</footer>   <!-- footer: authorship, legal links -->
```

They look exactly like a `<div>`, but they change everything else: a screen reader can jump straight to `<main>`, and a search engine understands which content matters.

## Headings form an outline

`<h1>` to `<h6>` are not font sizes: they are **levels of an outline**. A page has **a single `<h1>`** (its topic), and each section hangs from it with `<h2>`, `<h3>`… If you want a smaller heading, change it with CSS, not by skipping levels.

## Accessible from the first line

Two details almost everyone forgets and every audit checks:

- **The document language**: `<html lang="en">`. Screen readers pronounce correctly and browsers offer translation.
- **The alternative text** of every image: `<img src="garden.jpg" alt="Ripe tomatoes in pots on a balcony">`. Describe what the image adds, as you would to someone over the phone.

:::callout[The screen reader test]{type="key"}
Ask yourself: if you could not see the page, would you understand what each part is from its tags alone? If so, your HTML is semantic.
:::

In the practice you will get a page built only with `<div>` elements. Your job is to rebuild it with the right tags **without changing its text**. Some requirements update live as you type; others (the ones in the instructions) are checked when you submit.
