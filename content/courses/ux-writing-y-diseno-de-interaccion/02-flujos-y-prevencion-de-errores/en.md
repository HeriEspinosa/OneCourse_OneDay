---
title: Flows, error prevention, and cognitive load
slug: flows-error-prevention-and-cognitive-load
objective: Design flows that prevent errors through progressive disclosure, smart defaults, and risk-calibrated confirmation.
minutes: 50
---

## The real-world situation

At PulseFlow, the form to create an integration has 18 fields on one screen and flags every field in red from the first keystroke. 41% of people who start it abandon it. In addition, every action asks for confirmation with "Are you sure?", even archiving a task. Last month, a customer deleted the production workspace by clicking "Confirm" out of habit: they had been accepting dialogs without reading them for months. Irene and Diego must redesign the flow to prevent errors, not just explain them.

## The concept

**Preventing beats explaining.** Nielsen's heuristic number 5 says it: a design that avoids the error is better than a good message afterwards. Don Norman distinguishes two kinds of error that need different defenses:

- **Slips:** the intention was right, but execution fails through habit, fatigue or controls placed too close together, like clicking `Delete` instead of `Archive`. They are prevented with visual separation, constraints and the option to **undo**.
- **Mistakes:** the person acts on a wrong mental model because the interface did not communicate the consequences, for example believing that pausing a plan deletes the history. They are prevented with clear structure, an impact preview and precise text.

**Cognitive load.** Every irrelevant option adds load and lengthens the decision, as Hick's law describes. Remove unnecessary optional fields, split long tasks into short steps and never ask for the same thing twice in a session (WCAG 2.2, criterion 3.3.7, redundant entry).

**Progressive disclosure.** Essential options, which cover most cases, come first, and advanced settings (CSV delimiters, webhook headers, time zones) sit in an expandable panel. The main path stays clean without taking control away from expert users. Critical controls are never buried several levels deep.

**Smart defaults.** Preselect the safest, most common and most beneficial option for the person: private visibility when creating a document, language from regional settings or consistent dates. A default that benefits the business at the user's expense is no longer smart: it is a dark pattern.

**Forgiving input.** Accept spaces or dashes in card and phone numbers and normalize them afterwards; disable impossible dates; and validate when leaving the field, not from the first keystroke. The rule is "reward early, punish late": confirm as soon as the input is correct and flag the error only when the person is done.

**Risk-calibrated confirmation.** Asking "Are you sure?" for everything creates **dialog fatigue**: people memorize the click and accept even catastrophic actions.

| Risk | Examples | Recommended pattern |
|---|---|---|
| Low, reversible | Archive, remove a tag, move a card | Run it and show an accessible notice with **Undo** for 5–10 seconds |
| Medium, affects others | Send a newsletter to 500 customers, publish changes | An impact summary beforehand or a short cancellation window |
| High, irreversible | Delete production, revoke an API key, transfer funds | Deliberate confirmation: explicit consequences, typing the resource name and the destructive button without initial focus |

For legal or financial actions, WCAG 2.2 (criterion 3.3.4) requires them to be reversible, checked or confirmed.

## Worked example

1. **Diagnosis.** Analytics shows that 70% of integrations use the default values in 14 of the 18 fields.
2. **Progressive disclosure.** The form drops to 4 essential fields and an "Advanced options" panel.
3. **Defaults and forgiving input.** The time zone comes from the account, the URL accepts leading and trailing spaces, and validation runs when leaving the field.
4. **Confirmations.** Archiving and moving now run with **Undo**. Deleting a workspace requires typing its name, shows "312 projects and 9 integrations will be deleted" and leaves focus on `Cancel`.
5. **Result.** Form abandonment drops from 41% to 17%, and in six months there is not a single accidental workspace deletion.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| All fields at once | Cognitive load and abandonment | Progressive disclosure |
| Validating from the first keystroke | It punishes too early | Validate on leaving the field |
| Strict formats | Avoidable errors | Accept and normalize |
| Confirming every action | Dialog fatigue | Undo for reversible actions |
| Weak confirmation for irreversible actions | Catastrophic deletions | Explicit consequences and typing the name |
| Defaults that favor the business | They break trust | The safest option for the person |

## Professional judgment

People who design flows with judgment aim for errors never to happen: they reduce options, order information, choose defaults with the person in mind and accept flexible input. They match friction to real risk: undo for reversible actions and deliberate confirmations only for irreversible ones, so every dialog that appears deserves to be read.

## Checklist

- [ ] Slips and mistakes are distinguished.
- [ ] The flow shows only the essentials at first.
- [ ] Advanced settings are one click away.
- [ ] Defaults are the safest for the person.
- [ ] Input accepts flexible formats.
- [ ] Validation happens on leaving the field.
- [ ] Reversible actions use undo, not confirmation.
- [ ] Irreversible actions require deliberate confirmation.

:::callout[Key idea]{type="key"}
Do not put a confirmation dialog where Undo solves the error. Save barriers for irreversible actions and for those with legal, financial or shared-data impact.
:::
