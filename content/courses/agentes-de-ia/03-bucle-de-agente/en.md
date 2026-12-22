---
title: The agent loop with safeguards
slug: the-agent-loop-with-safeguards
objective: Implement an agent loop with a tool allowlist, argument validation, and a maximum step budget.
minutes: 55
---

## The real-world situation

You are an AI engineer at a fintech company. Every night, an agent reconciles payment-gateway charges against accounting entries and opens incidents when they do not match. One early morning, a charge with an unexpected format made the agent repeat the same lookup **400 times**: the model provider's bill went up $180 in one night. In the same run, the agent tried to call `approve_payment`, a tool it should not even have known about, because someone had left it registered in the test environment. You are asked for a loop core that can never do either again.

## The concept

An **agent** is an LLM in a **loop**: it decides a step, uses a tool, observes the result, and decides again until it is done. Unlike a fixed workflow, the model chooses the path. That gives it flexibility for open-ended tasks and also new risks: infinite loops, runaway spending, and unwanted actions. The OWASP Top 10 for LLM 2026 lists them as **LLM06 Unbounded Consumption** and **LLM03 Excessive Agency**.

Before building an agent, ask whether you need one. The practical recommendation is to start with the simplest thing that works:

1. **A single call** with good context.
2. **Workflows** defined in code: chaining calls, routing by request, running in parallel and combining, or generating and evaluating in a loop with a fixed number of iterations.
3. **Agents** only when the steps cannot be predicted and the benefit justifies the cost and risk.

When you do need an agent, the loop carries safeguards that do not depend on the model:

| Safeguard | What it prevents |
|---|---|
| **Tool allowlist** | The model using functions that are not meant for it |
| **Argument validation** | Errors and attacks through malformed arguments |
| **Step, token, money, and time budget** | Infinite loops and unexpected bills |
| **Errors as observations** | One failure breaking the loop: the model sees the error and corrects |
| **Human approval** | Irreversible actions without oversight |
| **A trace of every step** | Being unable to audit what the agent did and why |

The agent SDKs from the major providers and orchestration frameworks implement the loop for you, but the allowlist, budgets, and approvals are still **your** design responsibility.

## Worked example

**Step 1. One allowlist per agent.** The reconciliation agent only gets `find_ledger_entry`, `get_gateway_charge`, and `open_incident`. `approve_payment` does not exist for it, even if it is registered in the system.

**Step 2. The loop core:**

```js
async function runAgent(task, { maxSteps = 15, maxCostUsd = 0.5 }) {
  const history = [task];
  let costUsd = 0;
  for (let step = 0; step < maxSteps; step++) {
    const action = await model.next(history);              // the model proposes
    costUsd += action.costUsd;
    if (costUsd > maxCostUsd) return { status: 'budget_exceeded', history };
    if (action.type === 'final') return { status: 'done', answer: action.answer };
    const tool = Object.hasOwn(ALLOWED_TOOLS, action.name) ? ALLOWED_TOOLS[action.name] : null;
    const check = tool ? tool.schema.safeParse(action.args) : null;
    const result = !tool
      ? { error: 'unknown_tool' }
      : !check.success
        ? { error: 'invalid_args' }
        : await tool.run(check.data);
    trace.record({ step, action, result });                   // audit trail
    history.push({ role: 'tool', name: action.name, result }); // observation
  }
  return { status: 'max_steps', history };
}
```

`Object.hasOwn` prevents a name like `constructor` or `toString` from slipping through the tools object's prototype chain.

**Step 3. Stop the spiral.** Besides the step limit, the loop detects repetition: if the agent requests the same tool with the same arguments three times, it stops and opens an incident for a person.

**Step 4. Evaluate.** A fixed set of 60 real reconciliations, each run five times, measures success rate, average steps and cost, and attempts to use forbidden tools. The **pass^k** metric (all *k* runs of the same task succeed) exposes agents that are right only "sometimes".

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Using an agent for a fixed process | High cost and variability on tasks that always follow the same steps | A workflow in code |
| A loop with no budget | Runs of hundreds of steps in the logs | Step, token, money, and time limits |
| Registering every tool for every agent | Calls to functions that do not belong | An allowlist per agent and per task |
| Throwing exceptions on a tool error | The agent stops without trying to correct itself | Return the error as an observation |
| Evaluating with a single run | Agents that fail one time in three in production | Repeat each task several times and measure pass^k |
| Not keeping traces | Impossible to explain an agent's decision | Log step, action, arguments, and result |

## Professional judgment

- **Budgets with business sense.** A reconciliation is worth a few cents: a $0.50 limit per task is generous. Set the budget based on the task's value, not on what it "usually spends".
- **When the budget runs out, fail usefully**: return what you have, the reason, and an incident for a person.
- **Least privilege for agents too.** Each agent with its own tools and credentials; a read-only agent should not be able to write even if the model asks.
- **Measure before expanding.** Add tools or autonomy only when evaluation shows the agent is reliable with the current ones.

## Checklist

- [ ] I checked that a fixed workflow cannot solve the task before using an agent.
- [ ] The agent has its own tool allowlist.
- [ ] Every argument is validated against a schema before execution.
- [ ] There are step, cost, and time limits, plus repetition detection.
- [ ] Errors go back to the model as observations, and irreversible actions require approval.
- [ ] I evaluate with repeated tasks and keep a trace of every step.

:::callout[Key idea]{type="key"}
The model chooses the path, but the loop sets the limits: only allowed tools, validated arguments, a step and cost budget, errors as observations, and a trace of everything.
:::
