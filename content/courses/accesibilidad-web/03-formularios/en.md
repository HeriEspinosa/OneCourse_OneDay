---
title: Accessible forms
slug: accessible-forms
objective: Build a form with associated labels, hints linked with aria-describedby, autocomplete and groups with fieldset.
minutes: 50
---

## Every field needs a name

A screen reader announces a field by its **accessible name**. If the field has no `<label>`, the person hears "edit text" and does not know what to type. The most robust way is to associate the label with `for` and `id`:

```html
<label for="email">Email address</label>
<input id="email" name="email" type="email" autocomplete="email" required>
```

On top of that, clicking the label focuses the field: a bigger target for everyone.

:::callout[A placeholder is not a label]{type="warning"}
`placeholder` text disappears as you type, usually has low contrast and not every reader announces it as the name. Use it, at most, for a format example.
:::

## Linked hints and errors

Instructions and error messages must be **connected** to the field so they are read when it gets focus. `aria-describedby` points to the `id` of the hint text:

```html
<input id="password" type="password" autocomplete="new-password" aria-describedby="password-hint">
<p id="password-hint">At least 15 characters. You can use a sentence.</p>
```

When there is an error, mark the field with `aria-invalid="true"`, describe the problem in text (criterion 3.3.1) and suggest how to fix it (3.3.3).

## Type and autocomplete

- `type="email"`, `type="tel"` or `inputmode="numeric"` show the right keyboard on mobile.
- `autocomplete` with standard values (`name`, `email`, `tel`, `street-address`, `new-password`…) meets criterion **1.3.5 Identify Input Purpose (AA)** and lets the browser fill in the data: a big help for people with motor or cognitive difficulties.
- WCAG 2.2 added **3.3.8 Accessible Authentication (Minimum) (AA)**: do not force people to memorize or transcribe to sign in; allowing password pasting and password managers solves it.

## Groups of options

Radio buttons that answer the same question go inside a `<fieldset>` with the question in a `<legend>`. That way the reader announces "Delivery method, Home, radio button, 1 of 2":

```html
<fieldset>
  <legend>Delivery method</legend>
  <input type="radio" id="home" name="delivery"> <label for="home">Home</label>
  <input type="radio" id="store" name="delivery"> <label for="store">Pick up in store</label>
</fieldset>
```

And always submit with a `<button type="submit">`, which works with Enter and with any assistive technology.

In the practice you will fix a sign-up form built only with placeholders.
