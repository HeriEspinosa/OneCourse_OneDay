---
title: Accessible forms and input components
slug: forms-and-input-components
objective: Design forms with visible labels, controls suited to each type of data, and accessible error messages that reduce errors and abandonment.
minutes: 50
---

## The real-world situation

Lola is a designer at Seguros Alba. The home insurance quote form has 22 fields in three columns, labels that vanish while typing because they are only placeholders, a dropdown with 52 provinces and another with "Yes / No." On submit, every error shows up together at the top in red, without saying which field is wrong. The phone field silently rejects spaces and the password field blocks pasting. 68% of people who start the form abandon it, and the call center gets daily calls from people who "can't get it to submit."

## The concept

**Visible, persistent labels.** Every field has a label above it, always visible. A placeholder does not replace a label: it disappears while typing, often has low contrast and forces people to remember what was asked. Hints ("As it appears on your ID") go below the label, not inside the field.

**Form structure.**

- **A single column:** it reads top to bottom with no jumps; multiple columns cause skipped fields.
- **Group** related fields with `fieldset` and `legend` (for example, "Property address").
- **Ask only for what is needed** and never ask again for data already given in the same process (WCAG 2.2, criterion 3.3.7, redundant entry).
- **Field width** that matches the data: a postal code does not need the width of an address.

**The right control for each type of data.**

| Data | Recommended control | Why |
|---|---|---|
| Two to five mutually exclusive options | Visible radio buttons | All options are visible without opening anything |
| Yes or no | Radio buttons or a checkbox | A dropdown hides a simple decision |
| Many known options (province, country) | A field with autocomplete | Typing is faster than scrolling |
| Phone number, email, postal code | The right `type` (`tel`, `email`) and `autocomplete` | The correct mobile keyboard and autofill |
| Known dates (birth date) | Three fields or one with a clear format | A calendar is slow for distant dates |

The `autocomplete` attribute (`name`, `email`, `tel`, `postal-code`) lets browsers fill in personal data and meets WCAG 1.3.5 (identify input purpose).

**Validation and errors.**

- **Validate when the user leaves the field**, not on every keystroke, and accept reasonable formats (spaces in phone numbers, capital letters in codes).
- **A message next to the field**, with text and an icon, that says what is wrong and how to fix it: "Enter a 5-digit postal code," not "Invalid field."
- **Accessibility:** the message is linked to the field with `aria-describedby`, and the field is marked with `aria-invalid="true"`.
- **An error summary** on submit, with links to each field and focus moved to the summary.
- **Passwords:** allow pasting and showing the password; blocking it makes password managers hard to use (WCAG 2.2, criterion 3.3.8, accessible authentication).

**Buttons.** One primary button with a verb that says what happens ("Get my quote"), not "Submit." Touch targets of at least 24 px, ideally 44 px.

## Worked example

Lola redesigns the form:

1. **Fewer fields.** Each field is reviewed with the underwriting team: 9 of the 22 are not used to calculate the price and are asked later, only if the customer buys. 13 remain.
2. **Steps.** Three short steps—property, contents, contact—with a progress indicator and a single column.
3. **Controls.** "Is it your main home?" becomes two radio buttons; province, an autocomplete field; the phone accepts spaces and uses `type="tel"` and `autocomplete="tel"`.
4. **Labels.** All visible above the field; hints below.
5. **Errors.** Validation when leaving the field, specific messages next to each field with an icon, `aria-describedby` and `aria-invalid`, and a linked summary if the user tries to submit with errors.
6. **Button.** "Get my quote," 48 px tall.

After two weeks, abandonment drops from 68% to 39%, and calls about form problems fall 80%.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Placeholder as the label | It disappears while typing and often lacks contrast | A visible label above the field |
| Multi-column forms | Fields get skipped | A single column |
| A dropdown for "Yes / No" | Hides a simple decision | Radio buttons |
| Generic errors at the top | Nobody knows what is wrong or how to fix it | A specific message by the field and a linked summary |
| Validating on every keystroke | Shows errors before the user finishes typing | Validate when leaving the field |
| Blocking password pasting | Prevents using password managers | Allow pasting and showing |
| Asking for unnecessary data | Every extra field increases abandonment | Ask only for what is essential right now |

## Professional judgment

A designer with good judgment starts forms with one question: what is the minimum we need right now? Everything else is removed or postponed. They use visible labels, a single column and the control that best fits each piece of data, with types and autocomplete that save typing. They design errors with the same care as the ideal state: specific, next to the field, accessible and summarized on submit. And they measure the form—abandonment per field, most frequent errors, completion time—to keep improving it with data.

## Checklist

- [ ] Every field has a visible, persistent label.
- [ ] The form uses a single column and groups related fields.
- [ ] Only the data needed at that moment is requested.
- [ ] Each piece of data uses the right control and `type`, with `autocomplete`.
- [ ] Validation happens when leaving the field, and reasonable formats are accepted.
- [ ] Errors are specific, sit next to the field and use `aria-describedby` and `aria-invalid`.
- [ ] Password fields allow pasting.
- [ ] The primary button says what happens when pressed.

:::callout[Key idea]{type="key"}
A good form asks for the minimum, reads in one column with labels always visible and uses the right control for each piece of data. Errors get the same care: specific, next to the field and accessible.
:::
