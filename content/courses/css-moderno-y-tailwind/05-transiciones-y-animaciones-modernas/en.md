---
title: View Transitions, @starting-style and scroll-driven animations
slug: modern-transitions-and-animations
objective: Apply View Transitions, @starting-style and scroll-driven animations with efficient properties while respecting reduced motion.
minutes: 50
---

## The real-world situation

Nuria works on the website of a home decor store. The design team wants the photo to "travel" from the grid to the product page when a product opens, menus and dialogs to appear with a smooth transition and a bar to show reading progress on blog articles. The first version uses a 45 KB animation library, listens to the `scroll` event to move the bar and animates `width` and `top`.

On mid-range phones, scrolling stutters, the INP metric gets worse and dialogs pop in abruptly because you cannot animate something going from `display: none` to visible. Nuria wants the same effect with less code, smoother, and without bothering people who prefer less motion.

## The concept

**What to animate.** The browser can animate `transform` and `opacity` on the compositor, without recalculating layout or repainting the page. Animating `width`, `height`, `top` or `margin` forces layout to be recalculated on every frame and causes stutter. Rule of thumb: move with `transform` and fade with `opacity`.

**View Transitions.** The View Transitions API animates the change between two states of the page. Within one document, you wrap the update in `document.startViewTransition()`, and the browser captures the old and new states and blends them. Giving an element the same `view-transition-name` in both states, for example the product photo, makes the browser animate its position and size from one to the other. Same-document transitions have been available in all major browsers since late 2025; transitions between different pages use `@view-transition { navigation: auto; }` and their support should be checked before relying on them.

**`@starting-style` and discrete transitions.** An element going from `display: none` to visible has no previous state to animate from. `@starting-style` defines that initial state, and `transition-behavior: allow-discrete` lets properties like `display` or `overlay` take part in the transition. That way, dialogs and *popovers* animate in and out with CSS alone.

**Scroll-driven animations.** With `animation-timeline: scroll()`, an animation advances with a container's scroll position, and with `animation-timeline: view()`, with an element's visibility. They work without JavaScript and off the main thread. With Firefox 159 enabling them by default in December 2026, they became available in all major browsers.

**Reduced motion.** Every sliding, spinning or zooming animation is disabled or replaced by a fade inside `@media (prefers-reduced-motion: reduce)`. For View Transitions, you can skip the animation or shorten it to a simple fade.

## Worked example

Nuria rebuilds the three animations without a library.

**Grid to product page:** internal navigation calls `document.startViewTransition(() => renderProduct(id))`. The card photo and the product page photo share `view-transition-name: product-photo`, so the image moves and grows into its new position. If the browser does not support the API, the page changes without animation: it is a progressive enhancement.

**Dialogs:** the dialog uses `opacity` and `transform: translateY(8px)` as its exit state, `@starting-style` with those same values as its entry state and `transition: opacity 0.2s, transform 0.2s, display 0.2s allow-discrete, overlay 0.2s allow-discrete`. It enters and leaves smoothly without a line of JavaScript.

**Reading bar:** the code that listened to `scroll` is replaced by a `scaleX` animation from 0 to 1 with `animation-timeline: scroll(root)`. The bar moves with `transform`, on the compositor.

All motion sits inside a rule that disables it under `prefers-reduced-motion: reduce`, where the photo simply fades in. Result: 45 KB less JavaScript, scrolling stops stuttering and the listing INP improves from 310 to 170 ms on mid-range phones.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Animating `width`, `top` or `margin` | Layout recalculated on every frame | `transform` and `opacity` |
| Listening to `scroll` in JavaScript to animate | Stutter and worse INP | `animation-timeline: scroll()` or `view()` |
| Heavy libraries for simple transitions | More JavaScript to download and run | View Transitions and native CSS |
| Dialogs that pop in abruptly | A jarring experience | `@starting-style` with `allow-discrete` |
| Ignoring `prefers-reduced-motion` | Dizziness and discomfort for some users | Disable or reduce to a fade |

## Professional judgment

Use animation to explain, not to decorate. A photo traveling from the grid to the product page helps people understand where they are; a card spinning on load only distracts and costs performance.

Prefer the browser's native capabilities and treat them as progressive enhancement: if an API is not available, the page must work the same, just without the animation.

Measure before and after. Animations affect real metrics like INP and phone battery life. An animation that makes the page respond worse is not worth it, however pretty.

## Checklist

- [ ] Animations use `transform` and `opacity`.
- [ ] View changes use View Transitions as progressive enhancement.
- [ ] Dialogs and *popovers* animate their entry with `@starting-style`.
- [ ] Scroll-linked animations do not use `scroll` events.
- [ ] All motion respects `prefers-reduced-motion`.

:::callout[Key idea]{type="key"}
Animate only `transform` and `opacity`, use View Transitions for view changes, `@starting-style` so elements enter and leave smoothly and `animation-timeline` instead of `scroll` events, always as progressive enhancement and respecting reduced motion.
:::
