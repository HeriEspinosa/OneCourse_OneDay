---
title: Secure Server Actions
slug: secure-server-actions
objective: Validate and secure every Server Action with authentication, authorization and a Zod schema, then revalidate the cache after the mutation.
minutes: 50
---

## The real-world situation

A project management SaaS suffered two incidents in one month. In the first, a user deleted another customer's project by manually sending the `deleteProject` action's request with someone else's identifier; the delete button was hidden, but the function checked nothing. In the second, someone added `role=admin` to the profile form, and the database saved it. You are asked to define the standard the team will use to write and review every Server Action.

## The concept

**What a Server Action is.** It is an async function marked with `'use server'` that the client invokes as if it were local. Next.js exposes it through a **POST** request to an entry point the framework generates. The form works even before JavaScript loads, which is called progressive enhancement:

```tsx
'use server';
import { z } from 'zod';
import { updateTag } from 'next/cache';
import { redirect } from 'next/navigation';

const ProfileSchema = z.object({
  name: z.string().trim().min(2).max(80),
  bio: z.string().max(300).optional(),
});

export async function updateProfile(_prev: unknown, formData: FormData) {
  const session = await auth();
  if (!session) return { message: 'Sign in to continue' };

  const parsed = ProfileSchema.safeParse({
    name: formData.get('name'),
    bio: formData.get('bio') ?? undefined,
  });
  if (!parsed.success) return { errors: z.flattenError(parsed.error).fieldErrors };

  await db.user.update({ where: { id: session.userId }, data: parsed.data });
  updateTag(`profile:${session.userId}`);
  redirect('/profile');
}
```

**It is a public endpoint.** The Next.js documentation warns about it: anyone can invoke a Server Action with a direct POST, not just from your interface. Hiding a button, disabling a field, or relying on HTML attributes such as `required` protects nothing. That is why every action follows **four rules**:

1. **Authenticate inside the action.** Get the session in the function itself, not only in the page or in `proxy.ts`.
2. **Authorize the specific resource.** Being authenticated is not enough: check that *this* user can touch *this* project. Otherwise you have an IDOR, a form of broken access control, which is category A01 of the OWASP Top 10:2025.
3. **Validate with a schema.** `FormData` comes from the client and can be tampered with. Use `safeParse` with explicit fields, and never pass `Object.fromEntries(formData)` to the database, because that enables mass assignment.
4. **Revalidate and respond.** After mutating, call `updateTag` so the user sees their change, and finish with `redirect` or a success state.

**What you return also travels.** The return value reaches the browser. Return only what the interface needs, such as an identifier or a message, never the full record with internal notes or payment provider identifiers.

**Useful errors and pending state.** With `useActionState` in a Client Component, the action returns per-field errors, and the form shows them next to each input, linked with `aria-describedby` for screen readers. The `pending` state disables the button while submitting.

**Avoiding duplicates.** Disabling the button improves the experience, but it does not stop a request from being repeated. For sensitive operations, such as payments, the defense lives on the server: an idempotency key or a unique constraint in the database.

## Worked example

**Step 1. Authorize.** `deleteProject` gets the session and looks up the project with `where: { id, ownerId: session.userId }`. If it is not found, it answers "not found" without revealing whether it exists.

**Step 2. Validate.** `updateProfile` defines a schema with `name` and `bio`. The `role` field is not in the schema, so it is discarded even if someone sends it.

**Step 3. Return the minimum.** `createInvoice` returns `{ id, number }` instead of the full record.

**Step 4. Revalidate.** After renaming a project, it calls `updateTag('project:' + id)` and redirects to the board, which shows the new name instantly.

**Step 5. Lock it in with tests.** Every action has a test that invokes it as another user and expects a rejection. In code review, no action is approved without the four rules.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Trusting that the button is hidden | The action does not read the session | Authenticate and authorize inside the action |
| Checking the session but not the resource | Any user can edit other people's resources | Filter by owner or permission |
| `Object.fromEntries(formData)` straight to the database | Unexpected fields saved | A Zod schema with explicit fields |
| Returning the full record | Internal data visible on the network | Return only what is needed |
| Returning the error stack trace to the client | Internal details exposed | A generic message and server-side logging |
| Preventing duplicates only on the client | Double charges on retry | Idempotency on the server |

## Professional judgment

- **Treat every action as a public endpoint.** Anyone who knows the action's identifier can call it.
- **Authorization lives next to the data.** A data access layer that always filters by user prevents oversights.
- **Validate on the server; the client only helps.** HTML attributes improve the experience, not security.
- **Review with a list.** The four rules are the checklist for every code review.

## Checklist

- [ ] Every action gets the session by itself.
- [ ] Every action checks permission on the specific resource.
- [ ] Data is validated with an explicit-field schema.
- [ ] The action returns only what the interface needs.
- [ ] After mutating, the affected tags are invalidated.
- [ ] Sensitive operations are idempotent on the server.

:::callout[Key idea]{type="key"}
A Server Action is a public endpoint with different syntax. Authenticate, authorize the specific resource, validate with a schema, and revalidate after mutating, returning only what the interface needs.
:::
