---
title: Lists, gestures, and 120 fps performance
slug: lists-gestures-and-120fps-performance
objective: Build the data for a virtualized list with stable keys, sticky headers, and duplicate-free cursor pagination to sustain 60–120 fps.
minutes: 55
---

## The real-world situation

You work on the mobile team of a grocery chain. The deals screen shows about 5,000 posts grouped by day: banners, product cards, and store notices. On a mid-range Android phone, the performance monitor shows **38 fps** while scrolling, the swipe-to-archive gesture stutters, and support gets complaints about deals that appear **twice** when a new page arrives while the user scrolls down. Product wants to launch flash deals in three weeks and does not want the experience to degrade with twice the content.

## The concept

A 60 Hz screen gives you **16.67 ms** per frame; a 120 Hz screen gives you **8.33 ms**. React Native splits the work across two threads that you must watch separately:

- **JS thread**: React reconciliation, state, and data transformation.
- **UI thread**: native layout, compositing, and touch gestures.

If the JS thread is saturated sorting lists or re-rendering entire rows, any animation coupled to it drops frames (*jank*). Rendering at 120 fps requires three decisions at once:

1. **Virtualize or recycle.** Only views near the visible window should exist.
2. **Move gestures off the JS thread.** Continuous animations run as worklets on the UI thread.
3. **Prepare data outside render.** The component receives rows that are already deduplicated, sorted, and keyed.

| Component | Mechanism | When to use it |
|---|---|---|
| `ScrollView` + `.map()` | Renders every child | Forms and short views (fewer than 20 items) |
| `FlatList` | Virtualization: mounts what is near, unmounts what is far | Medium, homogeneous lists |
| **FlashList v2** | Cell recycling with Fabric synchronous measurement | Large, heterogeneous feeds, grids, and heavy scrolling |

FlashList v2 was rewritten for the New Architecture: it no longer needs `estimatedItemSize`, keeps the visible position when content is inserted, and **recycles** component instances instead of creating them. That is why it needs stable keys and `getItemType`, which splits recycling pools by row type.

## Worked example

**Step 1. Measure before changing anything.** You build a release version (development mode is much slower and misleading) and turn on the performance monitor: the UI thread runs at 58 fps, but the JS thread drops to 31 fps while scrolling. The bottleneck is JavaScript, not native drawing.

**Step 2. Prepare rows outside render.** A pure function turns the received pages into flat rows: it deduplicates by `id` keeping the most recent version, sorts deterministically, inserts a header per day, and computes the next-page cursor. This is exactly what you will implement in the practice.

**Step 3. Hand the list to FlashList with stable keys and types:**

```tsx
<FlashList
  data={rows}
  keyExtractor={(row) => row.key}          // 'post:48213', never the index
  getItemType={(row) => row.kind}           // 'header' | 'post'
  stickyHeaderIndices={stickyHeaderIndices}
  renderItem={({ item }) =>
    item.kind === 'header'
      ? <DayHeader day={item.day} count={item.count} />
      : <OfferRow offer={item.post} />}
  onEndReached={loadNextPage}
  onEndReachedThreshold={0.5}
/>
```

**Step 4. Move the gesture to the UI thread** with Gesture Handler and Reanimated 4, which on the New Architecture runs worklets through `react-native-worklets`:

```tsx
const offsetX = useSharedValue(0);
const pan = Gesture.Pan()
  .activeOffsetX([-10, 10])
  .onUpdate((e) => { offsetX.value = Math.min(0, e.translationX); })
  .onEnd(() => { offsetX.value = withSpring(offsetX.value < -120 ? -320 : 0); });
const style = useAnimatedStyle(() => ({ transform: [{ translateX: offsetX.value }] }));
```

**Step 5. Measure again** on the same device: the JS thread climbs to 58 fps and the gesture no longer depends on it. For simple state transitions (opacity or scale on selection), Reanimated 4 also supports declarative CSS-style transitions (`transitionProperty`, `transitionDuration`), so you do not have to hand-write worklets.

**Step 6. Accessibility.** Touch targets should be at least 44×44 pt on iOS and 48×48 dp on Android; use `hitSlop` when the icon is smaller. WCAG 2.2 AA sets a 24×24 CSS px minimum, but on mobile each platform's guidelines apply.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Using the index as the `key` | Rows show another row's image or state after inserting at the top | Stable domain keys, such as `post:${id}` |
| Keeping local state in a recycled cell without resetting it | A new row appears "expanded" because it inherited another row's state | Derive state from the `id` or reset it when it changes; in `expo-image`, use `recyclingKey` |
| Concatenating pages with `[...prev, ...next]` | Duplicate deals when pages overlap | Merge by `id` and keep the higher `updatedAtMs` |
| Offset pagination on a live feed | Skipped or repeated items when new posts arrive | A stable compound cursor (day, timestamp, and `id`) |
| Animating `height` or `top` with `useState` in `onScroll` | The JS thread drops below 30 fps while scrolling | Animate `transform` and `opacity` with worklets on the UI thread |
| Measuring in development mode | Numbers worse than production and false conclusions | Always measure in release and on a mid-range device |

## Professional judgment

- **Not every list needs FlashList.** A list of 30 settings works fine with `FlatList` or even `ScrollView`. FlashList pays off with hundreds of rows, multiple row types, or heavy scrolling.
- **Measure on your users' most modest device**, not on the latest iPhone. App analytics tell you which models people use; if 40% use mid-range Android phones, that is your test bench.
- **React Compiler** reduces manual memoization (`React.memo`, `useCallback`), but it does not fix an O(n²) algorithm or a render that sorts 5,000 items: data preparation is still your job.
- **120 Hz costs battery.** Prioritize smoothness on scrolling and gesture screens; a static screen gains nothing.
- **The row-preparation function should be pure**: that way it is unit-testable and can move to a background thread if volume grows.

## Checklist

- [ ] I measured on a release build and a mid-range device, separating JS-thread and UI-thread fps.
- [ ] Rows reach the component already deduplicated, sorted, and keyed by domain id.
- [ ] Heterogeneous lists use `getItemType`, and no recycled cell keeps another row's state.
- [ ] Pagination uses a stable cursor, not an offset.
- [ ] Continuous gestures and animations run on the UI thread.
- [ ] Touch targets meet 44×44 pt (iOS) and 48×48 dp (Android).

:::callout[Key idea]{type="key"}
At 120 fps you only have 8.33 ms per frame: give the list data that is already prepared with stable keys, let FlashList recycle cells, and move gestures off the JS thread.
:::
