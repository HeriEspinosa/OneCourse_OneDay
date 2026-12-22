---
title: Utility types, keyof, and satisfies for contracts
slug: utility-types-contracts
objective: Compose API and form contracts using TypeScript utility types, keyof, and satisfies without duplication.
minutes: 50
---

## Real-world situation

In a full-stack user-management application, your core `User` entity carries 12 fields (`id`, `email`, `name`, `role`, `passwordHash`, `createdAt`, …). Your API also needs a creation payload (without `id` or `createdAt`), a partial `PATCH` update DTO, a public profile that never leaks `passwordHash`, and a permission map indexed by user role.

The previous team copy-pasted four nearly identical manual interfaces. When product added `'auditor'` to `role` and renamed `fullName` to `displayName`, two interfaces went stale and the build never flagged the drift until integration tests blew up. Professional TypeScript keeps **one single source of truth** (`User`) and composes every derived contract via **utility types**, `keyof`, and the **`satisfies`** operator.

## The concept

TypeScript ships a built-in library of **utility types** that derive synchronized contracts directly from a base type:

- **`Pick<T, Keys>`:** builds a subtype keeping **only** the listed properties (for example, `type UserPreview = Pick<User, 'id' | 'name'>`).
- **`Omit<T, Keys>`:** keeps every property of `T` **except** the excluded keys (handy for creation payloads like `type CreateUserInput = Omit<User, 'id' | 'createdAt' | 'passwordHash'>`).
- **`Partial<T>` and `Required<T>`:** make all top-level properties optional (ideal for `PATCH` or query filters) or required (ideal for resolved config defaults).
- **`Readonly<T>`:** marks every top-level property read-only to catch accidental mutations at compile time.
- **`Record<Keys, Value>`:** constructs an exhaustive dictionary keyed by `Keys` (for instance, `Record<Role, string[]>` forces you to define permissions for **every** role with zero omissions).
- **`ReturnType<typeof fn>` and `Parameters<typeof fn>`:** derive return or parameter types directly from an existing function instead of duplicating signatures.
- **`Extract<U, V>` and `Exclude<U, V>`:** filter union members cleanly (such as `type ActiveStatus = Exclude<Status, 'archived'>`).

Paired with these utilities, the **`satisfies`** operator (TypeScript 4.9+) validates that an object conforms to a contract (`Record<Role, string>`) **without widening** the precise literal types inferred by the compiler.

## Worked example

Here is how you compose every API contract from a single `User` source of truth and check a role-label lookup table with `satisfies`:

```ts
export type Role = 'admin' | 'editor' | 'viewer';

export interface User {
  readonly id: string;
  email: string;
  displayName: string;
  role: Role;
  passwordHash: string;
  createdAt: string;
}

// 1. Public profile: impossible to leak passwordHash accidentally
export type PublicUser = Omit<User, 'passwordHash'>;

// 2. Creation payload: server generates id and createdAt
export type CreateUserInput = Omit<User, 'id' | 'createdAt' | 'passwordHash'> & {
  password: string;
};

// 3. PATCH payload: strictly editable fields, all optional
export type UpdateUserInput = Partial<Pick<User, 'displayName' | 'role'>>;

// 4. Config map checked via satisfies:
//    - Fails immediately if a Role is missing or misspelled
//    - Preserves exact literal values ('Administrator', etc.) instead of widening to string
export const ROLE_LABELS = {
  admin: 'Administrator',
  editor: 'Editor',
  viewer: 'Viewer',
} as const satisfies Record<Role, string>;

// Type of ROLE_LABELS.admin stays the exact literal 'Administrator'
```

Watch what happens when product later adds `'auditor'` to `Role`: `ROLE_LABELS` immediately fails compilation pointing straight to the missing `auditor` entry, while `PublicUser`, `CreateUserInput`, and `UpdateUserInput` stay automatically synchronized without editing a single extra line. Equally valuable, deriving function outputs with `ReturnType<typeof fn>` or unwrapping promises with `Awaited<ReturnType<typeof asyncFn>>` eliminates hand-maintained response interfaces across services and frontend clients.

## Common mistakes and antipatterns

| Mistake | How to spot it | How to fix it |
| --- | --- | --- |
| Copy-pasting interfaces by hand (`User`, `UserDTO`, `UserForm`) | Renaming a field on `User` leaves form types compiling with the old key | Derive DTOs from one canonical entity via `Pick`, `Omit`, and `Partial` |
| Using `Omit<User, 'passwordHash'>` when you only need 2 of 20 fields | Adding a new secret field (`twoFactorSecret`) to `User` leaks it into `PublicUser` | Prefer **`Pick`** (allowlist) for public API responses and reserve **`Omit`** for near-complete copies |
| Annotating `const labels: Record<Role, string> = { ... }` and losing literal types | `labels.admin` widens to plain `string` and loses exact inference | Use `satisfies Record<Role, string>` (with `as const` when you want immutable literals) |
| Assuming `Readonly<T>` deep-freezes nested objects | Mutating `user.billing.plan = 'pro'` still compiles cleanly | Remember `Readonly<T>` is shallow; mark nested fields `readonly` or use a recursive helper |
| Exposing raw `Partial<User>` directly on a `PATCH` endpoint | Clients could attempt updating `id`, `createdAt`, or `passwordHash` | Narrow editable fields first with `Pick`: `Partial<Pick<User, 'displayName' | 'role'>>` |

## Professional judgment

For public API responses and view models, **favor allowlists (`Pick`) over denylists (`Omit`)**: if a teammate adds `ssn` or `refreshToken` to `User` six months from now, `Pick<User, 'id' | 'displayName' | 'role'>` will **never** expose that secret field accidentally, whereas an `Omit` would silently include it.

Likewise, resist stacking five utility types into an unreadable nested puzzle (`Partial<Omit<Required<Pick<...>>>>`). Whenever a derived type takes more than three seconds to parse, introduce a clear intermediate domain alias (`EditableUserFields`) or a dedicated interface. Clarity for the next engineer always beats type-level cleverness. Remember as well that utility types enforce compile-time discipline only: whenever derived DTOs cross an HTTP or webhook boundary, pair them with explicit runtime projection and validation so stripped fields never leak over the wire.

## Checklist

- [ ] Every entity has one source of truth, and DTOs are composed rather than manually duplicated.
- [ ] Public outputs use `Pick` (allowlist) and `PATCH` inputs use `Partial<Pick<...>>` to restrict editable fields.
- [ ] Lookup tables and permission maps use `Record<UnionKeys, Value>` to enforce exhaustiveness.
- [ ] `satisfies` validates config objects against contracts without widening literal inference.
- [ ] You account for `Partial` and `Readonly` being shallow (top-level only) and compile-time only.

:::callout[Key takeaway]{type="key"}
Utility types (`Pick`, `Omit`, `Partial`, `Record`) paired with **`satisfies`** keep DTOs and config maps locked to one single source of truth, eliminating schema drift and accidental field leaks.
:::
