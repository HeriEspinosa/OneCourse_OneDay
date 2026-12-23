---
title: Routing, layouts and dynamic segments
slug: routing-layouts-and-dynamic-segments
objective: Structure the app folder with layouts, dynamic segments, route groups and special loading and error files.
minutes: 50
---

## The real-world situation

A store with 200 categories and 40,000 products is migrating to Next.js. The old site had one template per page, with the menu copied into each one, and an error on a product page took down the whole page. On top of that, the help docs have URLs of varying depth, such as `/help/payments` or `/help/payments/cards/declines`. You are asked to design the structure of the `app` folder so the URLs are preserved, the menu is written only once, and a failure in one section does not affect the rest.

## The concept

**Folders are the URL.** In the App Router, each folder inside `app` is a URL segment, and a route is only public if it contains a `page.tsx`. `app/shop/sale/page.tsx` responds at `/shop/sale`. The other files in the folder, such as components or utilities, are not published.

**Special files per segment:**

| File | Purpose |
|---|---|
| `page.tsx` | The interface for that URL |
| `layout.tsx` | Shared interface that wraps its children and **is preserved** when navigating between them |
| `loading.tsx` | Instant loading interface; Next.js wraps it in a `<Suspense>` |
| `error.tsx` | Catches errors in that segment without taking down the rest; must be a Client Component |
| `not-found.tsx` | Shown when `notFound()` is called or the route does not exist |
| `route.ts` | An HTTP endpoint (Route Handler) with `GET`, `POST`… functions |

Layouts nest: the root layout contains the `<html>` and `<body>`, the `shop` layout adds the category menu, and each page is drawn inside both. When moving from one product to another, the layout does not remount and keeps its state.

**Dynamic segments.** Brackets capture parts of the URL:

- `[id]`: exactly one segment. `app/shop/[category]/[id]` responds to `/shop/mate/42`.
- `[...slug]` (catch-all): one or more segments. `app/help/[...slug]` responds to `/help/payments/cards`.
- `[[...slug]]` (optional catch-all): zero or more segments, so it also responds to `/help`.

Since Next.js 15, `params` and `searchParams` are **Promises** and are read with `await`:

```tsx
export default async function Product({ params }: { params: Promise<{ category: string; id: string }> }) {
  const { category, id } = await params;
  const product = await getProduct(id);
  if (!product) notFound();
  return <ProductView product={product} category={category} />;
}
```

**Organizing without changing the URL.** A folder in parentheses, such as `(marketing)` or `(store)`, is a **route group**: it groups pages and gives them their own layout without adding a segment to the URL. A folder starting with an underscore, such as `_components`, stays out of routing.

**Navigating.** The `<Link>` component prefetches visible routes and navigates without reloading the page. To navigate from code there is `useRouter` in Client Components and `redirect()` on the server.

**Global redirects with `proxy.ts`.** In Next.js 16, `proxy.ts` replaces `middleware.ts`. It runs before each request and is used to redirect old URLs or rewrite routes, but it must not be the only security barrier.

## Worked example

**Step 1. Groups.** `app/(marketing)` is created for the home page and legal pages, and `app/(store)` for the catalog, each with its own layout. The URLs do not change.

**Step 2. Catalog.** `app/(store)/shop/[category]/[id]/page.tsx` covers all 40,000 product pages with a single file. The `shop` layout draws the category menu only once.

**Step 3. Help.** `app/help/[[...slug]]/page.tsx` receives the array of segments and looks up the article; with an empty array it shows the index.

**Step 4. Resilience.** `loading.tsx` in `shop` shows a skeleton instantly, `error.tsx` isolates failures on a product page, and `not-found.tsx` shows suggested products when the id does not exist.

**Step 5. Old URLs.** A script compares each old URL with the `app` patterns, the same way your practice does, and those with no equivalent get a permanent redirect in the configuration.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Copying the menu into every page | Repeated changes across many files | A shared `layout.tsx` |
| Reading `params.id` without `await` | Warnings or `undefined` values | `const { id } = await params` |
| No `error.tsx` per section | One failure takes down the whole page | An `error.tsx` in each critical segment |
| Organizing folders that change the URL | URLs with meaningless segments | Route groups `(name)` |
| `[...slug]` when the root must also exist | 404 on the URL without segments | `[[...slug]]` |
| Relying on `proxy.ts` as the only authorization | Data reachable through other paths | Also check permissions next to the data |

## Professional judgment

- **Folder structure is architecture.** It reflects the product's sections and their layouts.
- **Design for failure.** Each important section has its own loading and error states.
- **Preserve URLs.** Changing them without redirects loses ranking and links.
- **Keep `proxy.ts` light.** It runs on every request; the less it does, the better.

## Checklist

- [ ] Each section has a layout with its shared interface.
- [ ] Dynamic segments use the right kind of brackets.
- [ ] `params` and `searchParams` are read with `await`.
- [ ] Critical sections have `loading.tsx` and `error.tsx`.
- [ ] Old URLs have a permanent redirect.
- [ ] Route groups organize without altering URLs.

:::callout[Key idea]{type="key"}
In the App Router, the `app` folder is the site map: each folder is a segment, layouts share interface without remounting, and brackets capture dynamic segments. `loading.tsx` and `error.tsx` let each section load and fail separately.
:::
