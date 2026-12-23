---
title: Structured design critiques and edge-case specifications
slug: design-critiques-and-edge-cases
objective: Run goal-driven design critiques backed by evidence and specify edge cases for long text, errors, permissions, and slow loads.
minutes: 50
---

## The real-world situation

Cestia's team reviews the new delivery slot picker. In the critique meeting, the marketing director says the green "doesn't feel fresh," another designer proposes switching to a monthly calendar and an engineer redesigns the screen on the whiteboard. Inés, the designer, leaves with twenty contradictory comments and no decisions. Two weeks later, already in development, the questions nobody asked arrive: what if there are no slots left? What if the address is 80 characters long? What if payment fails after booking? Inés wants useful critiques and complete specifications.

## The concept

**Critique, not a vote on taste.** A design critique is a structured inspection to check whether a proposal meets a user and business goal within real constraints. Without rules, the loudest voice wins and the design fragments.

**Three explicit roles.** An effective 30-minute session separates:

- **Presenter:** in two minutes frames the problem, the user, the main metric or constraint, the fidelity stage and the specific questions where help is needed.
- **Critics:** first ask clarifying questions, then point out risks tied to goals, heuristics, accessibility or evidence. They do not give opinions on taste or redesign live.
- **Facilitator:** protects the time, parks out-of-scope ideas and redirects comments that impose a solution toward the underlying problem.

**Comment on the problem, do not prescribe the solution.**

- Prescriptive opinion: "I don't like that green button; I'd put a menu in the top right."
- Goal-based critique: "The goal is for customers to confirm the slot without errors, but 'cancel order' has the same visual weight as 'confirm.' How do we avoid accidental taps on a 360 px screen?"

The second form avoids defensiveness and leaves the solution with the designer.

**Critique by stage.** For a wireframe, discuss flow, hierarchy and comprehension. Before handing off to development, review contrast (WCAG 2.2 AA), keyboard focus order, focus not being hidden by sticky elements, and edge-case coverage.

**Mandatory edge cases.** Designing only the happy path pushes user experience decisions onto engineering mid-sprint. Every development-ready specification covers five dimensions:

| Dimension | What breaks in production | What to specify |
|---|---|---|
| Long text and languages | Long names and translations break buttons and tables | Truncation with accessible full text, line wrapping, limits |
| Data states | Empty screens, searches with no results, huge lists | A useful empty state, a single item, pagination |
| Errors and recovery | Generic messages that wipe what was typed | Cause and fix, keep the data, conflicts |
| Permissions and roles | Broken buttons, expired sessions that lose progress | Hide or disable with a reason, return to the flow after signing in |
| Slow loading | Layout shifts and double submissions | Skeletons with reserved height, button locked while submitting |

**Where the specification lives.** Next to the design, in the same place engineering inspects, with edge cases, copy and acceptance criteria. Never scattered across chat threads. Before development, a ten-minute review with engineering and product is worth it.

## Worked example

Inés redesigns the next critique and the specification.

1. **Framing.** "Goal: 90 % of customers choose a slot in under 30 seconds. Stage: clickable prototype. I need help with two things: clarity of full slots and the risk of accidental taps."
2. **Facilitation.** When marketing says the green "doesn't feel fresh," the facilitator asks which goal it puts at risk. None: it is parked for the brand review. The monthly calendar proposal is logged as out of scope: 95 % of orders are scheduled for the next three days.
3. **Useful critique.** An engineer points out that full slots are distinguished only by color, which fails for people with color blindness. The label "Full" is added.
4. **Edge cases.**
   - *Text:* addresses up to 80 characters wrap onto two lines.
   - *Data:* if no slots are left within three days, the first available slot is shown with an option to notify the customer.
   - *Errors:* if payment fails, the slot stays reserved for 10 minutes.
   - *Permissions:* if the session expires, the customer returns to the same step after signing in.
   - *Loading:* a skeleton with reserved height and the button locked while confirming.
5. **Final review.** Ten minutes with engineering and product confirm there are no open questions.

No new design questions arise in development, and the critique session takes 30 minutes instead of an hour.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Critique without framing | Scattered comments | Problem, goal and specific questions |
| Opinions on taste | Not tied to goals | Ask which goal they put at risk |
| Redesigning live | Takes ownership away from the designer | Point to the problem, not the solution |
| Critiquing finish on a wireframe | The important conversation is lost | Match the critique to the stage |
| Only the happy path | Engineering decides on the fly | Cover all five dimensions |
| Specification scattered in chats | Information gets lost | Next to the design, with acceptance criteria |

## Professional judgment

Designers with judgment frame each critique with a goal and specific questions, separate roles and turn opinions into risks tied to goals. They match the depth of critique to the design stage. Before handing off, they cover long text, data states, errors, permissions and slow loading, and document everything where engineering works.

## Checklist

- [ ] The critique starts with problem, goal and questions.
- [ ] There is a presenter, critics and a facilitator.
- [ ] Comments are tied to goals or evidence.
- [ ] Out-of-scope ideas are parked.
- [ ] The critique matches the fidelity stage.
- [ ] All five types of edge cases are specified.
- [ ] The specification sits next to the design.
- [ ] Engineering and product review it before development.

:::callout[Key idea]{type="key"}
A good critique discusses risks to the goal, not taste. And a design is ready for development only when it covers long text, empty states, errors, permissions and slow loading.
:::
