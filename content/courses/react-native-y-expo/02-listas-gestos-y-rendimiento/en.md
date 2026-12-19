---
title: Lists, gestures, and 120 fps performance
slug: lists-gestures-and-120fps-performance
objective: Implement virtualized lists, UI-thread gestures, and deduplicated pagination to sustain stable 60 and 120 fps.
minutes: 50
---

## Frame budgets and mobile threading

A 60 Hz display gives you **16.67 ms** per frame; a modern 120 Hz screen (ProMotion or LTPO) cuts that budget to **8.33 ms**. React Native splits execution between the **JS thread** (React reconciliation, data transforms, and state) and the **UI thread** (native layout, layer compositing, and touch gestures). When heavy list transforms or redundant row re-renders stall the JS thread, any JS-driven animation or gesture drops frames (*jank*).

## Virtualization versus cell recycling

Rendering a long feed with `ScrollView` and `.map()` mounts every view upfront, bloating memory and startup time. Production feeds rely on two dedicated primitives:

| Component | Mechanism | When to choose it |
|---|---|---|
| **`ScrollView`** | Renders all children eagerly | Short forms or static screens (< 20 items) |
| **`FlatList`** | Virtualization: mounts near-viewport rows and unmounts off-screen ones | Medium homogeneous lists without rapid layout churn |
| **`FlashList v2`** | Pure-JS cell recycling built on Fabric synchronous layout | Large feeds, mixed item types, masonry grids, and rapid scrolling |

**FlashList v2** was rebuilt exclusively for the New Architecture: it measures rows synchronously via Fabric inside `useLayoutEffect`, removes legacy sizing props like `estimatedItemSize`, enables `maintainVisibleContentPosition` by default, and recycles mounted views instead of destroying and recreating them. For heterogeneous feeds with headers and cards, always supply `getItemType` (such as `'header'` vs `'post'`) so each layout pulls from its own recycling pool.

### Stable keys and recycled cell state

- Derive `keyExtractor` from stable domain identifiers (such as `post:${item.id}`), never from array indices.
- Wrap heavy rows in `React.memo` and keep inline style objects and callbacks out of `renderItem`.
- In recycled cells, reset local state whenever `item.id` changes; when using `expo-image`, set `recyclingKey={item.id}` to prevent stale thumbnails flashing across rows.

## Moving work off the JS thread

Continuous gestures (drag, swipe-to-archive, bottom sheets) and interactive transitions must never wait on the JS thread per frame. Pair **React Native Gesture Handler** with **Reanimated 4**—which targets the New Architecture exclusively, extracts its worklet engine into `react-native-worklets`, and introduces a declarative CSS-compatible animation and transition API:

```tsx
// UI-thread state transition with Reanimated 4 (New Architecture)
<Animated.View
  style={{
    opacity: isSelected ? 1 : 0.6,
    transitionProperty: ['opacity', 'transform'],
    transitionDuration: 180,
  }}
/>
```

Maintain ergonomic touch targets as well: WCAG 2.2 AA sets a 24×24 CSS px floor, while mobile ergonomics call for **44×44 pt** (iOS) or **48×48 dp** (Android), expanding compact icons with `hitSlop`.

## Cursor pagination and deduplicated feeds

In live feeds where new posts arrive while the user scrolls, `offset` pagination skips or duplicates items whenever records shift downward. Fetch pages using a stable **cursor** (such as a composite date/timestamp and `id`), merge incoming pages through a `Map` keyed by `id`—keeping the record with the fresher `updatedAtMs` so stale responses never overwrite optimistic edits—and flatten sections into a single array with `stickyHeaderIndices` ready for `FlashList`.

## Common antipatterns

- ✗ **Keeping legacy `estimatedItemSize` on FlashList v2** or using array indices as keys. ✓ Rely on Fabric synchronous measurement and stable domain keys.
- ✗ **Driving `height` or `top` through `useState` inside `onScroll`**. ✓ Run worklets on the UI thread animating `transform` and `opacity`.
- ✗ **Appending pages with `[...prev, ...next]` without deduplication**. ✓ Merge by `id` comparing freshness and recompute header indices purely.

:::callout[The recycled-state trap]{type="warning"}
When FlashList recycles a cell, React reuses the component instance with new props. Any local state—such as an expanded toggle or cached image—that is not synced to `item.id` will visually leak from a scrolled-off row into the newly visible one.
:::
