---
title: Visual hierarchy, Gestalt laws and spatial rhythm
slug: visual-hierarchy-spatial-rhythm
objective: Structure visual hierarchy in cards and interfaces using Gestalt principles and a 4/8 px spatial scale.
minutes: 50
---

## The real-world situation

Clara is a designer at Estudio Norte, an online course platform. The plans catalog converts poorly, and user testing explains why: nobody knows where to look. Every card has a bold title, an orange label, a huge price and two filled buttons in the same color. Margins were set by eye—13, 19, 27 pixels—and on some cards the subtitle sits as far from its paragraph as from the previous block, so it seems to float. Engineering asks for exact measurements, and every new screen comes out different.

## The concept

**How an interface is scanned.** Nobody reads a screen top to bottom: it is scanned in milliseconds for anchors, groups and the main action. **Visual hierarchy** guides that reading with four levers: size, tonal contrast, font weight and space. If everything is emphasized at once, nothing stands out. Every card or component should have **three levels**: a primary focus (the figure or title that drives the action), supporting information and actions with different weights (one primary; the rest secondary).

**Gestalt laws.** The brain groups before it reads:

| Principle | Mechanism | UI application |
|---|---|---|
| Proximity | Things close together are seen as a unit | Label 4–8 px from its field; separate fields 16–24 px apart |
| Similarity | The same shape, weight or color signals the same function | All secondary buttons share a style |
| Common region | A background or border groups different elements | Product cards, filter panels |
| Figure-ground | Contrast separates the active plane from the background | Modals with a scrim and light cards on a neutral background |

Common region beats proximity when different pieces—image, price, rating and button—need to be grouped without relying on large gaps.

**A 4 and 8 px spatial scale.** An 8 px base, with a fine 4 px step for micro-spacing, fits 1×, 2× and 3× density screens and maps directly to `rem`:

| Step | Value | Typical use |
|---|---|---|
| Micro | 4 px (`0.25rem`) | Icon and label |
| Tight | 8 px (`0.5rem`) | Label above field, title and metadata |
| Compact | 12 px (`0.75rem`) | Sibling buttons |
| Base | 16 px (`1rem`) | Text and actions |
| Container | 24 px (`1.5rem`) | Card padding and spacing between cards |
| Section | 32–48 px | Main blocks of a view |

**The inside ≤ outside rule.** The space inside a group must be smaller than the space separating it from the neighboring group. If they are equal, proximity misleads.

```css
.catalog { display: grid; gap: 24px; }          /* outer space */
.card    { display: flex; flex-direction: column;
           gap: 8px; padding: 24px; }            /* inner space */
```

**Nested radii.** For rounded corners inside others, the inner radius is smaller: `inner radius = outer radius − padding`, or at least clearly smaller (12 px on the card, 8 px on the button).

## Worked example

Clara redesigns the plan card in four steps:

1. **Three levels.** Focus: the plan name and price. Support: one line of description and the "Most popular" label in dark gray, not orange. Actions: "Get started" as the filled primary button; "See details" as an outlined secondary.
2. **Common region.** Each plan sits in a white card with a light gray border on a slightly tinted background.
3. **Spatial scale.** Everything moves onto the scale: 8 px between label, title and price; 16 px before the actions; 24 px of padding and 24 px between cards.
4. **Inside ≤ outside.** Each section subtitle sits 8 px from its paragraph and 32 px from the previous block: it now visually belongs to its content.

Clara documents the scale as variables, and engineering applies it across the product. In the next user test, time to tap "Get started" drops from 9 to 4 seconds and catalog conversion rises 12%.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Emphasizing everything at once | Everything competes and nothing stands out | Three levels of hierarchy per component |
| Margins set by eye (13, 19, 27 px) | Inconsistency and confusing handoffs | A 4 and 8 px scale |
| The same space inside and outside a group | Elements seem to float with no owner | The inside ≤ outside rule |
| Two identical primary buttons | Users hesitate about what to do | One primary action and the rest secondary |
| Different styles for equivalent actions | Breaks similarity | The same style for the same function |
| Inner radius equal to the outer one | Curves that do not look concentric | A smaller inner radius |

## Professional judgment

A designer with good judgment first decides what the user must see in the first second and builds the hierarchy around that decision. They use few resources, deliberately: size, contrast, weight and space, without adding colors to highlight what spacing could already highlight. They work with a closed spatial scale engineering can apply without interpretation, and they check the inside ≤ outside rule in every grouping. And they validate with real users: a hierarchy is good if people find the main action without thinking.

## Checklist

- [ ] Every component has a primary focus, supporting information and distinct actions.
- [ ] There is only one primary action per card or view.
- [ ] Groups are formed through proximity or common region.
- [ ] Every spacing value comes from the 4 and 8 px scale.
- [ ] Each group's inner space is smaller than its outer space.
- [ ] Equivalent actions share a style.
- [ ] Nested radii are concentric.

:::callout[Key idea]{type="key"}
Visual hierarchy guides the eye with size, contrast, weight and space. Limit each component to three levels, group with Gestalt laws and use a 4 and 8 px scale where a group's inner space is always smaller than its outer space.
:::
