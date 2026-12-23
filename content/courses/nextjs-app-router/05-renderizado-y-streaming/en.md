---
title: Rendering, streaming and SEO
slug: rendering-streaming-and-seo
objective: Design pages that combine prerendering and streaming with Suspense, and generate metadata, sitemaps and optimized images.
minutes: 50
---

## The real-world situation

The store's product page shows a blank screen for 2.8 seconds: the server waits for the personalized pricing query, the slowest one, before sending anything. On top of that, every product page shares the title "Online store", so they show up as identical results in search engines, and when shared on social networks the preview has no image. You are asked to make the page appear instantly, make each product stand out in search engines, and stop the main photo from being the slowest element.

## The concept

**Partial prerendering.** With Cache Components, Next.js generates a **static shell** for each route: everything that does not depend on the visitor, including data marked with `use cache`. The parts that depend on the request, such as the cart or personalized prices, are wrapped in `<Suspense>` with a fallback. The browser receives the shell instantly, and each dynamic part streams in later, within the **same HTTP response**:

```tsx
export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await getProduct(id); // 'use cache' inside
  return (
    <>
      <ProductInfo product={product} />
      <Suspense fallback={<PriceSkeleton />}>
        <PersonalPrice productId={id} />
      </Suspense>
    </>
  );
}
```

If a component reads `cookies()`, `headers()`, or `searchParams`, or calls `connection()` outside a Suspense boundary and without caching, Next.js warns about it at build time. That way the framework forces you to decide what is static and what is dynamic. `loading.tsx` is a shortcut that wraps the whole segment in a Suspense.

**Prerendered dynamic routes.** `generateStaticParams` returns the parameters that are prerendered at build time. With thousands of products, the most visited ones are prerendered, and the rest are generated on the first visit and stay available for the next ones.

**Metadata for search engines and social networks.** An `export const metadata` works for fixed pages. For product pages you use `generateMetadata`, which receives `params`:

```tsx
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await getProduct(id);
  return {
    title: `${product.name} | Store`,
    description: product.summary,
    alternates: { canonical: `/shop/${id}` },
  };
}
```

If the page and `generateMetadata` call the same function, wrap it with React's `cache` or mark it with `use cache` so the query runs only once. Other special files complete the SEO: `sitemap.ts` generates `/sitemap.xml`, `robots.ts` generates `/robots.txt`, and `opengraph-image.tsx` creates the social preview image.

**Images.** The `Image` component resizes, serves modern formats such as AVIF or WebP, lazy-loads by default, and requires dimensions to reserve space and prevent layout shifts (CLS). The image that defines the **LCP**, usually the main photo, should be marked to be preloaded with priority. Alt text is still required.

## Worked example

**Step 1. Separate.** Name, description, photos, and reviews are the same for everyone and are cached with `use cache`. The personalized price depends on the session and goes in its own component.

**Step 2. Wrap.** `PersonalPrice` is placed inside `<Suspense>` with a skeleton the same size as the final price, so nothing shifts.

**Step 3. Prerender.** `generateStaticParams` returns the 500 best-selling products. The build drops from 50 minutes to 4, and the remaining product pages are generated on their first visit.

**Step 4. SEO.** `generateMetadata` gives each product a unique title and description, with its canonical URL. `sitemap.ts` lists all 40,000 product pages, and `opengraph-image.tsx` generates the social image with the photo and the price.

**Step 5. Measure.** The main photo is preloaded with priority. The first content appears at 0.4 seconds, and the LCP drops from 2.8 to 1.1 seconds.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Waiting for the slowest query before sending anything | A long blank screen | Suspense around the slow part |
| Fallbacks of a different size than the content | Layout shifts while loading | Skeletons with the same dimensions |
| The same title on every page | Identical results in search engines | `generateMetadata` per page |
| Prerendering tens of thousands of routes | Builds of nearly an hour | Prerender only the most visited ones |
| The LCP image lazy-loaded | High LCP in the metrics | Preload it with priority |
| Duplicate queries between metadata and the page | Twice the database queries | React's `cache` or `use cache` |

## Professional judgment

- **Static first.** Everything that can be prerendered is prerendered; dynamic parts are isolated.
- **Every Suspense is a product decision.** Choose what the user sees while waiting.
- **SEO is programmed.** Titles, descriptions, canonical URLs, and the sitemap come from the data, not hand-written.
- **Measure with real users.** Field Core Web Vitals outrank the ones from your laptop.

## Checklist

- [ ] The static part of the page is prerendered.
- [ ] Whatever depends on the visitor is inside Suspense with a same-size skeleton.
- [ ] The highest-traffic routes are in `generateStaticParams`.
- [ ] Each page has its own title, description, and canonical URL.
- [ ] `sitemap.ts`, `robots.ts`, and an Open Graph image exist.
- [ ] The LCP image is preloaded, and every image has alt text.

:::callout[Key idea]{type="key"}
With Cache Components, the page ships in two stages: a static shell instantly and the dynamic parts streamed inside Suspense. Metadata, the sitemap, and images are generated from the data so every page is fast and stands out in search engines and social networks.
:::
