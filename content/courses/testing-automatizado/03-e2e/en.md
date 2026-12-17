---
title: Stable e2e tests with Playwright
slug: stable-e2e-tests-with-playwright
objective: Design e2e tests with accessible locators, retrying assertions and isolated data to eliminate flaky tests.
minutes: 45
---

## What only an e2e test catches

An **end-to-end** (e2e) test opens a real browser and walks through the application like a person: signs in, fills in a form, pays. It catches what unit tests miss: misconfigured routes, an API that changed its format, a button covered by another element. These tests are slower and costlier, so they are reserved for the business's **critical flows**.

**Playwright** drives Chromium, Firefox and WebKit with a single API and produces traces (screenshots, network and DOM step by step) when something fails.

## Locators the way a person would use them

```ts
await page.getByLabel('Email').fill('ana@example.com');
await page.getByRole('button', { name: 'Create account' }).click();
await expect(page.getByRole('heading', { name: 'Welcome, Ana' })).toBeVisible();
```

`getByRole`, `getByLabel` and `getByText` find elements by their **role and accessible name**. That way the test does not break if a CSS class changes, and it checks accessibility too: if you cannot find the button by its role, neither can a screen reader.

## Why e2e tests become flaky

| Cause | Fix |
|---|---|
| `waitForTimeout(3000)` "just in case" | Web assertions with retry: `await expect(locator).toBeVisible()` waits on its own until it holds |
| Data shared between tests | Each test creates its own data (through the API or fixtures) with unique identifiers |
| Order dependency | Each test starts with a new, clean browser context |
| Real external services (payments, email) | Provider test environments or a local mail server such as Mailpit |
| Fragile selectors (`div > span:nth-child(3)`) | Locators by role or label, with `data-testid` as a last resort |

## Flaky does not mean "fails sometimes": it is a bug

A test that fails intermittently hides a real race condition or a test design problem. **Automatic retries** keep CI from blocking, but if a test only passes on the second try it must be investigated with the trace, not ignored. A suite nobody trusts stops protecting the product.

:::callout[Few, but critical]{type="tip"}
A few e2e tests of the revenue-generating flows (sign-up, purchase, sign-in) are worth more than hundreds of e2e tests of details a unit test would cover better.
:::
