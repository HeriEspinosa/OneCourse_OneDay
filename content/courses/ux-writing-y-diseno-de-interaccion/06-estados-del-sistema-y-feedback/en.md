---
title: System states, feedback, and microinteractions
slug: system-states-and-feedback
objective: Design loading, success, error, and empty states with timely, accessible feedback proportionate to the wait and the risk.
minutes: 50
---

## The real-world situation

At PulseFlow, clicking "Generate report" shows nothing for 12 seconds. People click again and create duplicate reports. Saving a task shows a notice that disappears after two seconds, too fast to read or to click "Undo." People using a screen reader cannot tell whether the save worked. And the main dashboard shows a spinner for 4 seconds while the rest of the page jumps as it loads. Irene and Diego want the product to always say what is happening.

## The concept

**Visibility of system status.** It is Nielsen's first heuristic: the system always informs people about what is going on, through appropriate feedback within a reasonable time. Without feedback, people repeat actions, give up or lose trust.

**Response time limits.** Nielsen summarizes three classic thresholds:

| Time | Perception | Feedback needed |
|---|---|---|
| Up to 0.1 s | Instant | None beyond the result |
| Up to 1 s | The delay is noticed, but the flow of thought is kept | A subtle change, such as the button in a "Saving…" state |
| Up to 10 s | The limit of attention | A progress indicator |
| Over 10 s | The person switches tasks | Progress with percentage or steps, estimated time and the ability to keep working |

**Loading indicators.**

- **Indeterminate** (a spinner or animated bar): for short waits of unknown length.
- **Determinate** (percentage or steps): for long waits; they reduce uncertainty.
- **Skeleton screens:** show the page structure while data arrives and stop content from jumping as it loads.
- **Background work:** for long processes, notify on completion and let people keep working.

**Optimistic UI.** For frequent actions that almost always succeed, such as marking a task done, show the result instantly and confirm with the server afterwards. If it fails, revert the change and explain what happened. It is not used for payments or irreversible actions.

**Screen states.** Every data component has at least five states to design: empty, loading, partial, error and ideal. Designing only the ideal state leaves people without an answer in the others.

**Accessible notices.**

- **WCAG 2.2, criterion 4.1.3 (status messages, level AA):** status messages that do not receive focus must be announced to screen readers. Use `role="status"` or `aria-live="polite"` for normal notices and `role="alert"` only for urgent ones.
- **Enough time:** a notice with an action, such as "Undo," must not disappear before it can be read and used; many guidelines suggest at least 5–10 seconds, or keeping it until the person dismisses it.
- **Reduced motion:** animations respect the `prefers-reduced-motion` preference.

**Microinteractions.** They are small moments with a single purpose: a toggle that switches, a button that confirms, a counter that updates. Their structure is trigger, rules, feedback and loops. Done well, they confirm the action without distracting; feedback animations usually last 100 to 300 ms.

**Buttons that prevent double submission.** While an action is processing, the button changes to "Generating…," is disabled or ignores new clicks, and the server uses idempotency keys so a retry does not duplicate the operation.

## Worked example

1. **Report.** "Generate report" changes to "Generating…" instantly, shows the steps ("Collecting data 2/4") and lets people keep working; when done, it notifies with a link. Diego adds an idempotency key. Duplicate reports disappear.
2. **Saving a task.** Optimistic UI: the task is marked instantly. The notice "Task saved · Undo" stays for 8 seconds, pauses on hover or focus and is announced with `role="status"`.
3. **Dashboard.** The spinner is replaced by a skeleton screen with the same structure; the page stops jumping as it loads.
4. **States.** Each dashboard widget gets its empty, error and partial-load design, with text and an action.
5. **Review.** With a screen reader and the reduced-motion preference turned on, every state is announced and animations are softened.

"Did it save?" tickets drop by 60%.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| No feedback after a click | Double submission and abandonment | An immediate state change |
| A spinner for long waits | Uncertainty | Determinate progress and background work |
| Notices that vanish after 2 s | They cannot be read or used | 5–10 s or manual dismissal |
| Unannounced notices | Inaccessible | `role="status"` or `aria-live` |
| Designing only the ideal state | Screens with no answer | Five states per component |
| Optimistic UI for payments | False results | Confirm first for critical actions |

## Professional judgment

People who design interactions with judgment make the system always speak: immediate feedback after every action, indicators proportionate to the wait, states designed for when something fails or is empty, and notices everyone can perceive and use in time. They use optimistic UI only where success is near-certain and reversible.

## Checklist

- [ ] Every action changes something visible within 0.1 s.
- [ ] Waits over 1 s have an indicator.
- [ ] Waits over 10 s show progress.
- [ ] Skeleton screens are used where content is slow.
- [ ] Every component has its five states designed.
- [ ] Status messages are announced (4.1.3).
- [ ] Notices with an action last long enough.
- [ ] Buttons prevent double submission.

:::callout[Key idea]{type="key"}
Interface silence reads as failure. Respond instantly, match the indicator to the length of the wait, design every state and make sure each notice can be perceived and used in time.
:::
