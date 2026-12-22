---
title: Reasoning models
slug: reasoning-models
objective: Decide when to use a reasoning model and at what effort based on the quality, cost, and latency measured for each task.
minutes: 55
---

## The real-world situation

Your financial software company uses LLMs in four features: classifying support tickets, extracting invoice data, reconciling accounts that do not balance, and proposing fixes when code tests fail. The CTO has seen that a new reasoning model tops every public leaderboard and wants to migrate all four features this week, at maximum effort. They ask for your opinion before signing off on the change.

## The concept

**Inference-time compute.** A reasoning model generates an internal chain of reasoning (*reasoning tokens*) before answering: it frames the problem, tries paths, checks results, and corrects mistakes. It is trained with **reinforcement learning from verifiable rewards**: in math, code, or logic, the reward depends on whether the answer is correct or the tests pass, and the model learns strategies that achieve it.

**The price of thinking.** Reasoning tokens are billed as **output** and add **latency**, even though the user does not see them. Providers offer controls such as **reasoning effort** (low, medium, high), a reasoning **token budget**, or an **adaptive** mode where the model decides how much to think. Important: in many APIs, the maximum token limit includes reasoning. If the limit is short, the model can use it all up thinking and return an empty or truncated answer.

**When it pays off:**

| Task | Reasoning? |
|---|---|
| Multi-step problems with a checkable answer (calculations, reconciliations, planning) | Yes, at the effort evaluation shows |
| Code: debugging, fixing, refactoring | Yes, ideally with tests as the verifier |
| Agents with many tools and chained decisions | Often |
| Classifying, extracting, converting formats, simple chat | No: a standard model is just as good, faster, and cheaper |

**Other ways to spend compute at inference.** **Self-consistency:** generate several answers and keep the majority one. **Best of n with a verifier:** generate several candidates and pick the one that passes an automatic check, such as the tests. To measure reliability, distinguish **pass@k** (at least one success in `k` attempts) from **pass^k** (all `k` attempts succeed).

**How to ask.** With these models, it works better to give the **goal**, the **constraints**, and the **success criteria** than to dictate every step. Asking it to "think step by step" is redundant.

**Reasoning is not a reliable explanation.** The reasoning text may not reflect how the answer was actually reached. It is useful for debugging, but not as a justification to users or as audit evidence.

## Worked example

**Step 1. Evaluate per task.** With each feature's evaluation set:

| Task | Standard model | Reasoning, high effort |
|---|---|---|
| Classify tickets | 96% · 0.4 s | 96% · 7 s |
| Extract invoices | 97% · 1.1 s | 97% · 9 s |
| Reconcile accounts (12 steps) | 58% · 3 s | 89% · 25 s |
| Fix failing tests | 41% · 6 s | 78% · 40 s |

**Step 2. Compute the cost of reasoning.** A reconciliation produces 300 visible tokens and 4,000 reasoning tokens. With output at $15 per million: `4,300 × 15 ÷ 10⁶ = $0.0645`, versus `300 × 15 ÷ 10⁶ = $0.0045` without reasoning. That is **14 times more** on output, justified only where quality really goes up.

**Step 3. Decide.** Classification and extraction stay on the standard model. Reconciliation moves to the reasoning model at **medium** effort, which reaches 87% in evaluation with half the tokens of high effort. Code fixes use high effort and generate three candidates: the tests pick the right one.

**Step 4. Configure safely.** The token limit covers both reasoning and the answer, and the rate of answers cut off by the limit is monitored. There is a timeout with a progress message for the user.

**Step 5. Explain with evidence.** Each reconciliation returns the matched entries and the differences found, which can be checked. Internal reasoning is logged for debugging only.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Using reasoning everywhere | Cost and latency soar on simple tasks with no gain | Route per task based on evaluation |
| A token limit that does not cover reasoning | Empty or truncated answers | Separate limit and budget; monitor limit cutoffs |
| Prompts that dictate every step | Worse results than with a clear goal | Goal, constraints, and success criteria |
| Showing reasoning as the explanation | Justifications that do not match the answer | An explanation based on checkable evidence |
| Evaluating with a single attempt | Results that change between runs | Several runs, and measure pass^k |
| Choosing a model from a public leaderboard | No improvement on your cases | Your own per-task evaluation |

## Professional judgment

- **Reasoning is a tool, not a default model.** You pay for it in cost and latency, and it only pays off where evaluation shows the gain.
- **Tune effort with data.** Medium effort often delivers almost the same quality as high at half the cost.
- **Combine it with verifiers.** Tests, accounting balances, or schema validation turn extra compute into measurable reliability.
- **Design the experience for waiting.** Answers that take tens of seconds need visible progress or background processing.

## Checklist

- [ ] I evaluated quality, cost, and latency per task with and without reasoning.
- [ ] I only use reasoning where the gain justifies it.
- [ ] I tuned effort based on evaluation, not at maximum by default.
- [ ] The token limit covers reasoning and answer, and I monitor cutoffs.
- [ ] I use automatic verifiers where they exist.
- [ ] I do not present internal reasoning as an explanation or as evidence.

:::callout[Key idea]{type="key"}
A reasoning model trades tokens, time, and money for quality on multi-step problems. Use it where evaluation proves it, tune its effort, back it with verifiers, and do not mistake its internal reasoning for an explanation.
:::
