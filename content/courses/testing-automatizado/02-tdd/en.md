---
title: Test-driven development (TDD)
slug: test-driven-development-tdd
objective: Implement a function from its tests following the red, green and refactor cycle.
minutes: 50
---

## Test first, code second

In **TDD** (*Test-Driven Development*) you write the test **before** the code. It looks backwards, but it changes the question: instead of "how do I program it?", you start with "what exactly must it do?". The tests become the executable specification.

## The cycle

1. **Red:** write a small test for a behavior that does not exist yet. Run it and check that it **fails** (if it passes without code, the test is useless).
2. **Green:** write the **minimum** code to make it pass. Do not get ahead of yourself.
3. **Refactor:** with everything green, improve names, remove duplication and simplify. The tests warn you if you break something.

Repeat with the next behavior. Each loop takes minutes.

## An example: parsing durations

We want `parseDuration('1h 30m')` → `90` minutes. The tests grow from simple to hard:

```ts
it('reads minutes only', () => expect(parseDuration('45m')).toBe(45));
it('reads hours and minutes', () => expect(parseDuration('1h 30m')).toBe(90));
it('ignores case and extra spaces', () => expect(parseDuration(' 1H 5M ')).toBe(65));
it('rejects unknown units', () => expect(parseDuration('5s')).toBeNull());
```

Look at the last ones: **edge cases** (empty input, unknown units, wrong order, decimals) are where production bugs live. TDD forces you to decide what happens with them before writing the first line.

## When it fits

TDD shines in business logic with clear rules: calculations, validations, data transformations or parsers like this one. To explore an interface or a throwaway prototype, testing afterwards is usually enough. What matters is the habit: **no bug fix without a test that reproduces it first**.

:::callout[The visible tests are your specification]{type="tip"}
In the practice you already have the tests written, as in TDD. Read them before coding: they define the exact format, when to return `null` and which inputs are valid.
:::
