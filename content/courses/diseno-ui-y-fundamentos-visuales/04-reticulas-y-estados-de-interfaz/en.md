---
title: Responsive grids, touch targets and the 5 UI states
slug: responsive-grids-and-ui-states
objective: Design responsive grids with WCAG 2.2 touch targets and build all five real interface states.
minutes: 50
---

## The real-world situation

Bruno is a product designer at Tareo, a project management tool. The Figma designs look perfect: twelve projects with short names, images and complete data. Production is another story. A new user sees a blank screen because there are no projects yet; while data loads, a spinner with no reserved height makes the whole page jump; when the network fails, "Error 500" appears; and on mobile, the 16 px archive and edit icons are tapped by mistake all the time. On tablets, cards stretch across the full width and long titles break the grid.

## The concept

**Anatomy of a grid.** It organizes horizontal space with **columns** (flexible tracks), **gutters** (fixed spacing taken from the 8 px scale) and **outer margins**:

| Screen | Columns | Gutter | Margin | Pattern |
|---|---|---|---|---|
| Mobile (under 640 px) | 4 | 16 px | 16 px | A single stacked column |
| Tablet (640–1023 px) | 8 | 20–24 px | 24–32 px | Two columns or a collapsible side panel |
| Desktop (1024 px and up) | 12 | 24 px | Centered, max 1,280 px | Three or four cards per row |

For card collections, CSS Grid allows intrinsic grids that never overflow on 320 px screens:

```css
.grid { display: grid; gap: 24px;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr)); }
```

**Touch targets and focus (WCAG 2.2).**

- **AA minimum, criterion 2.5.8:** 24 × 24 CSS pixels for controls, or enough free space around them that a 24 px circle does not overlap another target.
- **Ergonomic recommendation:** 44 × 44 to 48 × 48 px for primary actions on mobile (criterion 2.5.5 AAA and iOS and Android guidelines), with at least 8 px between neighboring controls.
- **Focus visible and not obscured** (2.4.7 and 2.4.11): a ring with `:focus-visible`, and sticky headers that do not hide the focused control.

**The five states of a view.** Designing only the ideal screen leads to failures in production. Every data-driven view is designed in five states:

| State | When it happens | What it must solve |
|---|---|---|
| Ideal | Complete data | Clear hierarchy and comfortable density |
| Empty | First use or a search with no results | Explain why it is empty and offer the action to start or clear filters |
| Loading | Request in flight | Skeletons with reserved height and `aria-busy="true"` |
| Partial | A single item, long text, no image | The grid does not deform; truncation or a fallback image |
| Error | Network, permission or validation failure | A clear, jargon-free message, `role="alert"` and a retry button |

## Worked example

Bruno rebuilds the projects view:

1. **Grid.** An intrinsic grid with a 16 rem minimum per card: one column on mobile, two on tablet and three or four on desktop, with no media query for each case. The container is capped at 1,280 px.
2. **Touch targets.** The archive and edit icons become 44 × 44 px buttons with 8 px between them; the icons are still 20 px, but the touch area grows. A 2 px offset focus ring is added.
3. **Empty.** "You don't have any projects yet. Create the first one to organize your team's tasks," with a "Create project" button.
4. **Loading.** Three skeleton cards with the same height as real ones and `aria-busy="true"`: the page no longer jumps.
5. **Partial.** Testing with a single project, 80-character names and no image: titles are truncated to two lines with the full name on hover, and initials appear when the image is missing.
6. **Error.** "We couldn't load your projects. Check your connection and try again," with `role="alert"` and a "Retry" button.

Bruno hands over all five states in Figma alongside the ideal screen. Bugs reported in testing for the view drop from 14 to 3, and new-user activation rises 9%.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Designing only the ideal state | Production shows undesigned empty, loading and error states | Design all five states |
| A blank screen with no data | New users do not know what to do | An empty state with an explanation and an action |
| A spinner with no reserved height | The page jumps (poor CLS) | Skeletons with reserved height |
| "Error 500" as the message | Jargon with no way out | A clear message and a retry button |
| 16 px touch icons | Mistaken taps | Touch areas of at least 24 px and 44 px for primary actions |
| Cards that stretch without limit | Very long lines and a broken grid | A max width and an intrinsic grid |

## Professional judgment

A designer with good judgment knows users will see loading, empty or error states far more often than the team imagines. So they design all five states from the first sketch and test them with real data: long names, a single item, no images. They use grids that adapt on their own and treat the WCAG 2.2 touch and focus minimums as a floor, not a goal. And they review the empty and error states first, because those decide new-user activation and trust when something fails.

## Checklist

- [ ] The grid works from 320 px to desktop without overflowing.
- [ ] The container has a maximum width.
- [ ] Every control is at least 24 × 24 px, and primary actions 44 × 44 px.
- [ ] Focus is visible and not obscured.
- [ ] Ideal, empty, loading, partial and error states are designed.
- [ ] Loading reserves height and uses `aria-busy`.
- [ ] The error has a clear message, `role="alert"` and a retry action.

:::callout[Key idea]{type="key"}
A real interface has five states, not one. Design ideal, empty, loading, partial and error from the start, use grids that adapt on their own and respect touch targets of at least 24 px, with 44 px for primary actions.
:::
