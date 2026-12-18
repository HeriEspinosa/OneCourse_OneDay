---
title: Forms and actions
slug: forms-and-actions
objective: Build a form with validation and submission state using controlled inputs or React 19 form actions.
minutes: 45
---

## Two ways to read a form

**Controlled input:** the value lives in state and React displays it. Use it when you need to react to every keystroke (validating as the person types, counting characters, filtering a list).

```jsx
const [email, setEmail] = useState('');
<input value={email} onChange={(e) => setEmail(e.target.value)} />
```

If you set `value` without `onChange`, the field is **locked**: React keeps showing the state value.

**Uncontrolled input:** the browser keeps the value and you read it on submit with `FormData`. It is simpler when you only care about the final result.

```jsx
function handleSubmit(e) {
  e.preventDefault();                       // stops the page from reloading
  const data = new FormData(e.currentTarget);
  save(data.get('email'));
}
<form onSubmit={handleSubmit}><input name="email" type="email" /></form>
```

## Form actions (React 19)

In React 19, `<form action={fn}>` accepts a **function**: React calls it with the `FormData`, no `preventDefault` needed. With **`useActionState`** you get the result of the last run and whether it is in progress:

```jsx
async function subscribe(previousState, formData) {
  const email = String(formData.get('email') ?? '').trim();
  if (!email.includes('@')) return { error: 'Enter a valid email.' };
  await api.subscribe(email);
  return { ok: true };
}

function Newsletter() {
  const [state, action, pending] = useActionState(subscribe, {});
  return (
    <form action={action}>
      <label htmlFor="email">Email</label>
      <input id="email" name="email" type="email" aria-describedby="email-error" />
      {state.error && <p id="email-error" role="alert">{state.error}</p>}
      <button disabled={pending}>{pending ? 'Sending…' : 'Subscribe'}</button>
    </form>
  );
}
```

From a child component of the form, `useFormStatus()` (from `react-dom`) tells you whether **that** form is being submitted: handy for a reusable button.

## Validate on both sides

Browser validation (`required`, `type="email"`, `minLength`) and your own client-side checks improve the experience, but **anyone can bypass them**. The validation that protects your data is the **server's**, always.

## Accessible errors

- Every field with its `<label>` (or an `htmlFor` pointing to its `id`).
- The error message linked with `aria-describedby` and announced with `role="alert"`.
- On failure, keep what the person typed: retyping everything is the number one cause of abandonment.

:::callout[Typical mistakes]{type="warning"}
- `value` without `onChange`: a field you cannot type into.
- Forgetting `preventDefault` with `onSubmit`: the page reloads and you lose state.
- Allowing double submission: disable the button while `pending` is true.
:::

In the practice you will decide how to build and validate real forms. Questions change on every attempt.
