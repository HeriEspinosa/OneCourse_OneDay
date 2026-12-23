---
title: Accessibility audit and compliance
slug: accessibility-audit-and-compliance
objective: Plan an accessibility audit that combines automated and manual testing, prioritizes by impact and documents conformance.
minutes: 50
---

## The real-world situation

An online store that sells across the European Union receives a formal complaint: a blind customer cannot complete a purchase with her screen reader. The company has never audited its accessibility, has 400 pages, five development teams, and an editorial team that publishes every day. You have six weeks to respond, and you are asked for a plan that solves the underlying problem, not just the complaint.

## The concept

**The legal framework.** Accessibility is no longer just good practice:

- In the **European Union**, the **European Accessibility Act** (Directive 2019/882) has applied since 28 June 2025 to services such as e-commerce, banking, transport, and e-books. The reference technical standard is **EN 301 549**, whose version 4.1.1, published in September 2026, adopts WCAG 2.2 AA for the web; until it is officially cited, the previous version, based on WCAG 2.1, remains the legal reference.
- In the **United States**, the ADA rule for state and local governments requires WCAG 2.1 AA; in April 2026 its deadlines were extended to April 2027 and 2028, depending on the entity's size.
- Most public and private contracts require **WCAG 2.1 or 2.2 level AA**.

**What each kind of test detects:**

| Test | Detects | Does not detect |
|---|---|---|
| Automated (axe, Lighthouse, WAVE) | Missing `alt`, contrast, labels, invalid ARIA attributes | Whether the `alt` is right, whether the order makes sense, whether a component works |
| Manual keyboard testing | Focus traps, invisible focus, inaccessible controls | How elements are announced |
| Screen reader | Names, roles, states, and messages | Low vision or motor issues |
| With users | Real barriers to use and understanding | Nothing replaces this test |

Automated tools detect only part of the problems; a clean automated report does **not** prove conformance.

**Scope and method.** A serious audit defines the standard (WCAG 2.2 AA), the **critical journeys** (search, view a product, buy, manage the account), and a representative sample of pages and components. The W3C's WCAG-EM methodology describes this process.

**Prioritize by impact.** First, whatever **blocks** a critical journey; then by severity and number of people affected. Fixing the easy items first to show progress leaves people blocked.

**Fix at the source.** Most failures repeat because they come from shared components. Fixing the design system, documenting its accessible use, and adding automated tests in CI keeps them from coming back. Content counts too: the editorial team needs training and a content management system that asks, for example, for alt text.

**Declare and listen.** An **accessibility statement** reports the conformance level, the known issues with their remediation plan, and a channel to report barriers. Promising "100% accessible" is false and risky, and widgets that promise instant accessibility do not fix the code and often interfere with assistive technologies.

## Worked example

**Step 1. Scope.** WCAG 2.2 AA, five critical journeys, and 30 representative pages.

**Step 2. Evaluation.** An automated tool across all 400 pages, manual keyboard and screen reader testing on the journeys, and two sessions with people who use assistive technologies. 140 failures turn up.

**Step 3. Prioritize.** The payment selector, a `div` with no keyboard support, is fixed in two days; the customer can buy by the end of the first week.

**Step 4. Fix the cause.** Five design system components account for 60% of the failures. They are fixed, documented, and covered by accessibility tests in CI.

**Step 5. Declare.** The accessibility statement is published with the pending issues and their dates, and the customer gets a reply describing what was fixed.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Automated tests only | "Clean report" and real complaints | Add manual tests and tests with people |
| Instant accessibility widgets | Interference with screen readers | Fix the code |
| Prioritizing the easy items | Critical journeys still blocked | Prioritize by impact |
| Fixing page by page | Failures that come back | Fix the design system |
| Ignoring content | Images without `alt` every week | Training and controls in the CMS |
| Declaring "100% accessible" | Claims impossible to back up | An honest statement with a plan |

## Professional judgment

- **Accessibility is a process, not a project.** Every release can break or improve it.
- **Measure with real people.** Tools find symptoms; people find barriers.
- **Fix where the problem starts.** Components and processes, not just pages.
- **Be transparent.** Acknowledging what is pending builds more trust than promising perfection.

## Checklist

- [ ] The scope defines the standard, critical journeys, and a page sample.
- [ ] The evaluation combines automated tests, manual tests, and tests with users.
- [ ] Findings are prioritized by blocking and impact.
- [ ] Shared components are fixed and tested in CI.
- [ ] The editorial team has training and controls.
- [ ] There is an accessibility statement with a contact channel.

:::callout[Key idea]{type="key"}
Real conformance requires evaluating with tools, keyboards, screen readers, and people, prioritizing what blocks, fixing components and processes, and declaring transparently what is still missing. There are no one-line-of-code shortcuts.
:::
