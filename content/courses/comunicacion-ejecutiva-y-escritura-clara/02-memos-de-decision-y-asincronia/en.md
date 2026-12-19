---
title: Decision memos and asynchronous writing
slug: decision-memos-and-async-writing
objective: Write 1-to-6-page decision memos comparing options, trade-offs, risks, and owners to drive effective asynchronous decisions.
minutes: 45
---

## Why prose beats slide decks for complex decisions

Bullet-point slides make it easy to hide logical leaps behind terse fragments and live verbal gloss. In hybrid and distributed teams across time zones, slide-led reviews breed unproductive meetings because stakeholders cannot evaluate the underlying reasoning without sitting through a live walkthrough.

Structured narrative memos—popularized by Amazon's 1-pager and 6-pager practice and standard in software engineering as **RFCs** (*Request for Comments*) and **ADRs** (*Architecture Decision Records*)—require complete sentences. Every causal link, assumption, and cost surfaces in plain sight before anyone books thirty minutes on an executive calendar.

Match document length to blast radius and reversibility: use **1-page memos** for reversible *two-way door* choices and reserve **up to 6-page memos** (with technical appendices kept separate) for high-cost or hard-to-reverse *one-way door* commitments.

## Anatomy of an effective decision memo

A memo that genuinely drives closure—rather than spawning an endless reply-all thread—contains six required sections:

| Section | What it settles | Typical length | Failure mode to avoid |
|---|---|---|---|
| **Decision header** | Exact decision, deadline, and roles (**single Decider**, Author, Consulted) | 4–6 lines | Leaving approval ambiguous across a committee |
| **Context and goal** | Verified baseline facts, target metric, and cost of inaction | 1–2 paragraphs | Dumping legacy history without framing urgency |
| **Options and trade-offs** | Fair comparison always including **do nothing** (*status quo*) | Table + 1–2 pages | Presenting absurd *strawman* alternatives |
| **Recommendation and plan** | Chosen path, rationale, budget, milestones, and execution owner | 0.5–1 page | Ending with "we should explore further" and no owner |
| **Risks and mitigations** | Key failure modes, early warning signals, and rollback plan | Compact table | Downplaying risks or listing them without mitigations |
| **Open questions and appendix** | Focused prompts for reviewers plus raw data outside the narrative | Separate appendix | Flooding the main narrative with massive spreadsheets |

### Eliminate weasel words

Replace vague qualifiers ("significantly faster," "most enterprise accounts," "very soon") with exact baselines, ranges, and target dates. **Weasel words** create the illusion of alignment during review, only to trigger conflict weeks later during execution.

## Running an async review cycle without friction

Even a sharp memo stalls when paired with sloppy meeting habits:

- ✗ **Last-minute drop:** sending the document ten minutes before a call and burning half the meeting reading it aloud.
- ✓ **Async comments or silent read:** circulate the memo 24–48 hours early for inline written feedback, or reserve the first **10–15 minutes** of the meeting for **silent reading** so discussion starts directly on unresolved disagreements.
- ✗ **Strawman options:** pitting your favorite vendor against two broken options just to manufacture consensus.
- ✓ **Honest trade-offs:** state plainly what your recommendation gives up (for instance, lower customizability in exchange for cutting delivery time from 16 weeks to 6).

:::callout[The single-decider rule]{type="tip"}
In frameworks like **DACI** (*Driver, Approver, Contributors, Informed*) or **RAPID**, input is broad while final authority belongs to one named person in the header. Without an explicit single decider before circulation, a decision memo drifts into endless debate.
:::
