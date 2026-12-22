---
title: Structure with semantic HTML
slug: semantic-html
objective: Structure a web page with semantic landmarks, heading hierarchy, and accessible attributes.
minutes: 50
---

## Real-world situation

You join an online magazine publishing forty articles a week as a junior web developer. During a pre-redesign audit, the team uncovers two costly defects: screen-reader users have to sit through twenty navigation links on every page because there is no landmark to jump straight to the article, and organic search traffic dropped because crawlers cannot distinguish the headline from promotional sidebars. Opening the source reveals the classic culprit: a wall of nested `<div>` elements carrying classes like `.title`, `.menu`, and `.footer`, missing a document `lang` attribute and missing image alternative text.

## The concept

**HTML** (*HyperText Markup Language*) defines the **meaning and structure** of a document, never its visual presentation. A `<div>` is a generic wrapper with zero semantic meaning—useful only as a layout hook when no meaningful element applies. By contrast, **semantic landmark elements** tell browsers, assistive technologies, and search engines exactly what role each region plays:

- `<header>`: introductory region for the page or an article (brand, main title, primary navigation).
- `<nav>`: major navigation block containing key site links.
- `<main>`: the primary, unique content of the page (only **one** visible per document).
- `<article>`: a self-contained unit that still makes sense syndicated on its own (a blog post, news item, or full product card).
- `<section>`: a thematic grouping inside a page or article, typically introduced by a heading.
- `<footer>`: closing region for authorship, copyright, or supplementary links.

Resting on those landmarks is the **heading outline** (`<h1>` through `<h6>`), which acts as a table of contents: **one `<h1>`** naming the page's topic, followed by `<h2>` for major sections or articles and `<h3>` for subtopics—never skipping levels for visual sizing. Pair this with two mandatory WCAG 2.2 AA defaults from line one: set the language on `<html lang="en">` and give every informative image a descriptive `alt` (or `alt=""` if purely decorative).

## Worked example

Start with a typical `<div>`-heavy snippet:

```html
<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <title>Green Magazine</title>
</head>
<body>
  <div class="header">
    <div class="title">Green Magazine</div>
    <div class="menu">
      <a href="/">Home</a>
      <a href="/guides">Guides</a>
      <a href="/contact">Contact</a>
    </div>
  </div>
  <div class="content">
    <div class="post">
      <div class="post-title">Balcony drip irrigation</div>
      <img src="drip.jpg">
      <p>Set up a simple drip line in twenty minutes and cut water use by up to 60%.</p>
    </div>
  </div>
  <div class="footer">© 2026 Green Magazine</div>
</body>
</html>
```

Refactoring to semantic HTML gives every block its true element without altering a word of copy:

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Green Magazine</title>
</head>
<body>
  <header>
    <h1>Green Magazine</h1>
    <nav aria-label="Main navigation">
      <a href="/">Home</a>
      <a href="/guides">Guides</a>
      <a href="/contact">Contact</a>
    </nav>
  </header>
  <main>
    <article>
      <h2>Balcony drip irrigation</h2>
      <img src="drip.jpg" alt="Drip irrigation tubing watering potted plants on a balcony">
      <p>Set up a simple drip line in twenty minutes and cut water use by up to 60%.</p>
    </article>
  </main>
  <footer>© 2026 Green Magazine</footer>
</body>
</html>
```

Without a single line of CSS or JavaScript, the page immediately supports screen-reader landmark jumping, accurate voice pronunciation, meaningful image descriptions, and clear search indexing. In automated accessibility audits such as Lighthouse or axe DevTools, these structural foundations eliminate the most common Level A WCAG 2.2 violations before visual styling even begins.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Picking `<h3>` or `<h4>` just because `<h2>` looks "too big" | Heading outline jumps from `<h1>` to `<h4>` in DevTools or Lighthouse | Follow sequential hierarchy (`h1` → `h2` → `h3`) and control visual size strictly in CSS (`font-size`) |
| Placing multiple visible `<main>` elements or multiple `<h1>` tags | Screen readers cannot pinpoint the primary region or page topic | Keep one `<main>` and one `<h1>` per page; use `<h2>` for post or section titles |
| Omitting the `alt` attribute on an `<img>` | Screen readers announce the raw filename (`garden_final_2.jpg`) | Provide a concise `alt` conveying the image's meaning, or `alt=""` when purely decorative |
| Wrapping every small group of links in `<nav>` | Assistive landmark lists get cluttered with five or six minor `<nav>` blocks | Reserve `<nav>` for primary navigation blocks and distinguish multiples with `aria-label` |
| Omitting `lang` on `<html>` | Voice synthesizers mispronounce words using the user's default OS language | Always set `<html lang="en">` (or the matching BCP 47 language tag) |

## Professional judgment

When **is** a `<div>` the right choice? Whenever you need a purely visual wrapper for styling—such as grouping elements for a background panel or layout track—and **no semantic element matches the content's role**. Follow a simple decision filter: ask first whether a native semantic tag fits (`header`, `nav`, `main`, `article`, `section`, `aside`, `footer`, `button`, `a`); fall back to `<div>` or `<span>` only when the answer is no.

Also separate `<article>` from `<section>`: a blog post, comment, or standalone product card is an `<article>`, whereas "Specifications" or "Reviews" inside that page is a `<section>`. And between `<a>` and `<button>`, keep the iron rule: links (`<a>`) **navigate** to a URL; buttons (`<button>`) **trigger an action** on the current page.

## Checklist

- [ ] Declared the document language in `<html lang="...">` and wrote a clear `<title>`.
- [ ] Replaced structural `<div>` elements with `<header>`, `<nav>`, `<main>`, `<article>`, and `<footer>`.
- [ ] Verified there is a single `<main>`, a single `<h1>`, and no skipped heading levels.
- [ ] Added descriptive `alt` text to every informative image (and `alt=""` on purely decorative images).
- [ ] Confirmed the document's structure makes complete sense reading the raw HTML without CSS.

:::callout[Key takeaway]{type="key"}
HTML describes meaning, not visual style: semantic landmarks, a clean heading hierarchy, `lang`, and `alt` make every page accessible and indexable from the ground up.
:::
