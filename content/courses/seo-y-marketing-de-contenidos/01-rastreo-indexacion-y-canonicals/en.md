---
title: Crawling, indexing, canonicals, and hreflang
slug: crawling-indexing-canonicals-hreflang
objective: Configure robots.txt, noindex directives, canonical links, and hreflang annotations in HTML to control which URLs search engines crawl and index.
minutes: 45
---

## Crawling versus indexing: two separate stages

Search engines process every URL through a sequential pipeline: **discovery** (internal links and XML sitemaps), **crawling** (HTTP fetches constrained by `robots.txt` and host capacity), **rendering** (executing HTML, CSS, and JavaScript), and **indexing** (canonicalization and storage in the search index).

Conflating crawling with indexing causes severe production bugs. A `Disallow` rule in `robots.txt` only prevents crawlers from fetching the URL; **it does not stop the URL from entering the index** when external or internal links point to it. Worse, blocking the fetch stops Googlebot from reading `<meta name="robots" content="noindex">`, leaving the URL stranded in search results without a snippet.

| Control | Pipeline stage | Actual effect | When to use it |
|---|---|---|---|
| `robots.txt` (`Disallow`) | Crawling | Prevents HTTP requests | Save crawl capacity on internal search results or infinite faceted URLs |
| `meta robots` / `X-Robots-Tag: noindex` | Indexing | Drops URL from the index after crawling | Public low-value pages (thank-you views, accessible staging, filter states) |
| `301` / `308` redirect | Crawling & indexing | Consolidates signals onto target URL | Migrations, domain moves, HTTP → HTTPS, or permanent merges |
| `<link rel="canonical">` | Canonicalization | Strong hint for preferred URL | Parameterized duplicates (`utm_*`, sort order) or syndicated copies |
| `404` / `410` status | Indexing | Removes URL once absence is confirmed | Permanently deleted pages without a direct replacement |

## Canonicals and parameter duplication

In e-commerce and SaaS applications, URLs multiply while primary content stays identical: campaign tags (`?utm_source=ads`), combinable filters, uppercase paths, or trailing slashes. Serving `200 OK` across every variant without a canonical signal splits link equity and wastes crawl budget.

Apply four strict rules to `<link rel="canonical">`: always use **absolute HTTPS URLs**, include a **self-referencing canonical** on the preferred page, target only indexable `200 OK` URLs, and keep internal links and XML sitemaps aligned with that same URL. Because `canonical` is a **strong hint** rather than a binding directive, contradicting it with internal links or redirects prompts Google to pick a different canonical.

## Internationalization with hreflang and XML sitemaps

On multilingual or multi-regional sites, `hreflang` annotations specify which localized variant matches each user's language and region via ISO 639-1 and optional ISO 3166-1 Alpha-2 codes (`en`, `es`, `es-MX`). Every localized page must include a **self-referencing tag**, **strictly reciprocal pairs** (if page A links to B, B must link back to A), and an `x-default` fallback for unmatched locales. Never point the Spanish canonical to the English page: each language maintains its own self-referencing canonical.

An **XML sitemap** accelerates discovery but should list only clean, indexable, canonical `200 OK` URLs. Update `<lastmod>` strictly when substantive content changes; Google ignores `<priority>` and `<changefreq>`.

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>AcmeCloud plans and pricing</title>
  <meta name="description" content="Compare monthly and annual AcmeCloud plans with guaranteed SLA and technical support.">
  <meta name="robots" content="index, follow">
  <link rel="canonical" href="https://acmecloud.example/en/pricing">
  <link rel="alternate" hreflang="en" href="https://acmecloud.example/en/pricing">
  <link rel="alternate" hreflang="es" href="https://acmecloud.example/es/precios">
  <link rel="alternate" hreflang="x-default" href="https://acmecloud.example/en/pricing">
</head>
```

## Decisions in practice

- **✗** Blocking a campaign or checkout URL in `robots.txt` while adding `noindex` to deindex it.
- **✓** Leave the URL crawlable so Googlebot processes `noindex`, or enforce server authentication (`401`/`403`) on private routes.
- **✗** Writing relative canonical paths or listing `301`-redirected URLs in `sitemap.xml`.
- **✓** Generate `canonical`, `hreflang`, and `sitemap.xml` from one canonical route table using absolute HTTPS URLs.

:::callout[robots.txt neither deindexes URLs nor secures private data]{type="warning"}
`robots.txt` is publicly readable and only governs crawl activity. Keep public pages crawlable so search engines can observe `noindex`, and protect private resources with server-side authentication (`401`/`403`) rather than SEO directives.
:::
