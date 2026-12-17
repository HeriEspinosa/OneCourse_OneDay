---
title: Caching with use cache and revalidation
slug: caching-use-cache-and-revalidation
objective: Configure data caching with use cache, cacheLife and cacheTag, and choose between updateTag and revalidateTag after a mutation.
minutes: 50
---

## Cache Components: nothing is cached unless you ask

With `cacheComponents: true` in `next.config.ts` (the Next.js 16 model), data access is **not cached by default**. You decide what gets cached by marking a function or component with the `'use cache'` directive:

```tsx
import { cacheLife, cacheTag } from 'next/cache';

export async function getProducts(category: string) {
  'use cache';
  cacheLife('hours');
  cacheTag('products');
  return db.product.findMany({ where: { category } });
}
```

- **Cache key:** built from the build and the **serialized arguments**. `getProducts('mate')` and `getProducts('tea')` are different entries.
- **`cacheLife`:** sets how long the entry lives. Built-in profiles: `seconds`, `minutes`, `hours`, `days`, `weeks`, `max`. The documentation recommends pairing every `'use cache'` with a `cacheLife`; without one, the `default` profile applies (revalidates every 15 minutes).
- **`cacheTag`:** tags the entry so you can invalidate it on demand.

## Invalidating after a mutation

| | `updateTag('products')` | `revalidateTag('products', 'max')` |
|---|---|---|
| Effect | Expires **now**; the next read waits for fresh data | *Stale-while-revalidate*: serves the old data and regenerates in the background |
| Where | Server Actions only | Server Actions and Route Handlers |
| Best for | Letting the user see **their own change** instantly | Catalogs, blogs, content that tolerates a few seconds of delay |

`revalidatePath('/products')` invalidates by route instead of by tag.

## Request data: outside the cache

`cookies()`, `headers()` and `searchParams` depend on each visitor. They are not read inside a `'use cache'` scope: read them outside and pass them **as arguments**. The component that uses them goes inside a `<Suspense>`: the rest of the page ships in the prerendered HTML and that part streams in.

:::callout[Never cache a user's data under a shared key]{type="warning"}
If a cached function reads the session on its own instead of receiving it as an argument, two different users could share the same entry. Always pass the identifier as an argument so it becomes part of the key.
:::
