---
title: Critical rendering path, images and web fonts
slug: critical-rendering-path-images-and-fonts
objective: Configure the critical rendering path in HTML and CSS with fetch priority, explicit dimensions, and non-blocking font loading.
minutes: 50
---

## The real-world situation

Lidia maintains the Norte Tech store, which sells laptops. The home page failed LCP and CLS on mobile: 3.8 s and 0.31. RUM attribution showed the main image took 1.4 s just to *start* downloading and the headline stayed invisible for almost three seconds.

Reviewing the HTML, Lidia found four small causes that added up to a lot. A plugin had added `loading="lazy"` to every image, including the main one. The analytics *script* in `<head>` blocked parsing. The brand font used `font-display: block`. And the free-shipping banner, injected after load, pushed the page down. None required rewriting the store; all of them were in the HTML and CSS.

## The concept

### The critical path and the preload scanner

Before painting the first useful pixel, the browser downloads the HTML, builds the DOM and CSSOM and computes the render tree. Every stylesheet in `<head>` blocks rendering, and every classic `<script>` without `defer` or `async` also stops HTML parsing.

While the parser waits, the **preload scanner** walks the HTML looking for resources to download in parallel. That is why the LCP resource (almost always the main visible image) must be an `<img>` tag present in the initial HTML, never a `background-image` in external CSS or an element JavaScript injects after hydration. What the scanner cannot see is not fetched early.

### Fetch priorities and images without shifts

Not all images compete equally for bandwidth in the first second:

| Image location | Recommended attributes | What it solves |
|---|---|---|
| **Main / LCP candidate** (visible on load) | `fetchpriority="high"`, no `loading="lazy"`, with `width` and `height` | Raises priority and cuts load delay |
| **Catalog or gallery** (further down) | `loading="lazy"`, `decoding="async"`, `width` and `height` | Frees initial bandwidth |
| **Containers** (cards, banners) | `aspect-ratio` or `min-height` in CSS | Reserves space before the bytes arrive |

Always declare `width` and `height` together with `img { max-width: 100%; height: auto; }`: the browser computes the ratio before receiving the image and reserves the exact slot. Serve **AVIF** or **WebP** with `srcset` and `sizes` so you do not send 2400 px to a 390 px screen.

In Next.js App Router, the `<Image>` component with `priority` generates these primitives. Knowing the resulting HTML lets you audit what actually reaches the browser.

### Web fonts without invisible text or shifts

A badly loaded typeface causes **FOIT** (text invisible for up to about 3 s, delaying headline LCP) or an abrupt **FOUT** (the change in line width creates CLS).

| `font-display` value | Behavior | When to use it |
|---|---|---|
| `block` | Hides text for ~3 s waiting for the font | Avoid it for main content |
| `swap` | Shows the fallback immediately and swaps when the font arrives | Safe choice for headlines and body with a tuned fallback |
| `optional` | Uses the web font only if it arrives in ~100 ms | Maximum stability on slow mobile networks |

Combine `swap` with self-hosted **WOFF2** files (as `next/font` does), subsets via `unicode-range` and metric descriptors (`size-adjust`, `ascent-override`, `descent-override`) that match the fallback font box so the swap does not move the text.

## Worked example

Lidia applied the changes in order of impact, measuring each one in the lab with throttled CPU:

```html
<script src="/assets/analytics.js" defer></script>

<img
  class="hero-img"
  src="hero-laptop.avif"
  width="1200"
  height="675"
  fetchpriority="high"
  alt="Norte Pro 14 laptop"
>
```

1. Removed `loading="lazy"` from the main image and gave it `fetchpriority="high"`. Load delay fell from 1.4 s to 0.1 s.
2. Added `defer` to analytics: parsing stopped pausing for 300 ms.
3. Changed `font-display: block` to `swap` and tuned `size-adjust` on the fallback font: the headline appeared instantly and without a shift.
4. Reserved `min-height: 72px` for the banner and `aspect-ratio: 3 / 2` for product cards.

A week later, mobile RUM showed LCP 2.1 s and CLS 0.03. Mobile conversion rose 6% without touching the design.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Global `loading="lazy"`, main image included | The LCP download waits for layout | Exclude the LCP candidate from lazy loading |
| Five images with `fetchpriority="high"` | Priority gets diluted | Only the LCP candidate |
| Main image as a `background-image` | The preload scanner cannot find it | An `<img>` in the initial HTML |
| Banner injected without reserved height | All content jumps | `min-height` or a slot reserved from the first render |
| `font-display: block` on headlines | Invisible text that delays LCP | `swap` or `optional` with a tuned fallback |

## Professional judgment

Start with the LCP resource: it must be in the HTML, have high priority and never be lazy-loaded. Then remove what blocks parsing and reserve space for everything that arrives late. Only then is more compression worth it.

Audit the HTML production serves, not the source code: plugins, CMSs and components add attributes nobody has reviewed. And remember that `fetchpriority` is a hint: it helps choose between resources, not ask for everything to go first.

## Checklist

- [ ] The LCP candidate image is in the initial HTML as an `<img>`.
- [ ] It has `fetchpriority="high"` and no `loading="lazy"`.
- [ ] Every image declares `width` and `height`.
- [ ] Images not visible on load use `loading="lazy"`.
- [ ] Non-critical *scripts* use `defer`.
- [ ] Fonts use WOFF2, `swap` or `optional` and a tuned fallback.
- [ ] Banners and cards reserve space with `min-height` or `aspect-ratio`.

:::callout[Key idea]{type="key"}
The LCP image must meet four conditions at once: be in the initial HTML, carry `fetchpriority="high"`, not have `loading="lazy"` and declare `width` and `height`. Everything else is reserved or deferred.
:::
