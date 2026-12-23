---
title: AI search, AI Overviews, and Search Console
slug: ai-search-ai-overviews-search-console
objective: Structure verifiable content for AI Overviews retrieval and diagnose organic traffic shifts using Google Search Console reports.
minutes: 50
---

## The real-world situation

AcmeCloud's leadership sees on the dashboard that organic clicks have fallen 22 % in three months and asks Lucas, the SEO lead, for an explanation. An agency proposes "optimizing for AI" with a special file and an "AI schema" for €8,000 a month. The content team wants to rewrite the fifty highest-traffic articles. Lucas suspects two different problems are mixed together and that neither is fixed with tricks. Lucas needs to understand how generative answers work and diagnose with data.

## The concept

**How generative answers work.** Google's **AI Overviews** and **AI Mode** do not answer only from a model's memory. They use **retrieval-augmented generation** (RAG) and **query fan-out**: the system splits a complex question into several sub-queries, retrieves relevant passages from the index and synthesizes an answer with links to the sources.

**There are no shortcuts.** There is no "AI schema," magic meta tag or secret file that forces inclusion. The requirements are those of solid technical SEO:

- **Clean crawling and indexing.**
- **Server-rendered HTML.**
- **Standard Schema.org.**
- **Verifiable authority.**

Classic controls still apply: `noindex` prevents indexing, and `nosnippet` or `max-snippet` limit how snippets are shown.

**Citable structure.** Because the system retrieves specific passages for each sub-query, structural clarity matters:

| Element | Classic results | Generative answers |
|---|---|---|
| Headings with a direct one- or two-sentence answer | Better readability and snippets | Self-contained blocks for each sub-query |
| Tables with figures, units and criteria | Quick comparison | Structured facts with little ambiguity |
| Original data, method and primary sources | Information gain | Higher chance of being cited |
| Server HTML and Schema.org | Fast indexing | Key text not hidden behind JavaScript |

**Measure in Search Console.** The Performance report shows four metrics: **impressions**, **clicks**, **CTR** (clicks ÷ impressions) and **average position**. Appearances in AI Overviews and AI Mode are included in those totals. In addition, Google introduced the **generative AI performance report** on June 3, 2026, and it has been available to all properties since August 31, 2026. It shows clicks, impressions and CTR in Search's AI features, broken down by pages, countries, dates and devices. It groups AI Overviews and AI Mode together and is a separate view of data that still counts in the overall report.

**Diagnose without guessing.** Cross performance with indexing and URL inspection:

- **Impressions fall and indexing exclusions grow:** a technical regression (`noindex`, `robots.txt`, canonical or `5xx` errors).
- **Stable impressions and position, but CTR drops:** a change on the results page, such as a generative answer, ads or more competitive titles.
- **Impressions and position fall across a whole topic:** an algorithm update, an intent shift or competitors with more original information.

**Measure what matters to the business.** Segment brand versus non-brand and informational versus commercial intent, and cross-check with real conversions.

## Worked example

Lucas separates the two problems.

1. **Segmentation.** 80 % of the click drop comes from non-brand informational queries, such as "what is the 3-2-1 rule." For those queries, impressions hold steady and CTR falls from 4.1 % to 1.9 %.
2. **Generative AI report.** The informational guides accumulate many impressions in AI features, with a low CTR. Lucas concludes that the generative answer satisfies part of the search and cites AcmeCloud. It is not a technical failure.
3. **Second problem.** The documentation section loses impressions and positions, and indexing shows 1,200 pages excluded since the same date. URL inspection reveals a `noindex` inherited from a template change. It is a technical regression and is fixed the same day.
4. **Business.** Commercial and brand queries, which generate 85 % of free trials, are stable. Organic conversions fall only 3 %.
5. **Decisions.** The agency's proposal is rejected. The fifty articles are not rewritten: direct answers, tables and original data are added to the ten guides with the most AI impressions. The report to leadership now measures organic conversions, not just clicks.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Buying "AI tricks" | They do not exist | Solid technical SEO and citable content |
| Rewriting healthy pages over a CTR drop | Fixing what is not broken | Diagnose before acting |
| Looking only at total clicks | Different problems get mixed | Segment by brand and intent |
| Ignoring indexing | Regressions go unnoticed | Cross performance, indexing and inspection |
| Measuring success by definition queries | AI absorbs them | Measure conversions and commercial queries |
| Key text hidden behind JavaScript | It may not be retrieved | Server-rendered HTML |

## Professional judgment

SEO practitioners with judgment know generative answers retrieve passages from the index and that there are no shortcuts to appear in them. They structure content with direct answers, tables and original data. They diagnose by crossing performance, indexing and URL inspection, use the generative AI report to understand CTR behavior and measure success with conversions, not just clicks.

## Checklist

- [ ] No money is spent on "AI schemas" or magic files.
- [ ] Key pages are server-rendered.
- [ ] There are direct answers under headings.
- [ ] There are tables with figures and original data.
- [ ] Performance is segmented by brand and intent.
- [ ] The generative AI performance report is reviewed.
- [ ] Drops are cross-checked with indexing and URL inspection.
- [ ] Success is measured with conversions.

:::callout[Key idea]{type="key"}
There are no tricks for AI search: solid technical SEO, citable content and original data. Diagnose by segmenting and crossing performance with indexing, and measure success with conversions.
:::
