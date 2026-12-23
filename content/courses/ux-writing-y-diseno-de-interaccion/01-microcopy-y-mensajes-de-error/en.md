---
title: Actionable microcopy and error messages
slug: actionable-microcopy-and-error-messages
objective: Write clear, accessible buttons, labels, empty states, and error messages that scale across bilingual products.
minutes: 50
---

## The real-world situation

PulseFlow is a bilingual project management and billing SaaS. Support receives 900 payment tickets a month, and half start the same way: "I get 'Error 422' and don't know what to do." The sign-up form uses the placeholder as the only label, the delete-project dialog offers "Cancel" and "OK," and the Spanish version truncates buttons with ellipses because it was designed only in English. Irene, a newly hired content designer, has one quarter to reduce those tickets.

## The concept

**Microcopy is functional.** Interface text guides decisions, often under time pressure. Each string is judged by three criteria: **clarity** (no ambiguity or internal jargon), **concision** (the fewest words that keep the meaning) and **usefulness** (it says what is happening or what to do now).

**Buttons: verb + object.** The button should announce the consequence without rereading the preceding text:

- **Ambiguous:** "Do you want to discard the changes?" with `Cancel` and `OK`.
- **Actionable:** "Discard unsaved changes?" with `Keep editing` and `Discard changes`.

**Visible labels.** Every field has a persistent label. A placeholder used as the only label disappears on typing, overloads memory and usually fails WCAG 2.2 (criterion 3.3.2, labels or instructions), besides often having insufficient contrast.

**Error messages that resolve.** An error fails when it blames the person ("You entered invalid data") or exposes system internals ("Error 422: constraint `uq_workspace_slug` violated"). Even when the server returns structured errors, for example in the **RFC 9457** format (`application/problem+json`), the interface translates them into three pieces:

1. **What happened**, in human language and a neutral tone.
2. **Which rule failed**, when it adds context.
3. **How to fix it**, with the next step.

| Element | Anti-pattern | Actionable microcopy |
|---|---|---|
| Destructive button | `OK` / `Yes` | `Delete invoice` |
| Payment error | `Card declined (ERR_05)` | `We couldn't approve this card. Check the expiry date or use another payment method.` |
| Field error | `Required field` | `Add a work email so we can send you the receipt.` |
| Empty state | `No data` | `You don't have any projects yet. Create the first one to assign tasks.` |

**Error accessibility (WCAG 2.2 AA).**

- **3.3.1:** the error is identified in text, not only with red color.
- **3.3.3:** a correction is suggested when the format is known.
- The message is linked to the field with `aria-describedby` and announced through an `aria-live="polite"` region or `role="alert"`.

**Three kinds of empty state.** None should be a dead end:

- **First use:** explains the screen's value and offers a primary action.
- **Search with no results:** shows which filters are active and lets people clear them.
- **Task complete:** briefly confirms nothing is left pending.

**Bilingual products.** Spanish usually takes 20% to 30% more space than English. Buttons and tabs are designed with that slack, without truncating meaning or shrinking the target below 24×24 CSS px (criterion 2.5.8). And fragments are never concatenated in code (`"Delete " + n + " file(s)"`): word order, gender and plurals change between languages. Write complete messages with variables, in ICU format, and review both languages together.

## Worked example

Irene starts with the data: the 20 strings that generate the most tickets.

1. **Payment error.** "Error 422" becomes "We couldn't approve this card. Check the expiry date or use another payment method," with a `Use another card` button. Diego, the engineer, maps each server error type to a message.
2. **Sign-up form.** Visible labels above each field, errors linked with `aria-describedby` and a format hint on the phone field.
3. **Delete dialog.** "Delete the Q3 Launch project and its 48 tasks?" with `Keep project` and `Delete project`.
4. **Spanish.** Buttons are redesigned with flexible width and tested with the longest strings. Three concatenations are replaced with ICU messages with plurals.
5. **Isolated reading test.** Each button and error is read out of context, including with a screen reader.

Within two months, payment tickets drop by 38% and sign-up abandonment by 12%.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| "OK" and "Accept" buttons | They do not state the consequence | Verb + object |
| Placeholder as label | It disappears and fails WCAG | A visible, persistent label |
| Errors that blame | They cause rejection | Neutral tone and a fix |
| Internal codes on screen | They do not help resolve | Translate into what happened and what to do |
| Error shown only in red | Inaccessible | Explicit text and an announcement |
| Concatenating strings | It breaks grammar in translation | Complete ICU messages |

## Professional judgment

People who write for interfaces with judgment put usefulness before style: buttons that announce the consequence, errors that explain and resolve, and empty states that point to the next step. They design for several languages and for accessibility from the start, and measure the result in support tickets and abandonment, not in opinions about tone.

## Checklist

- [ ] Buttons use verb + object.
- [ ] Every field has a visible label.
- [ ] Errors say what happened and how to fix it.
- [ ] No error blames the person or shows internal codes.
- [ ] Errors are linked to the field and announced.
- [ ] Every empty state offers a next step.
- [ ] Designs handle 30% more text.
- [ ] There are no concatenated strings; ICU messages are used.

:::callout[Key idea]{type="key"}
Read every button and error out of context. If someone who only reads the button or hears a screen reader cannot predict the consequence and the step to fix it, the text needs another iteration.
:::
