---
title: Stable e2e tests with Playwright
slug: stable-e2e-tests-with-playwright
objective: Design e2e tests with accessible locators, retrying assertions and isolated data to eliminate flaky tests.
minutes: 50
---

## The real-world situation

Marcos leads quality at Ferretería Rayo, an online DIY store. The e2e suite had 240 tests, took 50 minutes and failed in one of every four deploys with no real bug behind it. The team had learned to press "retry" until it went green, so when a real bug broke payment with business cards, the test that caught it was dismissed as "the flaky one again".

Marcos reviewed the twenty tests that failed most. The same patterns showed up again and again: fixed waits of several seconds, selectors that depended on DOM position, every test sharing a single user and real calls to the test payment gateway, which was sometimes slow to respond. None of it was a Playwright problem; it was how the tests were written.

## The concept

### What only an e2e test catches

An **end-to-end** (e2e) test opens a real browser and walks through the application like a person: signs in, fills in a form and pays. It catches what unit tests cannot see: misconfigured routes, an API that changed format or a button covered by another element. These tests are slower and more expensive, so they are kept for the business **critical flows**.

**Playwright** drives Chromium, Firefox and WebKit with one API and produces traces (screenshots, network and DOM step by step) when something fails.

### Locators the way a person would use them

```ts
await page.getByLabel('Email').fill('ana@example.com');
await page.getByRole('button', { name: 'Create account' }).click();
await expect(page.getByRole('heading', { name: 'Welcome aboard' })).toBeVisible();
```

`getByRole`, `getByLabel` and `getByText` find elements by their **role and accessible name**. The test does not break if a CSS class changes and it also checks accessibility: if you cannot find the button by its role, a screen reader cannot either.

### Why e2e tests become flaky

| Cause | Solution |
|---|---|
| `waitForTimeout(3000)` "just in case" | Retrying assertions: `await expect(locator).toBeVisible()` waits on its own until it holds |
| Data shared between tests | Each test creates its own data (via API or *fixtures*) with unique identifiers |
| Order dependence | Each test starts with a fresh, clean browser context |
| Real external services (payments, email) | Vendor test environments, `page.route()` to mock responses or a local mail server such as Mailpit |
| Brittle selectors (`div > span:nth-child(3)`) | Role, label or, as a last resort, `data-testid` locators |

### Flaky does not mean "fails sometimes": it is a bug

A test that fails intermittently hides a real race or a test design problem. **Automatic retries** keep CI from blocking, but Playwright marks as *flaky* every test that only passes on retry: that mark is a to-do, not a pass.

Since version 1.56 (October 2025), Playwright includes AI agents that plan, generate and repair tests. They speed up the work, but their tests are reviewed like any other code: an agent that "repairs" a test by changing the assertion can hide a real bug.

## Worked example

Marcos started with the flakiest test, "add to cart", replacing `click('.btn-primary:nth-child(2)')` with `getByRole('button', { name: 'Add to cart' })` and the two-second wait with `await expect(counter).toHaveText('1')`. The test went from failing 18% of the time to zero failures in 500 consecutive runs.

Next came a *fixture* that creates a user through the API with a unique email and deletes it at the end. Tests could then run in parallel on four *workers*. The payment gateway was mocked with `page.route()` in every test except one, which runs nightly against the vendor test environment.

Finally, Marcos reviewed what should be e2e. The 60 discount combinations moved to unit tests of the calculation function; two discounted purchases stayed in e2e. The suite dropped to 90 tests and 12 minutes, and in a month there was no failure without a real bug behind it.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Fixed waits | Slow tests that still fail on a slower CI | Retrying assertions |
| Retrying until it passes | The team stops trusting the suite | Investigate every *flaky* test with the trace |
| One shared user | Clashes when running in parallel | Per-test data with unique identifiers |
| Testing every rule in e2e | Hour-long suites | Rules in unit tests, critical flows in e2e |
| Accepting AI-generated tests unreviewed | Weak assertions that hide bugs | Review them like any code |

## Professional judgment

An e2e suite is worth as much as the team's trust in it. If a failure does not mean "there is a bug", nobody will act when there is one. That is why stability comes before quantity: 40 reliable tests beat 400 ignored ones.

Place each check at the cheapest level that catches it. Use e2e to check that the pieces fit together in the flows that generate revenue, not to test every combination of rules.

## Checklist

- [ ] Locators use role, label or text.
- [ ] There are no fixed waits; I use retrying assertions.
- [ ] Each test creates and cleans up its own data.
- [ ] External services are mocked or use test environments.
- [ ] Every test marked *flaky* has an owner and a date.
- [ ] Only critical flows have e2e tests.

:::callout[Key idea]{type="key"}
Stable e2e tests use accessible locators, retrying assertions and isolated data. A flaky test is a bug to investigate, and a few reliable tests of critical flows protect more than hundreds nobody trusts.
:::
