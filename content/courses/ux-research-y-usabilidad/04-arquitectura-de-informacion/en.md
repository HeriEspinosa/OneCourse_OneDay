---
title: 'Information architecture: card sorting and tree testing'
slug: information-architecture
objective: Structure and validate navigation taxonomies using open or closed card sorting and quantitative tree testing.
minutes: 45
---

## Validate structure before designing screens

**Information architecture (IA)** determines how a product's content and features are organized, labeled, and connected so users find what they need without guessing the company's internal org chart. Building high-fidelity Figma screens on top of a broken taxonomy hides structural flaws behind visual polish and makes rework costly.

To remove guesswork, pair two complementary techniques: **card sorting** (explores how users naturally group concepts into mental models) and **tree testing** (quantitatively validates whether the proposed hierarchy lets users find concrete items).

## Card sorting: open, closed, and hybrid

In a card sort, participants organize cards representing real pages, topics, or product actions into logical buckets.

| Format | Mechanics | Best use case |
|---|---|---|
| **Open** | Participants group cards and invent their own category labels | Designing navigation from scratch; uncovering mental models and user vocabulary |
| **Closed** | Participants sort cards into fixed, predefined categories | Checking whether existing labels clearly communicate what belongs inside |
| **Hybrid** | Starts with predefined categories while letting participants add new ones | Evolving an established navigation structure when adding new capabilities |

Avoid two classic traps that skew similarity matrices and dendrograms:

- ✗ **Card overload or shared prefixes:** handing out 120 cards induces fatigue, and labeling cards "Manage users", "Manage invoices", and "Manage webhooks" tricks people into grouping by repeated words rather than meaning.
- ✓ **Focused deck and varied phrasing:** use **30 to 50 representative cards** written in natural language, and recruit **15 to 30 participants** (Tullis and Wood's research shows similarity correlations stabilize around 20–30 participants).

## Tree testing: quantitative validation without visual noise

**Tree testing** (often called reverse card sorting) strips navigation down to a clickable plain-text hierarchy—no layout, icons, or search bar—and asks participants where they would go to accomplish realistic tasks. With visual cues removed, failures point straight to ambiguous labels or poor hierarchy.

Because tree testing is behavioral and unmoderated, recruit **30 to 50+ participants** per target audience and track three core metrics:

- **Success rate:** percentage of participants who select the correct destination node.
- **Directness:** percentage who reach their final choice without backtracking up the tree; high success paired with low directness reveals trial-and-error guessing rather than clear structure.
- **First-click accuracy:** picking the right top-level branch on the first click strongly predicts overall task success, while misdirected first clicks pinpoint overlapping or misleading top-level labels.

:::callout[Card sorting proposes; tree testing proves]{type="key"}
An open card sort never validates navigation on its own: sorting cards thoughtfully differs from hunting for an option during a real task. Use card sorting to draft candidate taxonomies and benchmark Tree A against Tree B with tree testing before drawing UI screens.
:::
