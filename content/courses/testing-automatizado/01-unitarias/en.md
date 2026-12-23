---
title: Unit tests with Vitest
slug: unit-tests-with-vitest
objective: Write unit tests with the Arrange, Act and Assert pattern that are deterministic and verify behavior.
minutes: 50
---

## The real-world situation

Andrés joined Cuentas Claras, a personal finance app, which had a suite of 900 tests and 92% coverage. Even so, three bugs in the installment calculation were released last quarter. Reviewing the tests, the reason was obvious: many had no meaningful `expect`, others mocked every internal function and a dozen failed on the 31st of each month because they depended on the real date.

The team had many tests but little protection. Every refactor broke dozens of tests even when behavior did not change, so nobody dared to refactor. And real bugs slipped through because nobody had tested the edge cases. Andrés did not need more tests, but better ones.

## The concept

### What a test is for

An automated test is code that checks other code. Its value is not coverage but being able to **change the system without fear**: if you refactor and the tests stay green, behavior is preserved. **Vitest** is the test framework of the Vite ecosystem: it runs TypeScript directly, is compatible with the Jest API and, since version 4, its stable **Browser Mode** tests components in a real browser.

### The AAA pattern

Each test has three parts: **arrange** the data, **act** by calling the code and **assert** the result.

```ts
import { describe, expect, it } from 'vitest';
import { applyCoupon } from './cart';

describe('applyCoupon', () => {
  it('takes 10% off with the WELCOME coupon', () => {
    // Arrange
    const cart = { total: 200 };
    // Act
    const result = applyCoupon(cart, 'WELCOME');
    // Assert
    expect(result.total).toBe(180);
  });
});
```

One test, **one behavior**, with a name that describes it as a sentence. If it fails, the name already says what broke.

### Properties of a good unit test

- **Fast:** milliseconds. No network, no real database and no waiting.
- **Deterministic:** always the same result. Time, random numbers and the network are sources of flakiness: control time with `vi.useFakeTimers()` and `vi.setSystemTime()`, and inject the random generator.
- **Isolated:** it does not depend on order or on state left by another test.
- **Behavior-focused:** it checks what the function returns or produces, not how it does it internally. That way it survives a refactor.

### Test doubles in moderation

`vi.fn()` creates a spy function and `vi.mock()` replaces a module. Use them at the system **boundaries** (payment gateway, email, clock), not on every internal function: a test full of *mocks* checks the implementation and breaks with every change.

### Edge cases and parameterized tests

Bugs live at the edges: zero, negatives, empty lists, the last day of the month, leap years or rounding. `it.each` lets you test many cases with the same structure without copying code:

```ts
it.each([
  [100, 0, 100],
  [100, 12, 88],
  [19.99, 15, 16.99],
])('applies to %d a discount of %d %%', (total, pct, expected) => {
  expect(applyDiscount(total, pct)).toBeCloseTo(expected, 2);
});
```

## Worked example

Andrés started with the tests that failed on the 31st. All of them called `new Date()` inside `nextDueDate`. The date was pinned with `vi.setSystemTime(new Date('2026-01-31'))` and explicit cases were added for February, leap years and 30-day months. One of them reproduced a real bug: the January installment moved to March 3 instead of February 28.

Next came the installment calculation tests. Fourteen *mocks* of internal functions were replaced with real calls, leaving a single double for the exchange-rate service. The tests went from checking "`roundAmount` was called twice" to checking "the installment for €1,000 over 12 months at 5% is €85.61".

Finally, Andrés reviewed the tests with no meaningful assertions. Coverage fell from 92% to 84%, but the next two bugs were caught in the *pull request*, not in production.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Using the real date and randomness | Tests that fail depending on the day | `vi.setSystemTime()` and injected generators |
| *Mocks* of every internal function | Tests that break on refactor | Doubles only at system boundaries |
| Several behaviors in one test | Failures that are hard to interpret | One test, one behavior, a clear name |
| Tests with no meaningful `expect` | High coverage without protection | Check observable results |
| Order-dependent tests | Failures when running in parallel | Each test arranges its own state |

## Professional judgment

A good test fails for one reason only: the behavior changed. If it fails when you rename a private function, it is coupled to the implementation. If it could never fail, it protects nothing.

Use coverage as a flashlight, not a goal: it helps find untested code, not prove quality. And when you find a bug, write the test that reproduces it first; that way it does not come back.

## Checklist

- [ ] Each test follows arrange, act and assert.
- [ ] The test name describes the behavior.
- [ ] I control time and randomness.
- [ ] Doubles only replace external boundaries.
- [ ] I test edge cases with `it.each`.
- [ ] Every fixed bug has a test that reproduces it.

:::callout[Key idea]{type="key"}
Good tests check observable behavior, are deterministic and only fail when something important changes. Coverage tells you where to look, not whether you are protected.
:::
