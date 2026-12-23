---
title: Caching with use cache and revalidation
slug: caching-use-cache-and-revalidation
objective: Configure data caching with use cache, cacheLife and cacheTag, and choose between updateTag and revalidateTag after a mutation.
minutes: 50
---

## The real-world situation

A store's catalog has 40,000 products, and the database saturates during every campaign: each visit queries the same data again. When the team turned on aggressive caching, two problems appeared: prices took hours to update after a change and, on one occasion, a customer saw another person's orders under "My orders". You are asked to design a cache that relieves the database without serving stale or someone else's data.

## The concept

**Cache Components: nothing is cached unless you ask.** With `cacheComponents: true` in `next.config.ts`, the Next.js 16 model, data access is **not cached by default**. You decide what is cached by marking a function or component with the `'use cache'` directive:

```tsx
import { cacheLife, cacheTag } from 'next/cache';

export async function getProducts(category: string) {
  'use cache';
  cacheLife('hours');
  cacheTag('products', `category:${category}`);
  return db.product.findMany({ where: { category } });
}
```

- **Cache key:** formed from the build and the **serialized arguments**. `getProducts('mate')` and `getProducts('yerba')` are different entries.
- **`cacheLife`:** sets how long the entry lives. Built-in profiles: `seconds`, `minutes`, `hours`, `days`, `weeks`, and `max`. Without it, the `default` profile applies; it is best to always declare it.
- **`cacheTag`:** tags the entry so it can be invalidated on demand. Per-collection tags (`products`) and per-entity tags (`product:42`) allow precise invalidation.

**Invalidating after a mutation:**

| | `updateTag('products')` | `revalidateTag('products', 'max')` |
|---|---|---|
| Effect | Expires now: the next read waits for fresh data | Serves the old value and regenerates in the background |
| Where | Only in Server Actions | Server Actions and Route Handlers |
| Ideal for | Letting the user see their own change instantly | Catalogs and content that tolerates a few seconds of delay |

`revalidatePath('/products')` invalidates by route instead of by tag.

**Request data: outside the cache.** `cookies()`, `headers()`, and `searchParams` depend on each visitor. They are not read inside a `'use cache'` scope: they are read outside and passed **as arguments**, so they become part of the key. The component that uses them goes inside a `<Suspense>`: the rest of the page ships in the prerendered HTML, and that part streams in.

**A user's data.** If a cached function reads the session by itself instead of receiving the identifier as an argument, two different users can share the same entry. That was the "My orders" bug.

## Worked example

**Step 1. Classify the data.** The catalog and product pages are the same for everyone: cacheable. The cart and orders depend on the user: either they are not cached, or the `userId` comes in as an argument.

**Step 2. Choose durations.** Categories and product pages, `cacheLife('hours')`. Available stock, `cacheLife('minutes')`, because it changes often.

**Step 3. Tag.** The listing gets `products`; product 42's page gets `products` and `product:42`.

**Step 4. Invalidate.** When a manager changes a price from the panel, the Server Action calls `updateTag('product:42')`, and they see the new price instantly. When the ERP updates 3,000 prices overnight, its webhook calls `revalidateTag('products', 'max')`: visitors never wait, and the data renews in the background.

**Step 5. Fix "My orders".** The function receives `userId` as an argument, which becomes part of the key. Database queries during campaigns drop by 85%, and no customer sees someone else's data again.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Expecting automatic caching with Cache Components | The database receives every visit | Mark shareable data with `'use cache'` |
| Reading the session inside a cached function | Users seeing other people's data | Pass the identifier as an argument |
| `use cache` without `cacheLife` | Implicit durations nobody knows | Always declare the profile |
| A single tag for everything | Every change invalidates the whole site | Per-collection and per-entity tags |
| `revalidateTag` when the user must see their change | The user sees the old value after saving | `updateTag` in the Server Action |
| `cookies()` inside the cached scope | An error, or another visitor's data | Read it outside and pass it as an argument |

## Professional judgment

- **Cache with intent.** Every `'use cache'` must answer what is shared, how long it lasts, and how it is invalidated.
- **Security before performance.** No personal data can end up in a shared entry.
- **Choose invalidation by the experience.** Read-your-own-writes with `updateTag`; general content with `revalidateTag`.
- **Measure the hit rate.** A cache that almost never hits only adds complexity.

## Checklist

- [ ] I know which data is the same for everyone and which depends on the user.
- [ ] Every `'use cache'` has its `cacheLife` and tags.
- [ ] Request data is passed as arguments.
- [ ] Mutations invalidate the affected tags.
- [ ] I use `updateTag` when the user must see their change instantly.
- [ ] Dynamic parts are inside `<Suspense>`.

:::callout[Key idea]{type="key"}
With Cache Components, nothing is cached without `'use cache'`. Cache only what is the same for everyone, with explicit durations and tags, pass anything that depends on the request as an argument, and choose `updateTag` or `revalidateTag` depending on whether the user must see their change instantly.
:::
