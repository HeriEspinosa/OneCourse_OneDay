---
title: JSON-LD structured data and entity graphs
slug: json-ld-structured-data-entity-graphs
objective: Implement Schema.org JSON-LD blocks linked via stable @id URIs with strict parity to visible HTML to qualify for rich results.
minutes: 50
---

## The real-world situation

Iker is a web developer at NorteTech, an online peripherals store. Product pages show no price or availability in search results, and the rich results test reports warnings on hundreds of pages. Reviewing the code, Iker finds three different JSON-LD blocks per page, added by three plugins: one with the old price, another with "79,00 €" inside the price field and a third with a made-up FAQ section "to show up in AI." On top of that, the brand appears repeated as a standalone object on 6,000 pages.

## The concept

**What structured data is.** It translates a page's meaning (who publishes, who writes, which product is sold and at what price) into a machine-readable format. Google recommends **JSON-LD** over Microdata or RDFa: it lives in a `<script type="application/ld+json">` block, separate from the DOM and CSS classes, survives redesigns and can express an **entity graph** with `@graph`.

**Stable `@id` identifiers.** Each entity gets a persistent URI, such as `https://nortetech.example/#organization`. Instead of repeating the brand or author as standalone objects across thousands of pages, each node references the other by its `@id`. That way the search engine consolidates relationships such as `publisher`, `author` or `brand` without duplicate entities.

**Priority types.** Not all of the Schema.org vocabulary affects search. Focus on types with active support:

| Type | Critical properties | Role |
|---|---|---|
| `Organization` | `@id`, `name`, `url`, `logo`, `sameAs` | The brand's official identity |
| `Person` | `@id`, `name`, `url`, `jobTitle`, `sameAs` | Real authors with credentials |
| `Article` / `BlogPosting` | `headline`, `datePublished`, `dateModified`, `author`, `publisher` | Editorial dates and authorship |
| `Product` + `Offer` | `name`, `sku`, `brand`, `offers` (`price`, `priceCurrency`, `availability`) | Price and availability |
| `BreadcrumbList` | `itemListElement` | Navigation hierarchy |

Two facts about today's ecosystem: Google limited **`FAQPage`** rich results to official government and health sites and retired **`HowTo`**. And **there is no "AI schema"** for appearing in generative answers: clean, consistent, standard Schema.org is enough.

**Strict parity.** Everything the JSON-LD declares must match what the user sees: price, ISO 4217 currency (`EUR`, `USD`), availability (`https://schema.org/InStock`), dates and real ratings. Declaring a different price, marking something out of stock as available or inventing reviews violates spam policies and can trigger a manual action.

**Generate from the data model.** The safest way to keep parity is to serialize the visible HTML and the JSON-LD from the same server data source, and validate the syntax in continuous integration.

```json
{
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", "@id": "https://nortetech.example/#organization", "name": "NorteTech" },
    {
      "@type": "Product",
      "@id": "https://nortetech.example/productos/teclado-mecanico-pro#product",
      "name": "Teclado Mecánico Pro 75",
      "sku": "NT-KB-2026",
      "brand": { "@id": "https://nortetech.example/#organization" },
      "offers": { "@type": "Offer", "price": "79.00", "priceCurrency": "EUR", "availability": "https://schema.org/InStock" }
    }
  ]
}
```

## Worked example

Iker rebuilds the product pages' structured data.

1. **Inventory.** The three plugins are disabled, and Iker checks that no JSON-LD block remains on the product pages.
2. **A single graph.** One block per page with `@graph`: the `Organization` with a fixed `@id`, the `Product` with its own `@id` and the `BreadcrumbList`. The product's brand references the organization by `@id` instead of repeating it.
3. **Parity.** The JSON-LD is generated from the same object that renders the page. The price is sent as `"79.00"` with `priceCurrency: "EUR"`, and availability comes from real stock.
4. **Cleanup.** The made-up FAQ section is removed: it brings no rich results on a store and its content was not visible to users.
5. **Validation.** A continuous integration test checks that the JSON is valid and that the JSON-LD price matches the HTML price. Then Iker reviews a sample of pages with the rich results test and the Schema.org validator.

Within a month, Search Console warnings drop almost to zero and product pages show price and availability again.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Several contradictory blocks per page | Inconsistent signals | A single graph per page |
| Currency symbol inside `price` | Non-numeric value | Numeric `price` and ISO `priceCurrency` |
| Different price in HTML and JSON-LD | Violates policies | Generate both from the same source |
| `FAQPage` or `HowTo` on product pages | No rich result | Types with active support |
| Repeated entities without `@id` | The graph fragments | References by stable `@id` |
| Looking for an "AI schema" | It does not exist | Clean, standard Schema.org |

## Professional judgment

Developers who implement structured data with judgment treat it as a machine-readable mirror of visible content, never a hidden layer for search engines. They build a single graph per page with stable identifiers, focus on types with active support and generate JSON-LD from the same model as the HTML. They validate on every deployment and distrust any shortcut promising visibility in AI.

## Checklist

- [ ] There is a single JSON-LD block per page.
- [ ] Entities have stable `@id`s.
- [ ] Relationships are expressed by `@id`.
- [ ] `price` is numeric and `priceCurrency` uses ISO 4217.
- [ ] Availability comes from real stock.
- [ ] Every JSON-LD value is visible on the page.
- [ ] Retired or restricted types are not used without reason.
- [ ] Continuous integration validates syntax and parity.

:::callout[Key idea]{type="key"}
JSON-LD mirrors visible content: a single graph with stable `@id`s, generated from the same source as the HTML, with exact parity on price, availability and dates.
:::
