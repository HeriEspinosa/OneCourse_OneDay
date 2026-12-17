---
title: Secure Server Actions
slug: secure-server-actions
objective: Validate and secure every Server Action with authentication, authorization and a Zod schema, then revalidate the cache after the mutation.
minutes: 45
---

## A server function called from a form

A **Server Action** is an async function marked with `'use server'` that the client invokes as if it were local. Next.js exposes it through a **POST** request: the form works even before JavaScript loads (progressive enhancement).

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
  if (!session) throw new Error('Unauthorized');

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

## The four rules

1. **Authenticate inside the action.** The Next.js documentation warns about it: Server Functions are reachable with a direct POST, not only from your interface. Hiding a button protects nothing.
2. **Authorize the specific resource.** Being signed in is not enough: check that *this* user may touch *this* project. Otherwise you have an IDOR (broken access control, A01 in the OWASP Top 10:2025).
3. **Validate with a schema.** `FormData` comes from the client and can be tampered with. Use `safeParse` with explicit fields; never pass `Object.fromEntries(formData)` straight to the database (mass assignment: someone adds `role=admin`).
4. **Revalidate and redirect.** After mutating, call `updateTag` so the user sees their change, then `redirect` or return a success state.

## Useful errors for the form

With `useActionState` in a Client Component, the action returns per-field errors and the form shows them next to each input, with `aria-describedby` for screen readers. The `pending` state lets you disable the button while submitting.

:::callout[What you return is visible too]{type="warning"}
A Server Action's return value travels to the browser. Do not return the full database record if it includes internal fields; return only what the interface needs.
:::
