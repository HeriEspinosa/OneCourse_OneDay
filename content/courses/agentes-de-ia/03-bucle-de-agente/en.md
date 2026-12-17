---
title: The agent loop with safeguards
slug: the-agent-loop-with-safeguards
objective: Implement an agent loop with a tool allowlist, argument validation and a maximum step budget.
minutes: 50
---

## What an agent is

An **agent** is an LLM in a **loop**: it decides a step, uses a tool, observes the result and decides again, until the task is done. Unlike a fixed flow, the model itself chooses the path. That gives it flexibility for open-ended tasks (investigating a bug, filling a form with data from several systems) and also new risks: it can loop, overspend or take unwanted actions.

## Fixed flow before agent

The practical recommendation from people who build these systems is to start with the simplest thing that works:

1. **A single call** with good context and examples.
2. **Workflows** with steps defined in code (chaining calls, routing by request, running in parallel and combining).
3. **Agents** only when the steps cannot be foreseen and the benefit justifies the cost and the risk.

## The loop's safeguards

```js
for (let step = 0; step < MAX_STEPS; step++) {
  const action = await model.next(history);          // the model proposes
  if (action.type === 'final') return action.answer;  // done
  const tool = ALLOWED_TOOLS[action.name];            // allowlist
  const result = tool && isValid(action.args)         // validation
    ? await tool(...action.args)
    : { error: 'unknown_tool_or_invalid_args' };
  history.push(result);                               // observation
}
return { status: 'max_steps' };                        // budget exhausted
```

| Safeguard | What it prevents |
|---|---|
| **Tool allowlist** | The model inventing or using functions it should not |
| **Argument validation** | Errors and attacks through malformed arguments |
| **Step and cost budget** | Infinite loops and surprise bills (OWASP LLM10: unbounded consumption) |
| **Errors as observations** | A failure breaking everything: the model sees the error and corrects |
| **Human approval** | Irreversible actions without supervision (OWASP LLM06: excessive agency) |
| **Logging every step** | Being able to audit and debug what it did and why |

## Evaluating an agent

An agent is evaluated on **complete tasks**: did it finish?, with the right result?, in how many steps and at what cost?, did it try anything forbidden? It is measured with a fixed set of tasks rerun on every change of model, prompt or tools.

:::callout[The budget is part of the design]{type="tip"}
Decide up front how many steps, how much time and how much money the agent may spend per task. When it runs out, it stops and returns what it has or asks a person for help.
:::
