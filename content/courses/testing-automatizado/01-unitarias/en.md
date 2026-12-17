---
title: Unit tests with Vitest
slug: unit-tests-with-vitest
objective: Write unit tests with the Arrange, Act and Assert pattern that are deterministic and verify behavior.
minutes: 45
---

## What a test is for

An automated test is code that checks other code. Its value is not "having coverage" but being able to **change the system without fear**: if you refactor and the tests stay green, the behavior is preserved. **Vitest** is the testing framework of the Vite ecosystem; it runs TypeScript directly, is compatible with Jest's API and, since version 4, its stable **Browser Mode** tests components in a real browser.

## The AAA pattern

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

## Properties of a good unit test

- **Fast:** milliseconds. No network, no real database, no waiting.
- **Deterministic:** always the same result. Time, random numbers and the network are sources of instability: control time with `vi.useFakeTimers()` and `vi.setSystemTime()`, and inject the random generator.
- **Isolated:** it does not depend on the order or on state left by another test.
- **Behavior-focused:** it checks what the function returns or produces, not how it works inside. That way it survives a refactor.

## Test doubles, in moderation

`vi.fn()` creates a spy function and `vi.mock()` replaces a module. Use them at the system's **boundaries** (payment gateway, email, clock), not for every internal function: a test full of mocks checks the implementation and breaks with every change.

:::callout[Coverage is a hint, not a goal]{type="tip"}
100% coverage from tests without meaningful `expect`s protects nothing. Measure coverage to find untested areas and prioritize business logic and edge cases.
:::
