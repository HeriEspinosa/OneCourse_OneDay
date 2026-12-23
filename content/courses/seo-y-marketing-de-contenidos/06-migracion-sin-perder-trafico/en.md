---
title: Migrating a site without losing organic traffic
slug: site-migration-without-losing-traffic
objective: Plan a domain or platform migration with a redirect map, pre-launch testing, and post-launch monitoring to preserve organic traffic.
minutes: 50
---

## The real-world situation

NorteTech is about to change both its domain, from nortetech.es to nortetech.com, and its e-commerce platform. The URL structure changes: 6,000 products, 300 categories and 1,200 blog articles. The agency building the new store proposes redirecting every old URL to the home page, "because Google will understand." Launch is scheduled for the Friday before the sales season. Iker, a web developer, and Lucía, the marketing lead, know that 45 % of sales come from organic search.

## The concept

**Why migrations lose traffic.** A migration forces the search engine to discover the new URLs, transfer signals from the old ones and re-evaluate the site. If redirects are wrong, links and rankings are lost. If content or structure change at the same time, the search engine has more to re-evaluate. Some fluctuation is normal, and on medium or large sites stabilization can take weeks.

**Reduce the risk.** The fewer simultaneous changes, the fewer variables. Where possible, separate the domain change from the redesign or restructuring. And never launch right before peak season.

**The redirect map.** It is the central document. Every old URL with value (traffic, external links or sales) gets a **server-side `301` redirect** to its **closest equivalent**:

- **Product to product, category to category and article to article.**
- **Redirecting everything to the home page** is treated as a soft 404: signals are lost.
- **With no equivalent, `404` or `410`** is more honest than an irrelevant redirect.
- **No chains:** A to B and B to C is replaced by A to C directly.

**Migration phases.**

| Phase | Key tasks |
|---|---|
| Before | Inventory of URLs with traffic and links, redirect map, baseline measurements, protected staging environment |
| Testing | Crawl staging, check redirects, canonicals, hreflang, structured data and performance |
| Launch | Activate redirects, remove staging protection and `noindex`, publish new sitemaps |
| After | Search Console's Change of Address tool (if the domain changes), monitoring 404 errors, indexing, rankings and sales |

**Consistent signals.** Internal links, canonicals, hreflang and sitemaps must point to the new URLs, not the old ones. Otherwise the search engine is forced through redirects and receives contradictory signals.

**Keep the redirects.** Google recommends keeping them as long as possible and generally for at least a year. It is common to keep the old domain indefinitely so external links are not lost.

**Classic launch-day mistakes.** Staging's `noindex` or authentication reaching production, `robots.txt` blocking the whole site, or redirects configured in JavaScript instead of on the server.

## Worked example

Iker and Lucía rework the plan.

1. **Date.** They convince leadership to launch in January, after the sales season.
2. **Inventory.** They export URLs with traffic, external links or sales over the last year: 7,100. The remaining 400 have no value and will return `410`.
3. **Map.** Product and category URLs are mapped by SKU and category ID; blog URLs through a manual review of the 200 most visited. The bulk redirect to the home page is rejected.
4. **Testing.** They crawl the authentication-protected staging environment with the list of old URLs: every one returns a direct `301` to a target returning `200`. They find 300 chains and fix them.
5. **Launch.** A checklist confirms there is no `noindex` and no `robots.txt` block, the new sitemaps are published and the Change of Address tool is used.
6. **Monitoring.** For eight weeks they review 404 errors, indexing and organic sales daily. 120 unmapped old URLs, linked from forums, show up and are added to the map.

Organic traffic drops 8 % in the first two weeks and fully recovers by week six.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Redirecting everything to the home page | Signals are lost | Closest equivalent, one to one |
| Changing domain, platform and content at once | Too many variables | Separate changes where possible |
| Launching before peak season | Maximum risk | Choose a quiet period |
| Redirect chains | Loss and slowness | Redirect straight to the final target |
| Staging `noindex` in production | Mass deindexing | A launch checklist |
| Removing redirects early | Links are lost | Keep them for at least a year |

## Professional judgment

Migration leads with judgment reduce simultaneous changes and pick a quiet date. They build the redirect map from URLs with value, redirect to the closest equivalent and test everything in a protected environment. They align links, canonicals and sitemaps with the new URLs, run launch through a checklist and watch errors, indexing and sales for weeks.

## Checklist

- [ ] The date avoids peak season.
- [ ] There is an inventory of URLs with traffic, links or sales.
- [ ] Every URL with value has its equivalent in the map.
- [ ] Redirects are server-side `301`s with no chains.
- [ ] Internal links, canonicals and sitemaps use the new URLs.
- [ ] No `noindex` or blocks were confirmed at launch.
- [ ] 404 errors, indexing and sales are monitored after launch.
- [ ] Redirects are kept for at least a year.

:::callout[Key idea]{type="key"}
A migration is won before launch: an inventory of URLs with value, `301` redirects to the closest equivalent, testing in a protected environment and daily monitoring afterwards. Never everything to the home page.
:::
