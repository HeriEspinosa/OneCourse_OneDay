---
title: Objects, destructuring, and safe cloning
slug: objects
objective: Model business data using JavaScript objects, destructuring, safe cloning, and optional chaining.
minutes: 50
---

## Real-world situation

In a B2B SaaS customer portal, your frontend receives a JSON account profile containing nested billing, address, and seat data. Two production bugs hit in the same afternoon: first, newly registered accounts crash the profile view with `TypeError: Cannot read properties of undefined (reading 'city')` because their `address` object does not exist yet; second, opening the edit modal and clicking Cancel still overwrites the active plan shown on the main screen because a developer wrote `const draft = account;` instead of cloning the object.

Both incidents come down to mastering **object references**, defensive property access, and safe cloning in JavaScript.

## The concept

A JavaScript **object** groups related domain data into key-value pairs (`{ id: 'acc_42', plan: 'pro', seats: 5 }`). Unlike primitives (`number`, `string`, `boolean`), which copy by value, **objects are passed and assigned by reference**: writing `const b = a` does not create a second object—it creates another alias pointing to the exact same memory address. That is also why declaring `const user = { name: 'Ana' }` prevents reassigning `user = {}`, yet still allows mutating `user.name`.

Modern JavaScript (ES2020–ES2026) gives you five essential tools to model and update objects safely:

1. **Destructuring with defaults and aliases:** pull out only the fields you need without repeating `user.` everywhere (`const { name, role = 'viewer', email: contactEmail } = user`).
2. **Optional chaining (`?.`) and nullish coalescing (`??`):** traverse nested fields without throwing a `TypeError` when an intermediate branch is `null` or `undefined`, and provide fallbacks only for `null`/`undefined` (preserving `0`, `false`, and `''`).
3. **Object spread (`{ ...base, seats: 10 }`):** creates a **brand-new object** copying top-level own enumerable properties and overriding only the fields that changed.
4. **Shallow vs. deep cloning (`structuredClone`):** `{ ...obj }` and `Object.assign({}, obj)` perform a **shallow copy**—nested objects like `obj.billing` still share the exact same reference. Whenever nested objects must be isolated completely, use **`structuredClone(obj)`** (built into all modern browsers and Node.js) or spread each modified nested level explicitly.
5. **Object inspection (`Object.keys`, `Object.values`, `Object.entries`, `Object.fromEntries`):** convert objects into arrays for safe transformation and rebuild them cleanly without prototype pitfalls.

## Worked example

Here is how you safely read a partially populated profile and construct an isolated editable draft without mutating the source account:

```js
const account = {
  id: 'acc_901',
  name: 'North Logistics',
  seats: 0,
  billing: {
    plan: 'starter',
    city: 'Austin',
  },
};

// 1. Safe access with ?. and ?? (seats = 0 is preserved, NOT turned into 1)
const city = account.billing?.city ?? 'No city';
const seats = account.seats ?? 1;              // 0
const vat = account.tax?.vatNumber ?? 'N/A';   // 'N/A' with zero TypeError

// 2. Destructuring with renaming and safe defaults
const { name: companyName, currency = 'USD' } = account;

// 3. Safe nested update without mutating account or account.billing
const upgraded = {
  ...account,
  billing: {
    ...account.billing,
    plan: 'pro',
  },
};

console.log(account.billing.plan);   // 'starter' (untouched)
console.log(upgraded.billing.plan);  // 'pro'

// 4. Full deep clone for an isolated editable form draft
const draft = structuredClone(account);
draft.billing.city = 'Denver';
console.log(account.billing.city);   // 'Austin' (completely isolated)
```

Notice the contrast between `account.seats || 1` (which mistakenly yields `1` because `0` is falsy) and `account.seats ?? 1` (which preserves `0` because `??` only falls back on `null` or `undefined`). Spreading `billing` inside `upgraded` likewise eliminates the classic shallow-copy leak, and calling `structuredClone(account)` gives modal forms an isolated deep draft that can be safely discarded if the user cancels.

## Common mistakes and antipatterns

| Mistake | How to spot it | How to fix it |
| --- | --- | --- |
| Assuming `const copy = user` duplicates the object | Editing `copy.plan` silently alters `user.plan` elsewhere in the UI | Create a new object with `{ ...user }` (or `structuredClone(user)` for deep trees) |
| Assuming `{ ...user }` isolates nested objects (`user.billing`) | Mutating `copy.billing.city` corrupts the original account | Spread nested branches (`billing: { ...user.billing }`) or use `structuredClone(user)` |
| Using `\|\|` instead of `??` for fallback values | Legitimate `0`, `false`, or `''` values get replaced by defaults | Always use `??` when you only want to handle `null` and `undefined` |
| Reading `user.address.city` without checking whether `address` exists | Crashes with `TypeError: Cannot read properties of undefined` on new accounts | Use optional chaining: `user.address?.city ?? 'N/A'` |
| Believing `const obj = {}` freezes its properties | Mutations slip past code review because `obj.plan = 'free'` succeeds | Remember `const` locks the binding only; use immutable updates or `Object.freeze` to protect data |

## Professional judgment

Treat every object passed into a function as **read-only**: return a fresh object rather than mutating caller state in place. At the same time, avoid calling `structuredClone` blindly inside tight loops—when you only update one known branch (`billing.plan`), targeted spread copying along that path is faster, clearer, and plays seamlessly with UI frameworks that check reference equality.

When you need to transform an object's dictionary entries (such as converting a map of prices `{ a: 10, b: 20 }`), pair `Object.entries()` with `.map()` and rebuild using `Object.fromEntries()`. Prefer those helpers and `Object.hasOwn(obj, key)` over `for...in`, which walks inherited prototype keys unless manually guarded.

## Checklist

- [ ] You distinguish copying a reference (`const b = a`) from creating a new object (`{ ...a }` or `structuredClone`).
- [ ] You explicitly clone every nested branch you modify rather than relying on a shallow top-level spread.
- [ ] You read optional nested fields with `?.` and set defaults with `??` so `0`, `false`, and `''` survive intact.
- [ ] You extract fields cleanly via destructuring with clear defaults and aliases.
- [ ] You iterate and check keys with `Object.keys`, `Object.entries`, and `Object.hasOwn` instead of raw `for...in`.

:::callout[Key takeaway]{type="key"}
JavaScript handles objects **by reference**: keep application state safe by reading with `?.` and `??`, extracting with destructuring, and cloning every level you modify.
:::
