---
title: Crawling, indexing, canonicals, and hreflang
slug: crawling-indexing-canonicals-hreflang
objective: Configure robots.txt, noindex directives, canonical links, and hreflang annotations in HTML to control which URLs search engines crawl and index.
minutes: 50
---

## The real-world situation

Lucas runs SEO for AcmeCloud, a cloud backup software company. After a deployment, the Spanish pricing page disappears from search results and a staging URL titled "Untitled" shows up instead. Google also shows the English version to users in Mexico, and Search Console reports 4,000 duplicate URLs with campaign parameters. To "fix" it, someone on the team added both `Disallow: /staging/` and a `noindex`, and nothing changed. Lucas needs to understand what each mechanism controls.

## The concept

**Four phases for every URL.** A search engine processes each URL in sequence:

1. **Discovery:** through internal links, external links and XML sitemaps.
2. **Crawling:** the HTTP download, governed by `robots.txt` and server capacity.
3. **Rendering:** executing HTML, CSS and JavaScript.
4. **Indexing:** choosing the canonical URL and storing it in the index.

**Crawling is not indexing.** A `Disallow` in `robots.txt` only prevents the download; **it does not stop the URL from appearing in the index** if it receives links. And if crawling is blocked, the robot never reads a `noindex` on the page, so the URL may stay indexed, without a description.

| Mechanism | Phase | Effect | When to use it |
|---|---|---|---|
| `robots.txt` with `Disallow` | Crawling | Prevents downloads | Internal search or infinite filters |
| `noindex` (meta robots or `X-Robots-Tag`) | Indexing | Excludes the URL after crawling it | Public pages with no organic value |
| `301` or `308` redirect | Crawling and indexing | Consolidates signals at the target | Migrations and permanent changes |
| `<link rel="canonical">` | Canonicalization | Strong hint of the preferred URL | Parameter variants or syndicated content |
| `404` or `410` code | Indexing | Removes the URL | Deleted resources with no replacement |

**Canonicals.** URLs multiply without the content changing: campaign parameters, filters, capitalization, trailing slashes. The canonical tag solves it if it follows four rules:

- **An absolute HTTPS URL.**
- **A self-referencing canonical** on the main version.
- **It points only to indexable URLs** returning `200`.
- **It is consistent** with internal links and the sitemap.

It is a strong hint, not an order: if internal links or redirects contradict it, the search engine may choose another URL.

**hreflang.** On multilingual sites, it indicates which version to show by language and country, using ISO codes (`es`, `es-MX`, `en-US`). Each page includes its self-reference, every alternate with **reciprocity** (if A points to B, B points to A) and an `x-default` entry. Each language keeps its own canonical: the Spanish version never canonicalizes to the English one.

**XML sitemap.** It should list only canonical, indexable URLs returning `200`. `<lastmod>` is updated only on real changes; Google ignores `<priority>` and `<changefreq>`.

```html
<html lang="es">
<head>
  <title>Planes y precios de AcmeCloud</title>
  <link rel="canonical" href="https://acmecloud.example/es/precios">
  <link rel="alternate" hreflang="es" href="https://acmecloud.example/es/precios">
  <link rel="alternate" hreflang="en" href="https://acmecloud.example/en/pricing">
  <link rel="alternate" hreflang="x-default" href="https://acmecloud.example/en/pricing">
</head>
```

## Worked example

Lucas reviews each problem phase by phase.

1. **Staging indexed.** The `Disallow` stopped the robot from reading the `noindex`. Lucas temporarily removes the `Disallow` so the `noindex` can be read and, above all, protects staging with authentication (`401`). That way, private content does not depend on SEO directives.
2. **Pricing page gone.** URL inspection shows the deployment copied a `noindex` from staging and a canonical pointing to staging. Both are fixed and indexing is requested.
3. **English version in Mexico.** The English page's hreflang did not link back to the Spanish one: reciprocity was missing. Annotations are now generated from the same router for every language.
4. **4,000 parameter duplicates.** The `utm_` variants already had canonicals, but the sitemap listed some of them and a banner's internal links used them. The sitemap and links are cleaned up.
5. **Prevention.** An automated deployment test fails if a production page contains `noindex` or a canonical to another domain.

Within three weeks, the pricing page regains its positions and duplicate URLs stop growing.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| `Disallow` + `noindex` to deindex | The robot cannot read the `noindex` | Allow crawling or use authentication |
| Protecting data with `robots.txt` | It is public and protects nothing | Server-side authentication |
| Relative canonicals | They get misread | Absolute HTTPS URLs |
| Canonical from one language to another | The local version is lost | A self-referencing canonical per language |
| hreflang without reciprocity | The annotation is ignored | Generate every link from one source |
| A sitemap with redirects or `noindex` | Contradictory signals | Only canonical URLs returning `200` |

## Professional judgment

SEO practitioners with judgment separate crawling from indexing and choose the mechanism by the phase they want to control. They never use `robots.txt` to deindex or to protect data. They generate canonicals, hreflang and sitemaps from the same source of truth, with absolute URLs consistent with internal links. They also automate checks on every deployment so a staging mistake never reaches production.

## Checklist

- [ ] `robots.txt` only controls crawling.
- [ ] Pages to be deindexed are crawlable.
- [ ] Private environments require authentication.
- [ ] Every indexable page has an absolute, self-referencing canonical.
- [ ] hreflang is reciprocal and includes `x-default`.
- [ ] Each language has its own canonical.
- [ ] The sitemap lists only canonical URLs returning `200`.
- [ ] There are automated tests against `noindex` in production.

:::callout[Key idea]{type="key"}
`robots.txt` controls crawling, `noindex` controls indexing and the canonical sets the preferred URL. Generate canonicals, hreflang and sitemaps from one source and protect private content with authentication.
:::
