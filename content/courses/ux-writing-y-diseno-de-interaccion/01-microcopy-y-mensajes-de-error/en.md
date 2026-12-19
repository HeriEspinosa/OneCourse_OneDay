---
title: Actionable microcopy and error messages
slug: actionable-microcopy-and-error-messages
objective: Write clear, accessible buttons, labels, empty states, and error messages that scale across bilingual products.
minutes: 45
---

## Clarity, concision, and utility in the interface

**Microcopy** is not brand decoration: it is functional interface architecture that guides decisions under time pressure. Every UI string should pass three measurable tests: **clarity** (no ambiguity or internal jargon), **concision** (the fewest words that preserve exact meaning), and **utility** (it tells the user what happens next or how to act).

For buttons and primary actions, use the **verb + object** pattern so people predict the outcome without re-reading the surrounding modal:

- ✗ **Ambiguous dialog:** "Do you want to discard your changes?" with `Cancel` and `OK`.
- ✓ **Actionable dialog:** "Discard unsaved changes?" with `Keep editing` and `Discard changes`.

In forms, keep a visible, persistent `<label>` above every input. Using `placeholder` text as the sole label disappears the moment a user types, increases working-memory load, and frequently fails **WCAG 2.2 AA** (`4.5:1` minimum contrast for normal text and Success Criterion `3.3.2` Labels or Instructions).

## Error messages that resolve without blame

An error message fails when it blames the user ("You entered an invalid value") or leaks server internals ("Error 422: constraint `uq_workspace_slug` violated"). Even when your API returns standardized **RFC 9457** Problem Details (`application/problem+json`), the UI layer must translate the fault into three concrete parts:

1. **What happened** in plain, neutral language without blaming the person.
2. **Which constraint failed**, when that context helps fix it.
3. **How to recover** in one immediate next step.

| Element | Anti-pattern (✗) | Actionable microcopy (✓) |
|---|---|---|
| **Destructive CTA** | `OK` / `Yes` | `Delete invoice` / `Cancel subscription` |
| **Payment error** | `Card declined (ERR_05)` | `We couldn't authorize this card. Check the expiry date or try another payment method.` |
| **Field error** | `Required field` | `Enter a work email so we can send your receipt.` |
| **Empty state** | `No data available` | `No projects yet. Create your first project to start assigning tasks.` |

To meet **WCAG 2.2 AA**, identify every error in text rather than red color alone (`3.3.1`), provide correction suggestions when the expected format is known (`3.3.3`), and link the message programmatically via `aria-describedby` alongside an announced region (`role="alert"` or `aria-live="polite"`).

## Empty states and bilingual products

An **empty state** should never be a dead end. Separate three situations: first-time use (explain what belongs here plus one primary action), zero search results (surface active filters with a quick reset), and cleared inbox (briefly confirm nothing requires action).

In **bilingual products (ES/EN)**, Spanish copy routinely expands **20% to 30%** beyond English. Design buttons, tabs, and inline alerts with room for expansion so critical words never truncate and interactive targets never shrink below **24×24 CSS px** (`WCAG 2.2 SC 2.5.8`). Never concatenate UI fragments in code (`"Delete " + n + " item(s)"`): word order, grammatical gender, and plural forms diverge across languages. Author full parameterized messages (ICU MessageFormat / `Intl.PluralRules`) and review both locales side by side before engineering handoff.

:::callout[The isolated-reading test]{type="key"}
Read every button label and error message out of context. If a user scanning only the CTA or hearing only a screen-reader announcement cannot predict the exact consequence or recovery step, rewrite the string before shipping.
:::
