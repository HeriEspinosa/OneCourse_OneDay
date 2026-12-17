---
title: Server Components and Client Components
slug: server-components-and-client-components
objective: Choose between a Server and a Client Component for each piece of a page and place the 'use client' boundary as low as possible.
minutes: 45
---

## On the server by default

In the Next.js App Router, every `page.tsx` and `layout.tsx` is a **Server Component** unless you say otherwise. It runs on the server, can be `async`, read the database or use secrets, and its code is **not sent to the browser**:

```tsx
// app/products/page.tsx — Server Component
export default async function ProductsPage() {
  const products = await db.product.findMany();
  return <ProductList products={products} />;
}
```

The browser receives HTML and the **RSC Payload**, a compact representation of the already rendered tree. Less JavaScript means faster pages.

## When you need a Client Component

You mark a file with `'use client'` when you need **interactivity or browser APIs**: state (`useState`), effects, handlers such as `onClick`, `localStorage` or `window`.

| You need… | Component |
|---|---|
| Read data from the database or an API with a secret key | Server |
| Keep heavy dependencies (Markdown, code highlighting) away from the client | Server |
| A stateful "like" button, a dropdown menu | Client |
| Read `window.matchMedia` or `localStorage` | Client |

## The boundary, as low as possible

`'use client'` marks a **boundary**: that file and everything it imports become part of the client bundle. If you put it in the root layout, the whole app turns into client code. The right move is to isolate the interactive part (`LikeButton`) and leave the rest on the server.

A Server Component can pass Server Components as `children` to a Client Component (**interleaving**). Props that cross the boundary must be **serializable**: plain data, not functions or class instances (Server Actions are the exception).

:::callout[Prevent environment poisoning]{type="warning"}
A module holding secrets (`process.env.API_KEY`) can end up imported by mistake from a Client Component. Add `import 'server-only'` at the top: the build will fail if anyone imports it on the client. Only variables prefixed with `NEXT_PUBLIC_` reach the browser.
:::

In the practice you will decide where each piece of a real store goes.
