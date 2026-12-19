---
title: Critical rendering path, images and web fonts
slug: critical-rendering-path-images-and-fonts
objective: Configure the critical rendering path in HTML and CSS with fetch priority, explicit dimensions, and non-blocking font loading.
minutes: 50
---

## The critical rendering path and preload scanner

Before painting the first useful pixel, the browser downloads HTML, builds the DOM and CSSOM, and computes the render tree. Every stylesheet in `<head>` blocks rendering; every classic `<script>` without `defer` or `async` also halts HTML parsing.

While the parser waits, the **preload scanner** scans ahead in the raw HTML to fetch critical assets in parallel. That is why the LCP element —usually the above-the-fold hero image— must appear as a discoverable `<img>` in the initial HTML, never hidden behind a CSS `background-image` or injected after JavaScript hydration.

## Download priority and zero-CLS images

Not all images deserve equal bandwidth during the first second. Treating every image identically hurts LCP and wastes mobile network capacity:

| Image position | Recommended attributes | Problem it solves |
|---|---|---|
| **Hero / LCP candidate** (above the fold) | `fetchpriority="high"`, no `loading="lazy"`, `width` and `height` | Boosts fetch priority and cuts resource load delay |
| **Catalog / gallery** (below the fold) | `loading="lazy"`, `decoding="async"`, `width` and `height` | Frees initial bandwidth and decodes off the critical path |
| **Slots and media boxes** (cards, banners) | CSS `aspect-ratio` or `min-height` | Reserves geometry before bytes arrive, preventing layout shifts |

Always declare intrinsic `width` and `height` attributes alongside `img { max-width: 100%; height: auto; }`: the browser computes the aspect ratio before receiving the first image byte and locks the exact box, driving image CLS to zero. Serve **AVIF** or **WebP** with `srcset` and `sizes` so a 390 px mobile viewport never downloads a 2,400 px file.

```html
<img
  class="hero-img"
  src="hero-1200.avif"
  width="1200"
  height="675"
  fetchpriority="high"
  alt="North series ultralight laptop"
>
```

In Next.js App Router, `<Image priority>` (or `preload` with `fetchPriority="high"`) emits these primitives automatically; knowing the underlying HTML lets you audit what actually reaches the browser.

## Web fonts without invisible text or layout shifts

Poorly loaded fonts cause **FOIT** (invisible text for up to 3 seconds, delaying headline LCP) or jarring **FOUT** (metric mismatches that trigger CLS).

| `font-display` value | Behavior | When to choose it |
|---|---|---|
| `block` | Hides text for up to ~3 s waiting for the font | Avoid on primary copy; stalls text LCP |
| `swap` | Renders fallback immediately and swaps once loaded | Reliable default for headings and copy with tuned fallback metrics |
| `optional` | Uses the web font only if ready within ~100 ms; else keeps fallback | Maximum stability (CLS = 0) on slow mobile links |

Pair `font-display: swap` with self-hosted **WOFF2** files (as `next/font` does), subset with `unicode-range`, and apply metric override descriptors (`size-adjust`, `ascent-override`, `descent-override`) so the fallback matches the web font box closely.

## Common antipatterns

- **✗** Adding `loading="lazy"` globally to every `<img>`, including the hero image.
- **✗** Setting `fetchpriority="high"` on five images at once, diluting priority signals.
- **✗** Injecting promotional banners above content without a reserved `min-height`.
- **✓** Reserving layout geometry from first paint, deferring non-critical scripts with `defer`, and prioritizing only the LCP candidate.

:::callout[Golden rule for the LCP image]{type="key"}
Your LCP image must meet four conditions at once: exist in the initial HTML, declare `fetchpriority="high"`, never use `loading="lazy"`, and include explicit `width` and `height` attributes.
:::
