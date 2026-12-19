---
title: New Architecture and Expo Router
slug: new-architecture-and-expo-router
objective: Structure applications on the New Architecture (Fabric, JSI, TurboModules) and define native routes with Expo Router.
minutes: 45
---

## The end of the legacy bridge

For years, React Native communicated between JavaScript and native code across an asynchronous bridge that serialized payloads to JSON. That design introduced latency during gestures, layout measurements, and frequent device reads. **Expo SDK 54 (React Native 0.81)** was the final release supporting that legacy architecture; starting with **Expo SDK 55 (React Native 0.83 and React 19.2)** the old bridge is gone and every app runs in **bridgeless** mode on **Hermes**.

The `newArchEnabled: false` escape hatch no longer exists. Every native dependency must support the New Architecture before your build will succeed.

## The three pillars of the New Architecture

| Layer | Legacy architecture | New Architecture (mandatory in SDK 55+) |
|---|---|---|
| **Interop** | Batched async bridge with JSON serialization | **JSI** (JavaScript Interface): direct C++ references between JS and native host objects, synchronous and JSON-free |
| **Native modules** | Eager startup initialization, untyped contracts | **TurboModules**: lazy on-demand loading with statically typed contracts generated via **Codegen** |
| **Rendering** | Async Paper renderer, no priorities or sync layout reads | **Fabric**: C++ shadow tree, synchronous layout (`useLayoutEffect`), and React 19 concurrent features (`<Activity>`) |

This foundation lets components measure views synchronously before paint—eliminating layout jumps—and avoids penalizing cold startup with native modules the user has not opened yet.

## Native file-based routing with Expo Router

**Expo Router** brings file-based routing to mobile while delegating navigation to genuine native primitives (stacks, tabs, and modals) rather than emulated web views. Every file under `app/` defines both a screen and its **deep link** URL (iOS Universal Links and Android App Links):

```text
app/
  _layout.tsx          # Root stack, providers, SplashScreen, and auth guard
  +not-found.tsx       # Explicit fallback for unknown deep links
  (auth)/
    login.tsx          # URL: /login (parentheses omit the group segment)
  (tabs)/
    _layout.tsx        # Native bottom tab bar
    index.tsx          # URL: /
    orders.tsx         # URL: /orders
  orders/[id].tsx      # URL: /orders/4821 (typed param via useLocalSearchParams)
```

Parenthesized groups like `(tabs)` or `(auth)` share layouts without polluting external URLs. Enabling `experiments.typedRoutes` in `app.config.ts` type-checks route targets and parameters at compile time.

### Keeping route files thin

Keep `app/` focused on screen composition, navigation params, and layout wiring while domain rules, validation schemas, and API adapters live outside (for instance in `src/features/` and `src/core/`). Whenever an external link opens `orders/[id]`, validate `id` through a schema before fetching data or triggering side effects.

## Common antipatterns

- ✗ **Holding onto legacy-only native packages** expecting a fallback flag. ✓ Audit native modules before upgrading to SDK 55+ and align core Expo packages with `npx expo install --fix` (unified `55.x.x` versioning).
- ✗ **Maintaining manual deep-link maps alongside screens**. ✓ Derive deep links straight from `app/` and declare URL schemes in `app.config.ts`.
- ✗ **Embedding business logic and raw network calls inside `_layout.tsx`**. ✓ Delegate server state and domain policies to dedicated, testable layers.

:::callout[Continuous Native Generation (CNG)]{type="key"}
In managed Expo SDK 55+ projects, treat `ios/` and `android/` as build outputs generated from `app.config.ts` and config plugins via `npx expo prebuild --clean`. Avoid manual edits inside generated native folders unless you intentionally maintain a bare workflow.
:::
