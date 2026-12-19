---
title: JSON-LD structured data and entity graphs
slug: json-ld-structured-data-entity-graphs
objective: Implement Schema.org JSON-LD blocks linked via stable @id URIs with strict parity to visible HTML to qualify for rich results.
minutes: 50
---

## Why JSON-LD and stable `@id` entity graphs

Structured data translates page semantics —who publishes, who authored it, which product is sold, and at what price— into a machine-readable graph. Google recommends **JSON-LD** over Microdata and RDFa because it lives in a `<script type="application/ld+json">` block decoupled from CSS classes and DOM layout, survives visual refactors, and expresses connected entity relationships inside `@graph`.

The architectural anchor is a persistent **`@id` URI** (such as `https://nortetech.example/#organization` or `https://nortetech.example/authors/marta-gil#person`). Instead of repeating disconnected brand or author objects across thousands of templates, each node references shared entities by `@id`. Search engines resolve `publisher`, `author`, `brand`, and `mainEntityOfPage` cleanly without spawning fragmented duplicates.

## High-priority Schema.org types in 2026

Not every Schema.org type yields search value. In 2026 focus on actively supported, high-signal types while dropping retired formats:

| Schema.org type | Critical properties | Role in search |
|---|---|---|
| `Organization` | `@id`, `name`, `url`, `logo`, `sameAs` | Anchors brand identity and verified official profiles |
| `Person` | `@id`, `name`, `url`, `jobTitle`, `sameAs` | Links editorial work to real authors and verifiable credentials |
| `Article` / `BlogPosting` | `headline`, `datePublished`, `dateModified`, `author`, `publisher`, `image` | Clarifies publication dates, authorship, and publisher identity |
| `Product` + `Offer` | `name`, `sku`, `brand`, `offers` (`price`, `priceCurrency`, `availability`) | Powers price, currency, and stock rich results on product pages |
| `BreadcrumbList` | `itemListElement` (`position`, `name`, `item`) | Communicates site hierarchy directly in search snippets |

Keep two current realities in mind: Google restricted **`FAQPage`** rich results mainly to authoritative government and health sites and fully deprecated **`HowTo`** rich results. Likewise, **there is no special "AI schema"** required for AI Overviews — clean, standard Schema.org JSON-LD is sufficient.

## Strict parity and single-source serialization

Every claim in JSON-LD must match what users actually see in the rendered DOM: exact price, ISO 4217 currency (`EUR`, `USD`), availability enum (`https://schema.org/InStock` or `OutOfStock`), accurate dates, and real first-party ratings. Showing a different price in HTML, marking out-of-stock SKUs as available, or fabricating reviews violates Google's structured data spam policies and risks a manual action.

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://nortetech.example/#organization",
      "name": "NorteTech",
      "url": "https://nortetech.example/"
    },
    {
      "@type": "Product",
      "@id": "https://nortetech.example/products/mechanical-keyboard-pro#product",
      "name": "Mechanical Keyboard Pro 75",
      "sku": "NT-KB-2026",
      "brand": { "@id": "https://nortetech.example/#organization" },
      "offers": {
        "@type": "Offer",
        "price": "79.00",
        "priceCurrency": "EUR",
        "availability": "https://schema.org/InStock"
      }
    }
  ]
}
</script>
```

## Common antipatterns

- **✗** Embedding currency symbols inside `price` (`"€79.00"`) or displaying one price in HTML and another in JSON-LD.
- **✓** Serialize HTML and JSON-LD from the same server data model, keeping numeric `price` and ISO 4217 `priceCurrency` separate.
- **✗** Adding `FAQPage` or `HowTo` markup to commercial pages expecting SERP accordions.
- **✓** Focus on `Organization`, `Person`, `Article`, and `Product`/`Offer`, validating builds with Rich Results Test and Schema Markup Validator.

:::callout[No visible parity means invalid structured data]{type="warning"}
JSON-LD is a machine-readable mirror of visible content, never a hidden metadata layer for search engines. Generate it from the exact data source that renders your DOM and validate JSON syntax in CI.
:::
