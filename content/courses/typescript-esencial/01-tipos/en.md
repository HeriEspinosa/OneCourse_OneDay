---
title: Strict mode, inference, and baseline contracts
slug: types
objective: Configure strict mode and declare TypeScript contracts relying on type inference without using any.
minutes: 50
---

## Real-world situation

You inherit a billing service rushed from JavaScript into TypeScript. Its `tsconfig.json` has `"strict": false`, and several handlers sprinkle `: any` to silence compiler complaints. On Friday afternoon, a small backend change renames `invoice.customerEmail` to `invoice.contactEmail`: the project builds with zero warnings, deploys to production, and hundreds of receipt emails fail with `undefined`.

Senior engineers do not use TypeScript to add noisy boilerplate like `const count: number = 0`. They enable **strict mode**, let **type inference** handle local variables, and annotate only strategic boundaries—function parameters, public return types, and domain models—while keeping `any` completely out of the codebase.

## The concept

TypeScript is a **compile-time structural type system** that disappears completely when emitted to JavaScript (even when Node.js 22+ executes `.ts` directly via native type stripping, annotations are erased before runtime). Its real leverage begins once `"strict": true` is enabled in `tsconfig.json`, turning on a critical bundle of compiler flags:

- **`noImplicitAny`:** rejects parameters or variables that would silently degrade to `any`.
- **`strictNullChecks`:** separates `string` from `string | undefined` and `string | null`, forcing explicit checks before property access.
- **`strictFunctionTypes` and `strictBindCallApply`:** enforce accurate signatures on callbacks and function invocations.

In strict mode, four practical compiler rules guide everyday engineering:

1. **Smart inference (`const` vs. `let`):** `const status = 'active'` narrows to the **literal type** `'active'` (since it can never be reassigned), whereas `let retries = 0` widens to `number`. Skip redundant local annotations when inference is already exact.
2. **Always annotate function parameters:** TypeScript cannot infer standalone function inputs; annotate parameters explicitly and annotate return types on exported APIs so accidental contract changes fail at the source.
3. **`unknown` over `any`:** `any` turns off type checking everywhere it spreads. `unknown` represents "any value whose shape is not yet verified" and **forces** you to narrow it safely before use.
4. **Optional properties (`?`) and `readonly`:** `email?: string` means `string | undefined`, and `readonly id: string` prevents accidental reassignment at compile time.

## Worked example

Compare a strict configuration and clean billing contract against common weak-typing traps:

```ts
// tsconfig.json (recommended production baseline)
// {
//   "compilerOptions": {
//     "strict": true,
//     "noUncheckedIndexedAccess": true,
//     "exactOptionalPropertyTypes": true
//   }
// }

export interface InvoiceDraft {
  readonly id: string;
  subtotal: number;
  taxRate?: number; // effective type: number | undefined
}

// Explicit boundary types; clean inferred locals inside the body
export function calculateInvoiceTotal(draft: InvoiceDraft): number {
  const rate = draft.taxRate ?? 0.16; // inferred as number
  const total = draft.subtotal * (1 + rate); // inferred as number
  return Math.round(total * 100) / 100;
}

// Untrusted data always enters as unknown, never any
export function readExternalLabel(raw: unknown): string {
  if (typeof raw === 'string' && raw.trim().length > 0) {
    return raw.trim();
  }
  return 'Unlabeled';
}
```

Notice two high-value details: with `noUncheckedIndexedAccess: true`, indexing `items[0]` on a `string[]` yields `string | undefined` rather than `string`, catching empty-array crashes at compile time. Equally important, `calculateInvoiceTotal` only checks types during build—whenever data crosses from HTTP or `JSON.parse`, runtime validation (such as Zod or custom type guards) is still mandatory. Enabling `strict` early also ensures every IDE refactor across renamed fields updates call sites safely rather than silently leaving stale property reads behind.

## Common mistakes and antipatterns

| Mistake | How to spot it | How to fix it |
| --- | --- | --- |
| Leaving `"strict": false` during project setup or migration | `null` and `undefined` slip through builds and crash in production | Turn on `"strict": true` (plus `noUncheckedIndexedAccess: true`) from day one |
| Sprinkling `: any` or `as any` to silence compiler errors | Renaming a field breaks callers silently at runtime | Replace `any` with `unknown` + narrowing or an accurate domain type |
| Assuming TypeScript types validate live API JSON at runtime | Backend sends `amount: "50"` and your checkout concatenates strings | Remember types erase at compile time; validate external data at boundaries with Zod or type guards |
| Over-annotating trivial locals (`const total: number = 0`) | Clutters code and accidentally widens helpful literal types | Let inference handle local variables; annotate parameters, interfaces, and exported returns |
| Treating `prop?: string` as accepting `null` | Compiler rejects `null` assignment under `strictNullChecks` | Separate optional properties (`string \| undefined`) from explicitly nullable fields (`string \| null`) |

## Professional judgment

Follow the **"annotate boundaries, infer the internals"** discipline: declare explicit `interface` or `type` contracts for domain entities, DTOs, component props, and exported function signatures, then let type inference carry cleanly through internal expressions.

Keep a clear team convention between `interface` and `type`: prefer `interface` for extensible object contracts (services, repositories, entities) and `type` for unions, tuples, and composed aliases. On every greenfield repo, enable both `strict: true` and `noUncheckedIndexedAccess: true` before writing the first module—retrofitting them onto a mature codebase takes days, whereas starting strict prevents an entire class of production `TypeError` bugs for free. Pair that baseline with CI running `tsc --noEmit` on every pull request so type regressions never merge into main.

## Checklist

- [ ] `tsconfig.json` enables `"strict": true` (and ideally `noUncheckedIndexedAccess: true`).
- [ ] Zero implicit or explicit `any` types exist in production code.
- [ ] Public function parameters and contracts are annotated while trivial locals rely on inference.
- [ ] External inputs (`JSON.parse`, HTTP responses) enter as `unknown` and are validated at runtime.
- [ ] You distinguish optional fields (`?` → `T | undefined`) from explicitly nullable fields (`T | null`).

:::callout[Key takeaway]{type="key"}
Strict TypeScript safeguards contracts at compile time with zero runtime cost: **annotate boundaries, rely on type inference internally, and always choose `unknown` over `any`**.
:::
