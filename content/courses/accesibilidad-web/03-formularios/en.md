---
title: Accessible forms
slug: accessible-forms
objective: Build a form with associated labels, hints linked with aria-describedby, autocomplete and groups with fieldset.
minutes: 50
---

## The real-world situation

18% of the people who start the store's sign-up abandon it. The form uses only placeholders, errors appear in red at the very top without saying which field fails, and the password cannot be pasted. Support receives complaints from screen reader users who hear "edit text" without knowing what to type. You are asked for a form that anyone can complete on the first try.

## The concept

**Every field needs a name.** A screen reader announces a field by its **accessible name**. If the field has no `<label>`, the person hears "edit text" and does not know what to type. The most robust way is to associate the label with `for` and `id`:

```html
<label for="email">Email</label>
<input id="email" name="email" type="email" autocomplete="email" required>
```

In addition, clicking the label focuses the field: a bigger target for everyone.

**A placeholder is not a label.** Its text disappears when you type, it usually has low contrast, and not every screen reader announces it as a name. Use it, at most, for a format example.

**Linked hints and errors.** Instructions and error messages must be **connected** to the field so they are read when it gets focus. `aria-describedby` points to the `id` of the hint text:

```html
<input id="password" type="password" autocomplete="new-password" aria-describedby="password-hint">
<p id="password-hint">At least 15 characters. You can use a phrase.</p>
```

When there is an error, the field gets `aria-invalid="true"`, the problem is described in text (criterion 3.3.1), and a fix is suggested (3.3.3). If there are several errors, a summary at the top with links to each field helps people move through them, and focus moves to that summary on submit.

**Type and autocomplete:**

- `type="email"`, `type="tel"`, or `inputmode="numeric"` show the right keyboard on mobile.
- `autocomplete` with standard values (`name`, `email`, `tel`, `street-address`, `new-password`…) meets criterion **1.3.5 Identify Input Purpose (AA)** and lets the browser fill in the data: a big help for people with motor or cognitive difficulties.
- WCAG 2.2 added **3.3.7 Redundant Entry (A)**: do not ask for the same data twice in a process, such as the shipping and billing address, without offering to reuse it.
- And **3.3.8 Accessible Authentication (Minimum) (AA)**: do not require memorizing or transcribing to sign in; allowing password pasting and password managers solves it.

**Option groups.** Radio buttons that answer the same question go inside a `<fieldset>` with the question in a `<legend>`. That way the screen reader announces "Delivery method, Home, radio button, 1 of 2":

```html
<fieldset>
  <legend>Delivery method</legend>
  <input type="radio" id="home" name="delivery"> <label for="home">Home</label>
  <input type="radio" id="store" name="delivery"> <label for="store">Pick up in store</label>
</fieldset>
```

Submission is always done with a `<button type="submit">`, which works with Enter and with any assistive technology.

## Worked example

**Step 1. Labels.** Each field gets a visible `<label>` associated with `for` and `id`; the placeholders remain only as format examples.

**Step 2. Hints.** The password requirements are shown below the field and linked with `aria-describedby`.

**Step 3. Errors.** On submitting with errors, a summary with links to each field appears and focus moves to it; each field with an error gets `aria-invalid` and a message explaining how to fix it.

**Step 4. Autocomplete.** Name, email, phone, and address get their `autocomplete`, the password can be pasted, and the billing address can be copied from the shipping one.

**Step 5. Result.** Sign-up abandonment drops from 18% to 7%, and the support complaints disappear.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Placeholders only | "Edit text" with no name | An associated `<label>` |
| Unlinked hint | The screen reader does not announce it | `aria-describedby` |
| An error only in red at the top | Nobody knows which field fails | A message next to the field and a linked summary |
| No `autocomplete` | Typing everything by hand | Standard values |
| Blocking password pasting | Password managers cannot be used | Allow pasting |
| Loose radio buttons | The question gets lost | `fieldset` and `legend` |

## Professional judgment

- **An accessible form is a form that converts.** Every barrier is an abandonment.
- **Errors are part of the design.** Decide how they are announced and fixed before you code them.
- **Ask only for what you need.** Every extra field is a chance for error.
- **Test without seeing the screen.** Complete the form with a screen reader and with the keyboard only.

## Checklist

- [ ] Every field has a visible, associated `<label>`.
- [ ] Hints and errors are linked with `aria-describedby`.
- [ ] Errors explain how to fix them and are summarized on submit.
- [ ] Fields use the right `type` and `autocomplete`.
- [ ] Related options are in a `fieldset` with a `legend`.
- [ ] The password can be pasted, and the same data is not requested twice.

:::callout[Key idea]{type="key"}
An accessible form gives every field a real name with `<label>`, connects hints and errors with `aria-describedby`, fills in whatever it can with `autocomplete`, and groups options with `fieldset`. What helps a screen reader reduces abandonment for everyone.
:::
