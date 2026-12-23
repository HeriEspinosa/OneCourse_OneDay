---
title: Product Backlog and refinement
slug: product-backlog-and-refinement
objective: Organize and refine the Product Backlog with small, valuable items and clear acceptance criteria, ready for a sprint.
minutes: 50
---

## The real-world situation

The Product Backlog of a management app for gyms has 340 items. Some have been there for two years, many are phrases like "improve the reports," and the first one on the list, "redesign the member app," is so big it would take three months. In every Sprint Planning, the team spends hours trying to understand what each item means, and half the sprint goes into asking the Product Owner for details nobody had clarified. In the end, sprints finish with half-done work, and the Product Goal has been lost from view.

## The concept

The **Product Backlog** is the emergent, ordered list of what is needed to improve the product. It is the single source of work for the Scrum Team, and its commitment is the **Product Goal**.

**Ordering, not just prioritizing.** The Product Owner orders items by considering value, risk, dependencies, the learning they bring and cost. Items at the top are more detailed and ready; those at the bottom may be just an idea.

**Refinement.** It is the ongoing activity of breaking down and further defining items so they become smaller and more precise: description, order and size are added. It is not an official Scrum event; the Developers who will do the work are responsible for sizing it, and the Product Owner may influence them by helping them understand the options. Many teams spend a little time on it every week.

**Common practices that are not part of Scrum**, but fit well:

- **User stories:** "As a [type of user], I want [action] so that [benefit]." They help center the item on who uses it and why.
- **Acceptance criteria:** verifiable conditions that define when the item does what it should, such as "if the payment fails, the member sees a message with the reason and can retry."
- **INVEST:** a ready item is usually Independent, Negotiable, Valuable, Estimable, Small and Testable.
- **Vertical slicing:** each part delivers value end to end (interface, logic and data), instead of splitting by technical layer.
- **Relative estimation**, such as story points: it is optional and serves to discuss size, not to measure people.

**Keeping the Product Backlog healthy** means removing what no longer adds value. An item that has not moved up in a year will probably never be done.

## Worked example

The Product Owner and the Developers spend two refinement sessions putting the Product Backlog in order:

1. **Product Goal:** "Members manage their classes and payments from the app without calling the front desk." Every item is evaluated against that goal.
2. **Cleanup:** they archive 190 items that have not moved in over a year and do not contribute to the goal. If they become important again, they will reappear.
3. **Vertical slicing** of "redesign the member app":
   - View the day's class schedule.
   - Book a spot in a class.
   - Cancel a booking up to two hours before.
   - Pay the monthly fee with a saved card.
4. **Acceptance criteria** for "book a spot": if the class is full, the member can join the waiting list; the booking appears in "My classes"; the front desk sees the booking in real time.
5. **Order:** "view schedule" and "book" come first, because they cause half the calls to the front desk.

At the next Sprint Planning, the team understands the items in minutes and finishes the sprint with two complete features in members' hands.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| A Product Backlog of hundreds of unreviewed items | Nobody knows what matters, and time is wasted | Archive what does not contribute to the Product Goal |
| Huge items at the top | They do not fit in a sprint and end up half-done | Split them into small, valuable parts |
| Splitting by technical layer | No part delivers value on its own | Split into vertical, end-to-end slices |
| Items with no acceptance criteria | What was missing is discovered at the end of the sprint | Define verifiable criteria during refinement |
| Using story points to compare people or teams | Estimates get inflated and lose their usefulness | Use estimation only to discuss and plan |
| Refining everything to the same level of detail | Effort is wasted on things that may never be done | Detail only what is close to entering a sprint |

## Professional judgment

A sound Product Owner treats the Product Backlog as a living instrument for reaching the Product Goal, not as an archive of requests. They order it by value, risk and learning, and they dare to remove what adds nothing. They refine continuously with the Developers, so what sits at the top is small, clear and testable. They prefer splitting into parts users can use soon, to learn sooner. And they keep the Product Backlog transparent to stakeholders, so anyone can see what comes next and why.

## Checklist

- [ ] The Product Backlog is ordered toward a known Product Goal.
- [ ] The items at the top are small, clear and fit in a sprint.
- [ ] Every upcoming item has verifiable acceptance criteria.
- [ ] We split work into vertical parts that deliver value end to end.
- [ ] We refine continuously with the Developers who will do the work.
- [ ] We regularly remove or archive what does not contribute to the goal.
- [ ] Estimation is for discussing and planning, not for measuring people.

:::callout[Key idea]{type="key"}
A good Product Backlog is short at the top, ordered toward the Product Goal and made of small, vertical items with clear acceptance criteria. Refine continuously and remove what adds nothing.
:::
