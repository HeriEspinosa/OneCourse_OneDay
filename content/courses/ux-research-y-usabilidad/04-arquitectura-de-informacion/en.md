---
title: 'Information architecture: card sorting and tree testing'
slug: information-architecture
objective: Structure and validate navigation taxonomies using open or closed card sorting and quantitative tree testing.
minutes: 50
---

## The real-world situation

Aprobia has grown from 12 to 45 features in two years, and the menu mirrors the org chart: "Operations," "Finance," "Compliance," "Tools." Support receives 300 tickets a month like "where do I change who approves invoices over €10,000?" The design team already has a new, highly polished menu in Figma that nobody has tested. Noelia proposes validating the structure before polishing more screens.

## The concept

**What information architecture is.** It defines how a product's content and features are organized, named and connected so people find what they need without knowing the company's org chart. Designing high-fidelity screens on top of a broken structure hides the problem behind visual style and makes any fix more expensive.

Two complementary techniques solve this without guesswork: **card sorting** generates and explores groupings based on users' mental models, and **tree testing** quantitatively validates whether a hierarchy works.

**Card sorting.** Participants organize cards that represent real product content or actions.

| Type | How it works | When to use it |
|---|---|---|
| Open | The participant groups cards and names each group | Designing navigation from scratch and discovering real vocabulary |
| Closed | The participant sorts into fixed categories | Checking whether existing labels are understood |
| Hybrid | Starts from proposed categories and allows new ones | Evolving navigation with new features |

To get reliable similarity matrices and dendrograms:

- **30 to 50 representative cards.** At 120, fatigue sets in.
- **Varied wording.** If ten cards start with "Manage," people group by matching words, not meaning.
- **15 to 30 participants** per profile. Studies by Tullis and Wood (2004) show groupings stabilize from around 20–30.

**Tree testing.** Also called reverse card sorting, it presents only the hierarchy as plain text, with no colors, icons or search, and asks people to find where they would complete realistic tasks. With the visual design removed, any failure points to ambiguous labels or badly structured levels. It is an unmoderated behavioral test: recruit 30 to 50 or more participants per profile and measure:

- **Success rate:** the percentage choosing the correct node.
- **Directness:** the percentage that gets there without backtracking. High success with low directness reveals trial and error.
- **First click:** getting the top-level branch right on the first click predicts success; detours show which categories compete with each other.

**From sorting to testing.** Card sorting proposes hypotheses; tree testing proves them. Calmly sorting cards is very different from finding an option under a real task. The usual approach is to compare the current tree with one or two alternatives before designing the interface.

## Worked example

1. **Open card sort.** Noelia prepares 40 cards with natural phrasing ("Change who approves large invoices," "See invoices due this week") and recruits 24 people who approve or pay invoices.
2. **Patterns.** The similarity matrix shows people group by task ("Pay," "Approve," "Suppliers"), not by department. "Compliance" does not appear in any group: nobody uses that word.
3. **Two trees.** Tree A, the team's polished menu, organized by department. Tree B, derived from the sort, organized by task.
4. **Tree test.** 8 tasks and 80 participants, 40 per tree. On the task of changing the approver for large invoices, tree A scores 38% success and 21% directness; tree B, 81% and 67%. Tree A's first click splits between "Finance" and "Tools": they compete.
5. **Decision.** The team adopts tree B, renames two labels that remain unclear and reruns it with 40 people before designing the interface. Three months later, "where is…?" support tickets drop by 45%.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| A menu that copies the org chart | People do not know the internal structure | Group by mental model |
| Designing high fidelity first | It hides structural problems | Validate the structure first |
| 120 cards | Fatigue and poor data | 30 to 50 cards |
| Cards sharing a prefix | Groupings by words | Varied wording |
| Validating with card sorting alone | Sorting is not finding | Tree testing with tasks |
| Looking only at success rate | It hides trial and error | Add directness and first click |

## Professional judgment

Information architects with judgment start from users' vocabulary and mental models, not the org chart. They use card sorting to generate hypotheses and tree testing to validate them with real tasks and sufficient samples. They compare alternatives and look at success, directness and first click before investing in screens.

## Checklist

- [ ] The structure is validated before high fidelity.
- [ ] The card sorting type fits the goal.
- [ ] There are 30 to 50 cards with varied wording.
- [ ] 15 to 30 people per profile take part in the sort.
- [ ] The tree test uses plain text and realistic tasks.
- [ ] 30 to 50 or more people take part per tree.
- [ ] Success, directness and first click are analyzed.
- [ ] At least two trees are compared.

:::callout[Key idea]{type="key"}
Card sorting proposes; tree testing proves. Organize navigation around how users think and validate it with real tasks, looking at success, directness and first click, before designing a single screen.
:::
