---
title: Discriminated unions and exhaustive never checks
slug: unions
objective: Model mutually exclusive variants with discriminated unions and exhaustive never checks.
minutes: 55
---

## Real-world situation

You are building the geometry and quoting engine for an architectural CAD application. The previous team modeled every shape inside one bloated interface packed with optional fields:

```ts
interface Shape {
  kind: string;
  radius?: number;
  width?: number;
  height?: number;
  base?: number;
}
```

That model allows impossible states—such as a circle with `base` and no `radius`—and forces defensive `if (shape.radius !== undefined)` checks everywhere. Worse still, when product adds a fourth shape (`trapezoid`) six months later, three helper functions silently miss the new branch and return `NaN` in production with zero compiler warnings. The idiomatic TypeScript solution is **discriminated unions** paired with **exhaustive `never` checks**.

## The concept

A **discriminated union** (also called a *tagged union*) combines two or more object types that share a common literal property—the **discriminant** (commonly `kind`, `type`, or `status`)—whose value uniquely identifies each variant:

```ts
type Shape =
  | { kind: 'circle'; radius: number }
  | { kind: 'rect'; width: number; height: number }
  | { kind: 'triangle'; base: number; height: number };
```

This single pattern unlocks two huge compiler guarantees:

1. **Make impossible states unrepresentable:** a `{ kind: 'circle' }` requires `radius: number` and forbids reading `width` or `base`. You no longer sprinkle `?` optional flags to paper over unrelated variants.
2. **Automatic narrowing and `never` exhaustiveness:** inside each `case` of a `switch (shape.kind)`, TypeScript narrows `shape` to that exact branch. Adding `const _exhaustive: never = shape;` (or calling an `assertNever(shape)` helper) in `default` **proves** at compile time that every variant is handled: the day someone adds `| { kind: 'trapezoid'; ... }` to `Shape`, every incomplete `switch` in the entire codebase immediately fails to compile, pointing straight to the missing lines.

The exact same pattern models async UI states (`idle | loading | success | error`), billing events (`paid | refunded | failed`), and result objects (`{ ok: true; data: T } | { ok: false; error: string }`).

## Worked example

Here is how you model `Shape` cleanly and compute areas rounded to two decimal places with a 100% exhaustive `never`-guarded `switch`:

```ts
type Shape =
  | { kind: 'circle'; radius: number }
  | { kind: 'rect'; width: number; height: number }
  | { kind: 'triangle'; base: number; height: number };

function assertNever(value: never): never {
  throw new Error(`Unhandled variant: ${JSON.stringify(value)}`);
}

function area(shape: Shape): number {
  let raw: number;

  switch (shape.kind) {
    case 'circle':
      // Here shape is narrowed strictly to { kind: 'circle'; radius: number }
      raw = Math.PI * shape.radius ** 2;
      break;
    case 'rect':
      // Here shape is narrowed strictly to { kind: 'rect'; width: number; height: number }
      raw = shape.width * shape.height;
      break;
    case 'triangle':
      // Here shape is narrowed strictly to { kind: 'triangle'; base: number; height: number }
      raw = (shape.base * shape.height) / 2;
      break;
    default:
      return assertNever(shape);
  }

  return Math.round(raw * 100) / 100;
}
```

Consider what this guarantees as your codebase grows: inside every `case`, autocomplete exposes only valid fields with zero optional-property checks; and if another engineer later extends `Shape` with `{ kind: 'ellipse'; rx: number; ry: number }`, `return assertNever(shape)` fails to compile immediately because `shape` is no longer `never`—it is `{ kind: 'ellipse'; ... }`. The compiler becomes your automated refactor checklist across every module consuming `Shape`, turning runtime regressions into immediate build-time errors before a pull request is even opened.

## Common mistakes and antipatterns

| Mistake | How to spot it | How to fix it |
| --- | --- | --- |
| Packing mutually exclusive variants into one bag of optional fields (`loading?: boolean; data?: T; error?: string`) | Code can accidentally construct `{ loading: true, error: 'fail', data: [...] }` at once | Replace with a discriminated union tagged by `status: 'loading' \| 'success' \| 'error'` |
| Typing the discriminant as `kind: string` instead of string literals (`'circle' \| 'rect'`) | TypeScript fails to narrow properties inside `switch` cases | Always type the discriminant with exact literal values (`'circle'`, `'rect'`, `'triangle'`) |
| Writing a silent fallback `default: return 0;` | Adding a new union variant compiles silently and returns `0` in production | Place `const _exhaustive: never = shape;` or `assertNever(shape)` in `default` |
| Using type assertions `(shape as Circle).radius` instead of branching on `kind` | Bypasses compiler protection and produces `NaN` when the runtime variant differs | Branch on `shape.kind` and let TypeScript narrow automatically |
| Naming the discriminant inconsistently across variants (`type` on one, `kind` on another) | `switch` cannot narrow variants and forces clunkier `in` checks | Use the exact same literal property name across every branch of the union |

## Professional judgment

Reach for discriminated unions whenever data takes on **mutually exclusive states or variants**: UI state machines, domain events, reducer actions, `{ ok: true } | { ok: false }` results, and payment methods (card, wire transfer, invoice).

Avoid duplicating ten shared fields across five union branches when variants share 95% of their attributes: factor out a clean common base (`interface BaseOrder { id: string; createdAt: string }`) and intersect it with a focused union for only the changing part (`type Order = BaseOrder & (PaidState | PendingState)`). That preserves strictness and exhaustiveness while keeping type definitions concise and readable. Whenever a union grows beyond six or seven variants, pairing it with an explicit `Record<Shape['kind'], Handler>` dispatch map can also keep business logic modular while retaining full compile-time coverage across every discriminant tag.

## Checklist

- [ ] You replaced optional-field bags that allowed impossible combinations with a discriminated union.
- [ ] Every variant shares the exact same discriminant property name with unique literal values.
- [ ] Every `switch` over the union includes a `default` branch enforcing exhaustiveness via `never`.
- [ ] No `as` type assertions appear inside branches; TypeScript narrows every field automatically.
- [ ] You verified that adding a new variant immediately flags any incomplete `switch` at compile time.

:::callout[Key takeaway]{type="key"}
A **discriminated union** makes invalid states impossible to construct, and an exhaustive **`never`** check turns the TypeScript compiler into an automatic safety net whenever your domain evolves.
:::
