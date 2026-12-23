---
title: 'Server data: loading, caching, and mutations'
slug: server-data
objective: Choose how to load, cache, and update server data in React with Server Components, Suspense, and a data library.
minutes: 55
---

## The real-world situation

A store's admin panel loads products, orders, and recommendations with `useEffect` and `fetch` in every component. The problems pile up: typing quickly in the search box shows results from an earlier search, the same request fires four times because four components need it, the page shows four loading indicators one after another, and after editing a price, the list keeps showing the old one until a reload. You are asked to bring order to how the application handles server data.

## The concept

**Server state versus client state.** Client state is yours: whether a menu is open or which tab is active. **Server state** lives elsewhere, can change without you knowing, and arrives with a delay: it has to be loaded, cached, known to be stale, retried on failure, and invalidated when you modify it. Managing it by hand with `useEffect` means reinventing all of that, with bugs.

**Today's options:**

| Option | When |
|---|---|
| **Server Components** (for example, in Next.js) | Data for the initial load: fetched on the server, with no extra JavaScript on the client |
| **Data library** (TanStack Query, SWR) | Data that changes on the client: filters, pagination, refreshes, mutations |
| **Suspense** and `use(promise)` | Declaring which part waits for which data and showing a loading state per section |
| `useEffect` with `fetch` | Almost never: only in isolated cases, and guarding against races |

**A data library handles** caching by **key** (`['products', { category, page }]`), deduplication of identical requests, retries with growing waits, background refreshing, and **invalidation** after a mutation. The key must include **every** query parameter: when a filter changes, the key changes, and results do not get mixed up.

**Mutations.** After saving, you must state which data is no longer valid: `queryClient.invalidateQueries({ queryKey: ['products'] })` on the client, or `revalidatePath`/`revalidateTag` on the server. An **optimistic update** shows the change instantly and reverts it if the server fails.

**Parallel loading, not waterfalls.** If each component fetches its data after its parent finishes, the page waits for the sum of all the times. Fetching in parallel and showing each section with its own `Suspense` boundary lets the page appear piece by piece, starting with what matters.

**Errors.** Each section has an **error boundary** with a message and a retry button, and data already in the cache stays visible.

## Worked example

**Step 1. Initial load on the server.** The panel page is a Server Component that fetches products and orders in parallel with `Promise.all`. The HTML arrives with the data and without a cascade of loading indicators.

**Step 2. Slow sections, streamed.** Recommendations take 2 seconds. They sit inside their own `<Suspense>`, so the rest of the page appears earlier and they arrive later.

**Step 3. Filters on the client.** The search box uses `useQuery` with the key `['products', { search, page }]`. Typing fast no longer mixes results, and going back to an earlier search is instant because it is cached.

**Step 4. Editing a price.** `useMutation` saves the change and invalidates `['products']`. Every view that shows products refreshes by itself.

**Step 5. Favorites.** Marking a favorite uses an optimistic update: the heart fills instantly and, if the server fails, it reverts and a notice appears.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| `fetch` in `useEffect` in every component | Duplicate requests and out-of-order results | Server Components or a data library |
| A cache key without every parameter | Results from another filter | Include each query parameter in the key |
| Waterfall loading | Loading indicators one after another | Fetch in parallel and use several Suspense boundaries |
| Mutating without invalidating | Old data until a reload | Invalidate or revalidate the affected keys |
| Optimism without rollback | The interface shows something the server rejected | Revert and notify on failure |
| A single error for the whole page | A blank screen on a partial failure | Per-section error boundaries with retry |

## Professional judgment

- **Do not store server data in local state.** It is a cache of something you do not own: treat it with caching tools.
- **Server first for the initial load.** Less JavaScript, fewer waterfalls, and better SEO.
- **Design keys like a contract.** An incomplete key is a data bug that is hard to see.
- **Plan loading and error states per section.** One slow or failing part must not block the rest.

## Checklist

- [ ] I distinguish client state from server state.
- [ ] The initial load happens on the server or in parallel.
- [ ] Cache keys include every query parameter.
- [ ] Each mutation invalidates the data it affects.
- [ ] Optimistic updates revert on failure.
- [ ] Each section has its own loading state and error boundary.

:::callout[Key idea]{type="key"}
Server data is a cache of something you do not control. Load it on the server or with a data library, with complete keys, in parallel, invalidating it after every mutation, and with loading and error states per section.
:::
