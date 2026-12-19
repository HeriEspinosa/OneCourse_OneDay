---
title: Visual hierarchy, Gestalt laws and spatial rhythm
slug: visual-hierarchy-spatial-rhythm
objective: Structure visual hierarchy in cards and interfaces using Gestalt principles and a 4/8 px spatial scale.
minutes: 45
---

## How the eye scans an interface before reading

Users do not read screens from top to bottom like a novel; they scan in milliseconds looking for anchor points, related groups and the main action. **Visual hierarchy** guides that scan effortlessly by controlling four independent levers: size, tonal contrast, typographic weight and space.

A frequent mistake is emphasizing every element at once—bold title, bright badge, oversized price and two filled buttons. When everything competes for attention, the layout collapses into flat noise. Cap every card or component at **three hierarchy tiers**: one primary focal point (the datum or title driving the decision), supporting metadata (context and short copy) and clearly differentiated actions (one primary, the rest secondary).

## Gestalt principles that govern real screens

The human visual system groups elements automatically before parsing words. Four Gestalt principles resolve most clarity problems in UI design:

| Principle | Perceptual mechanism | Concrete UI application |
|---|---|---|
| **Proximity** | Closer elements are perceived as a single unit | Pair label and input at `4–8 px`; separate distinct fields by `16–24 px` |
| **Similarity** | Shared shape, weight or color signals shared function | Secondary buttons share border and fill; never mix styles for equal actions |
| **Common region** | A border or subtle background binds mixed elements together | Product cards, filter panels and grouped alerts inside a clean container |
| **Figure-ground** | Contrast separates active planes from the base canvas | Modals over a dimmed backdrop and light cards over a softly tinted canvas |

Common region overrides proximity whenever a card combines heterogeneous pieces—category label, title, price and action row—without wasting large blank gaps.

## The 4/8 px spatial scale and the inner-vs-outer rule

Eyeballing margins (`13 px`, `19 px`, `27 px`) erodes visual rhythm and slows handoff between Figma Auto Layout and CSS. An **8 px base scale** (with a **4 px** half-step for tight details) stays crisp across 1×, 2× and 3× pixel densities and maps cleanly to `rem` (`0.25rem`, `0.5rem`, `1rem`, `1.5rem`, `2rem`).

| Step | Value | Typical UI usage |
|---|---|---|
| Micro | `4 px` (`0.25rem`) | Icon-to-label gap, tight badge spacing |
| Tight | `8 px` (`0.5rem`) | Label above input, internal gap between title and metadata |
| Compact | `12 px` (`0.75rem`) | Horizontal gap between sibling buttons or chips |
| Base | `16 px` (`1rem`) | Compact padding, margin separating copy from action rows |
| Container | `24 px` (`1.5rem`) | Card padding and outer gap between neighboring cards |
| Section | `32–48 px` (`2–3rem`) | Breathing room between major page sections |

To ensure proximity never misleads the reader, follow the **inner ≤ outer rule**: spacing between items inside a group must be strictly smaller than the gap separating that group from adjacent blocks.

```css
.catalog {
  display: grid;
  gap: 24px; /* outer space separating distinct cards */
}

.card {
  display: flex;
  flex-direction: column;
  gap: 8px; /* tight inner space binding parts of the same card */
  padding: 24px;
  border: 1px solid #cbd5e1;
  border-radius: 12px;
}
```

- `✗` Placing `16 px` below a subheading and `16 px` above it leaves the heading visually orphaned between two paragraphs.
- `✓` Using `8 px` between heading and content and `24 px` above the next block makes ownership unmistakable at a glance.

:::callout[Optical alignment and nested radii]{type="tip"}
Mathematical precision can still look awkward to the eye. For nested rounded corners, compute the inner radius by subtracting padding (`inner_radius = outer_radius - padding`) or keep the inner radius visibly smaller (`12 px` card, `8 px` internal button) so concentric curves stay balanced.
:::
