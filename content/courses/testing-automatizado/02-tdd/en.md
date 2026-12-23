---
title: Test-driven development (TDD)
slug: test-driven-development-tdd
objective: Implement a function from its tests following the red, green and refactor cycle.
minutes: 50
---

## The real-world situation

Paula works at Jornada, a time-tracking app for consultancies. Users type how long they worked into a free-text field: "1h 30m", "45m", "2 h". The original parser was written in an afternoon and every month a new case broke it: "1h30m" without a space, "30m 1h" backwards or "1.5h" with decimals, which was stored as 5 hours.

Each fix repaired one case and broke another, because nobody knew which formats should be accepted. When Paula was asked to rebuild it, the starting point was a question the original code never answered: what exactly must this function do with every possible input?

## The concept

### Test first, code second

In **TDD** (*Test-Driven Development*) you write the test **before** the code. It looks backwards, but it changes the question: instead of "how do I code it?", you start with "what exactly must it do?". The tests become the executable specification.

### The cycle

1. **Red:** write a small test for a behavior that does not exist yet. Run it and check that it **fails**. If it passes without code, the test is useless.
2. **Green:** write the **minimum** code to make it pass, without getting ahead of yourself.
3. **Refactor:** with everything green, improve names, remove duplication and simplify. The tests warn you if you break something.

Repeat with the next behavior. Each loop takes minutes. The rhythm matters: small steps mean that when something fails, you know exactly what broke it.

### From simple to hard

Tests grow in a deliberate order: first the simplest case, then combinations and finally edge cases and errors.

```ts
it('reads minutes only', () => expect(parseDuration('45m')).toBe(45));
it('reads hours and minutes', () => expect(parseDuration('1h 30m')).toBe(90));
it('ignores case and extra spaces', () => expect(parseDuration(' 1H 5M ')).toBe(65));
it('rejects unknown units', () => expect(parseDuration('5s')).toBeNull());
```

**Edge cases** (empty input, unknown units, wrong order, decimals) are where production bugs live. TDD forces you to decide what happens with them before writing the first line.

### When it fits

TDD shines in logic with clear rules: calculations, validations, data transformations or parsers like this one. To explore an interface or a throwaway prototype, testing afterwards is often enough. The habit that is never negotiable is a different one: **no bug fix without a test that reproduces it first**.

## Worked example

Paula collected the real formats from the last year of entries and turned them into a list of decisions: hours and minutes are accepted in that order, with or without spaces, in upper or lower case. Decimals, unknown units, numbers without a unit and reversed order are rejected.

Paula started in red with `'45m' → 45` and solved it with a minimal regular expression, then continued with `'2h' → 120`, `'1h 30m' → 90` and `'1h30m' → 90`. With four green tests, the regular expression was refactored to be readable and the conversion to minutes was extracted.

Next came the cases that had caused incidents: `'1.5h'` had to return `null`, not 5 hours, and so did `'30m 1h'`. The decimals test failed in red, as expected, and forced a stricter expression. At the end there were fourteen tests documenting every decision. When support asked whether "90" without a unit was valid, the answer was in a named test: "rejects numbers without a unit".

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Writing several tests before passing the first | Big steps and failures that are hard to isolate | One red test at a time |
| Not seeing the test fail | Tests that would pass even without code | Always run in red before coding |
| Writing more code than needed in green | Unspecified, untested logic | The minimum; the next test will ask for more |
| Skipping refactoring | Code that works but nobody understands | Refactor every loop with everything green |
| Fixing a bug without a test | The bug returns in the next version | A test that reproduces it, then the fix |

## Professional judgment

TDD is not a religion; it is a design tool. Use it where the rules are clear and the cost of a bug is high. Where you are still discovering what to build, explore first and pin behavior down with tests as soon as it stabilizes.

Read tests as documentation: they should tell what the function does without opening the code. If a name does not explain the decision it protects, change it.

## Checklist

- [ ] I write a small test and watch it fail.
- [ ] I write the minimum code to pass it.
- [ ] I refactor with all tests green.
- [ ] I order tests from simple to edge cases.
- [ ] Every format decision has a clearly named test.
- [ ] Every bug found starts with a test that reproduces it.

:::callout[Key idea]{type="key"}
TDD turns decisions into tests before the code is written: red to specify, green with the minimum and refactor with a safety net. Edge cases are decided at the start, not when they arrive in production.
:::
