---
title: Forms and actions
slug: forms-and-actions
objective: Build a form with validation and submission state using controlled inputs or React 19 form actions.
minutes: 50
---

## The real-world situation

A course platform's sign-up form loses 40% of its users. Session recordings show what happens: when validation fails, the form is wiped and everything must be typed again; the button allows double submission, creating duplicate accounts; error messages appear in red, but a screen reader does not announce them; and someone disabled browser validation, so the API accepted empty emails. You are asked to redo it properly.

## The concept

**Two ways to read a form.**

- **Controlled input:** the value lives in state, and React displays it. Use it when you need to react to every keystroke: validating while typing, counting characters, or filtering a list. If you set `value` without `onChange`, the field is locked.
- **Uncontrolled input:** the browser keeps the value, and you read it on submit with `FormData`. It is simpler when you only care about the final result.

```jsx
function handleSubmit(e) {
  e.preventDefault();                       // prevents the page from reloading
  const data = new FormData(e.currentTarget);
  save(data.get('email'));
}
```

**Form actions (React 19).** `<form action={fn}>` accepts a **function**: React calls it with the `FormData`, without `preventDefault`. With **`useActionState`** you get the result of the last run and whether it is pending:

```jsx
async function subscribe(previousState, formData) {
  const email = String(formData.get('email') ?? '').trim();
  if (!email.includes('@')) return { error: 'Enter a valid email.', email };
  await api.subscribe(email);
  return { ok: true };
}

function Newsletter() {
  const [state, action, pending] = useActionState(subscribe, {});
  return (
    <form action={action}>
      <label htmlFor="email">Email</label>
      <input id="email" name="email" type="email" defaultValue={state.email}
             aria-invalid={Boolean(state.error)} aria-describedby="email-error" />
      {state.error && <p id="email-error" role="alert">{state.error}</p>}
      <button disabled={pending}>{pending ? 'Sending…' : 'Subscribe'}</button>
    </form>
  );
}
```

From a child component, `useFormStatus()` (from `react-dom`) tells you whether **that** form is being submitted, which allows a reusable button. `useOptimistic` shows the expected result while the request finishes and reverts it if it fails.

**Validate on both sides.** Browser validation (`required`, `type="email"`, `minLength`) and your client-side checks improve the experience, but anyone can bypass them. The validation that protects the data is the **server's**, always. A shared schema, for example with Zod, keeps both sets of rules from diverging.

**Accessible errors.** Every field with its `<label>`. The message linked with `aria-describedby`, the field marked with `aria-invalid`, and the alert announced with `role="alert"`. On failure, keep what was typed and move focus to the first invalid field.

**Security and sensitive data.** A server action is a public entry point: check the session and permissions inside the action itself, not only on the page that shows the form. Use the right `autocomplete` values (`email`, `new-password`, `one-time-code`) so the browser and password managers can help the person, and do not keep passwords or card data in state any longer than strictly necessary. Rate-limit submissions on the server to slow down automated abuse.

## Worked example

**Step 1. Choose the model.** Sign-up only needs the final result, so it uses uncontrolled fields with an action and `useActionState`. The password field is controlled, because it shows which requirements are met as you type.

**Step 2. Validate in the action.** The action checks the data with the same schema the API uses. If it fails, it returns the errors **and** the submitted values, which go back into the fields with `defaultValue`.

**Step 3. Prevent double submission.** The button is disabled while `pending` is true, and the API also rejects a second sign-up with the same email.

**Step 4. Accessibility.** Each error is linked to its field and announced, and focus jumps to the first one. With a screen reader, the form can finally be completed.

**Step 5. Measure.** Two weeks later, sign-up abandonment drops from 40% to 22%, and duplicate accounts disappear.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| `value` without `onChange` | A field that will not let you type | Add `onChange` or use `defaultValue` |
| Forgetting `preventDefault` with `onSubmit` | The page reloads, and state is lost | `preventDefault` or a form action |
| Clearing the form on failure | Users who give up | Return and restore the submitted values |
| Allowing double submission | Duplicate records | Disable the button and validate on the server |
| Visual-only errors | Screen readers that do not announce them | `aria-describedby`, `aria-invalid`, and `role="alert"` |
| Trusting client-side validation | Invalid data in the database | Always validate on the server |

## Professional judgment

- **Uncontrolled by default, controlled when you react to every keystroke.** Less state, fewer renders.
- **A single source of rules.** The same schema validates on the client and the server.
- **Respect the person's work.** Never erase what they typed because of an error.
- **Accessibility is part of the form, not an extra.** An error that is not announced does not exist for some people.

## Checklist

- [ ] I chose between controlled and uncontrolled fields for a reason.
- [ ] Server validation is the final word.
- [ ] On failure, I keep the values and focus the first error.
- [ ] The button does not allow double submission.
- [ ] Every field has a `label`, and errors are linked and announced.
- [ ] I use actions and `useActionState` for submission state.

:::callout[Key idea]{type="key"}
A good React 19 form reads data with actions or controlled fields as needed, always validates on the server, keeps what was typed on failure, prevents double submission, and announces errors accessibly.
:::
