---
title: Testing strategy for mobile apps
slug: mobile-testing
objective: Design the testing strategy for a React Native app with Jest, React Native Testing Library, and Maestro end-to-end flows in continuous integration.
minutes: 55
---

## The real-world situation

You are the tech lead of a payments app with nine developers and a weekly release. Last quarter, **three checkout regressions reached production**. The end-to-end suite has 140 tests, takes 55 minutes, and fails randomly in one out of every three runs, so the team has learned to ignore a red CI. Leadership asks you to make CI a trustworthy signal again within a month, and to make sure checkout never breaks again without someone noticing before the release.

## The concept

A testing strategy spreads confidence across layers, and each layer answers a different question:

| Layer | Tool | What it proves | Cost |
|---|---|---|---|
| **Unit** | Jest | Pure logic is correct (calculations, rules, data transformation) | Milliseconds |
| **Component or integration** | Jest with the `jest-expo` preset and **React Native Testing Library** | A screen behaves correctly when a person interacts with it, with the network mocked at the edge | Seconds |
| **End-to-end** | **Maestro** (or Detox) on a real build | Critical flows work on a device with native code | Minutes |

Three principles guide the design:

1. **Test behavior, not implementation.** React Native Testing Library queries the screen the way a person would: by role, text, or accessible label (`getByRole('button', { name: 'Pay' })`). If you refactor internal state and the screen behaves the same, the test should not break. As a bonus, querying by role checks that the screen is accessible.
2. **Mock at the edge.** Mock the network with MSW (in Jest, `msw/node`) and native modules with the mocks from the `jest-expo` preset. Do not mock your own hooks or use cases: you would be testing the mock.
3. **Few end-to-end tests, critical and stable.** Every E2E flow is expensive and fragile. Reserve this layer for things that cost money when they break: sign-in, checkout, opening a notification.

A **flaky** test passes or fails without any code change. Its cost grows fast: if each of 30 flows fails randomly 2% of the time, the full suite only passes 0.98³⁰ ≈ **54.5%** of runs.

## Worked example

**Step 1. Pure logic with unit tests.** Functions that compute fees, deduplicate feeds, or decide retries are tested with case tables in Jest: dozens of tests in under a second.

**Step 2. The checkout screen with React Native Testing Library:**

```tsx
import { render, screen, userEvent } from '@testing-library/react-native';
import { http, HttpResponse } from 'msw';
import { server } from '@/test/msw-server';
import { CheckoutScreen } from '@/features/checkout/checkout-screen';

test('shows the bank decline and lets the user retry', async () => {
  server.use(
    http.post('*/payments', () =>
      HttpResponse.json({ code: 'card_declined' }, { status: 402 })),
  );
  const user = userEvent.setup();
  render(<CheckoutScreen orderId="48213" />);

  await user.press(screen.getByRole('button', { name: 'Pay $42.50' }));

  expect(await screen.findByText('Your bank declined the card')).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'Try again' })).toBeEnabled();
});
```

`findByText` waits for the message to appear after the mocked response; never use fixed waits. For navigation, `renderRouter` from `expo-router/testing-library` mounts an in-memory route tree and lets you check the current route with `toHavePathname`.

**Step 3. The critical flow with Maestro.** A flow is a readable YAML file that runs against a real build:

```yaml
appId: com.payments.app
---
- launchApp:
    clearState: true
- tapOn: "Sign in"
- inputText: "qa+checkout@example.com"
- tapOn:
    id: "login-submit"
- assertVisible: "My orders"
- tapOn: "Order 48213"
- tapOn: "Pay $42.50"
- assertVisible: "Payment confirmed"
```

`assertVisible` waits for the element to appear, so the flow does not depend on fixed pauses.

**Step 4. Reorganize CI.** You reduce the 140 E2E tests to 12 critical flows and move the rest to component tests. On every pull request, lint, typecheck, Jest (about 900 tests in 4 minutes), and 3 Maestro smoke flows run against the `preview` build. At night, all 12 flows run on two device profiles. Flaky tests move to a non-blocking quarantine with an owner and a fix date.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Testing implementation details | Tests break on refactors that do not change behavior | Query by role, text, or label and assert what the person sees |
| Snapshots hundreds of lines long | They change in every PR and get approved without reading | Explicit assertions about the behavior that matters |
| Mocking your own hooks or use cases | Tests pass and the app fails in production | Mock only the network (MSW) and native modules |
| Fixed waits (`sleep`) in E2E | Slow flows that fail on slower devices | Condition-based waits: `findBy*` in Jest, `assertVisible` in Maestro |
| Auto-retrying flaky tests | CI "passes" while the real failure is still there | Quarantine with an owner and a fix for the root cause |
| Everything in E2E | Hour-long suites nobody waits for | A pyramid: most tests at the unit and component layers |

## Professional judgment

- **Line coverage is an indicator, not a goal.** 90% coverage with weak assertions protects less than 60% focused on payments and authentication.
- **Maestro versus Detox.** Maestro treats the app as a black box, is written in YAML, and handles waits well, so the QA team can maintain it. Detox synchronizes with React Native from the inside and allows deeper tests in JavaScript, at the cost of more setup.
- **Real devices.** Also run the nightly flows on a mid-range Android phone and on the minimum iOS version you support; many regressions only show up there.
- **Manual exploration still matters.** Automated tests protect what you already know; before every major release, an exploratory testing session finds what nobody anticipated.

## Checklist

- [ ] Pure business logic has fast unit tests.
- [ ] Screens with logic are tested with React Native Testing Library, querying by role, text, or label.
- [ ] The network is mocked at the edge, and none of my own use cases are mocked.
- [ ] There are between 5 and 15 critical E2E flows, with no fixed waits.
- [ ] CI runs a smoke subset on every PR and the full suite at night.
- [ ] Flaky tests have a quarantine, an owner, and a fix date.

:::callout[Key idea]{type="key"}
A healthy testing strategy puts most of its confidence in fast tests of logic and of screens queried the way people use them, and keeps a few stable end-to-end flows for what must never break.
:::
