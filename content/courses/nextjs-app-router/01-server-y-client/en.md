---
title: Server Components and Client Components
slug: server-components-and-client-components
objective: Choose between a Server and a Client Component for each piece of a page and place the 'use client' boundary as low as possible.
minutes: 50
---

## The real-world situation

A store migrated its website to the Next.js App Router, but the product page ships 480 KB of JavaScript to mobile and takes 4 seconds to become interactive. Reviewing the code, you see that someone put `'use client'` in the root layout to use a theme provider, that the Markdown description is converted in the browser with a heavy library, and that a payment gateway key nearly made it into the client bundle. You are asked to reorganize what runs where.

## The concept

**On the server by default.** In the App Router, every `page.tsx` and `layout.tsx` is a **Server Component** unless you say otherwise. It runs on the server, can be `async`, read the database or use secrets, and its code is **not sent to the browser**:

```tsx
// app/products/[id]/page.tsx — Server Component
export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await db.product.findUnique({ where: { id } });
  return <ProductDetail product={product} />;
}
```

The browser receives HTML and the **RSC Payload**, a compact representation of the already rendered tree. Less JavaScript means pages that show and respond sooner.

**When you need a Client Component.** You mark a file with `'use client'` when you need **interactivity or browser APIs**: state, effects, handlers such as `onClick`, `localStorage`, or `window`.

| You need… | Component |
|---|---|
| To read the database or an API with a secret key | Server |
| To keep heavy dependencies away from the client (Markdown, code highlighting) | Server |
| A favorites button with state, or a dropdown menu | Client |
| To read `window.matchMedia` or `localStorage` | Client |

**The boundary, as low as possible.** `'use client'` marks a **boundary**: that file and everything it imports become part of the client bundle. If you put it in the root layout, the whole application becomes client-side. The right move is to isolate the interactive part, such as `FavoriteButton`, and leave the rest on the server. For context providers, create a `Providers.tsx` with `'use client'`, and the server layout uses it to wrap `children`.

**Interleaving and serialization.** A Server Component can pass other Server Components as `children` to a Client Component without them becoming client code. Props that cross the boundary must be **serializable**: plain data, not functions or class instances. Server Actions are the exception.

**Protecting secrets.** `import 'server-only'` at the top of a module makes the build fail if someone imports it from the client. Only environment variables prefixed with `NEXT_PUBLIC_` reach the browser.

**Hydration.** The browser shows the HTML, and then React "hydrates" the Client Components to make them interactive. If the client's first render does not match the server HTML, as when showing the current time, a hydration error appears.

## Worked example

**Step 1. Inventory.** The product page has a gallery, title, price, Markdown description, reviews, a favorites button, and a size selector.

**Step 2. Classify.** Title, price, description, and reviews only display data: server. Favorites and the size selector have state: client. The gallery has an interactive carousel: client, but it receives the images already prepared as props.

**Step 3. Move the boundary.** `'use client'` is removed from the root layout, and `Providers.tsx` is created for the theme. Markdown conversion moves to the server, and its library disappears from the client bundle.

**Step 4. Lock down secrets.** `lib/payments.ts` gets `import 'server-only'`. If someone imports it from a Client Component, the build fails before reaching production.

**Step 5. Measure.** The product page's JavaScript drops from 480 KB to 95 KB, and the page is interactive in 1.6 seconds on the same phone.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| `'use client'` in the root layout | The whole app in the client bundle | An isolated `Providers` component |
| Heavy libraries in Client Components | Bundles of hundreds of KB | Do the transformation on the server |
| Passing regular functions as props to a Client Component | A serialization error | Pass data or a Server Action |
| Secrets in unprotected modules | Keys that could reach the browser | `import 'server-only'` |
| The `NEXT_PUBLIC_` prefix on a secret key | The key appears in public JavaScript | Only for values that may be public |
| Different values on server and client | Hydration warnings | Compute them only on the client or pass them from the server |

## Professional judgment

- **Server by default, client by necessity.** Every `'use client'` needs a concrete reason.
- **Small interactive components.** The lower the boundary, the less JavaScript is shipped.
- **Secrets are protected with tools, not discipline.** `server-only` turns a slip into a build error.
- **Measure the bundle.** The bundle analyzer shows what makes up each page's JavaScript.

## Checklist

- [ ] Pages and layouts are Server Components unless needed otherwise.
- [ ] `'use client'` appears only in small interactive components.
- [ ] Context providers are isolated in a client component.
- [ ] Props crossing the boundary are serializable.
- [ ] Modules with secrets import `server-only`.
- [ ] I checked the JavaScript size of the main pages.

:::callout[Key idea]{type="key"}
In the App Router, everything starts on the server: data, secrets, and heavy work stay there. Only the pieces that need interactivity are marked with `'use client'`, and the boundary is placed as low as possible.
:::
