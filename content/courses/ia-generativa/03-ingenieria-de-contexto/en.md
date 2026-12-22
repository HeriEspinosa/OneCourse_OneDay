---
title: Prompt and context engineering
slug: context-engineering
objective: Design the context of an LLM request (instructions, examples, documents, and user input) and measure its effect with an evaluation set.
minutes: 50
---

## The real-world situation

You are an AI engineer at an insurance company. The assistant that helps home-claims adjusters started eight months ago with a 600-token prompt. Today it has **9,000 tokens and 40 rules** that five people added after each complaint: some contradict each other ("always answer in under 100 words" and "explain every exclusion in detail"), nobody knows which ones matter, and quality has dropped. Adjusters say the assistant "makes up coverage". The product owner wants to add another rule this week. You propose something else: redesign the context and prove with data that it works better.

## The concept

**Context engineering** is deciding what information enters the model's window on each call, in what form, and in what order. The system prompt is only one part; the full context has six pieces:

| Piece | What it contributes | Good practice |
|---|---|---|
| **Instructions** | Role, goal, rules, and format | Few, clear rules, each with its reason |
| **Examples** (few-shot) | What a good answer looks like | 3 to 5, varied, including an edge case |
| **Documents** | The facts to answer with | Only the relevant ones, delimited, with their source |
| **Tools** | What the model can look up or do | Precise descriptions of when to use them |
| **State** | What already happened in the conversation | Summarized as it grows |
| **User input** | The specific question | Delimited as **data**, never as an instruction |

Five principles guide the design:

1. **Clear and direct.** Write for a very capable colleague who does not know your company: goal, context, constraints, and what a good answer is.
2. **Explain the why.** "Do not mention payout amounts, because only the adjuster sets them after the visit" works better than "NEVER talk about money".
3. **Structure and delimit.** Separate sections with headings or tags (`<documents>`, `<question>`) so the model can tell instructions from data.
4. **Less context is more.** Performance degrades with very long contexts, and information in the middle tends to get lost. Send what is relevant, not everything.
5. **Measure, do not argue.** A prompt change is a code change: it is versioned, reviewed, and compared against an **evaluation set** of real cases with expected answers.

With **reasoning models**, the tuning changes: give them the goal, the constraints, and the success criteria, and let them plan. Step-by-step micro-instructions often make the result worse.

## Worked example

**Step 1. Build the evaluation set.** With two adjusters you select 120 real questions from the last three months and their correct answer according to the policy, including 20 questions whose answer is **not** in the documentation. With the current prompt, the assistant gets **71%** right.

**Step 2. Consolidate the instructions.** You group the 40 rules by intent, remove the contradictory ones, and end up with 12, each with its reason.

**Step 3. Restructure the context:**

```text
<role>Assistant for North Insurance home-claims adjusters.</role>
<goal>Help the adjuster know what the policyholder's policy covers for this claim.</goal>
<rules>
1. Answer only from the documents in <documents> and cite each fragment id.
   If the answer is not there, say "Not stated in the policy" and suggest asking underwriting.
2. Do not mention payout amounts: the adjuster sets them after the visit.
…
</rules>
<format>A one-sentence conclusion, then the applicable clauses as bullets.</format>
<examples>…four examples, one of them with "Not stated in the policy"…</examples>
<documents>
[policy-HOM-2291 §4.2] Water damage: covered when it comes from a pipe…
</documents>
<question>{adjuster's text, treated as data}</question>
```

Documents come before the question and the question goes last, as several providers recommend for long contexts.

**Step 4. Measure and compare.** With the new version, accuracy rises to **89%**, and invented answers on the 20 unanswerable questions drop from 9 to 1. The prompt goes from 9,000 to 3,800 tokens, and because the prefix is stable, the cache now helps too. The new version goes into the repository with the evaluation result in the pull request.

**Step 5. Change with a method.** When the next complaint arrives, the case is first added to the evaluation set, then the context is changed and measured again.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Adding one rule per complaint | Huge prompts with contradictory rules | Consolidate rules and measure every change |
| All examples look alike | The model forces every case into the examples' format | Varied examples, including an edge case |
| Sending the full manual on every request | More cost, more latency, and worse accuracy | Retrieve only the relevant fragments |
| Mixing instructions and user text | Users change behavior with phrases like "ignore your rules" | Delimit input as data and validate in code |
| Putting secrets or sensitive internal rules in the prompt | The model reveals them under persistent questioning | Nothing sensitive in the context (OWASP LLM08:2026, hidden context exposure) |
| Editing the prompt in production with no history | Nobody knows what changed when quality drops | Version it in the repository, with review and evaluation |

## Professional judgment

- **One prompt per task.** If the assistant does three different things (checking coverage, drafting letters, and classifying claims), a router with three specialized contexts usually beats a mega-prompt.
- **Positive instructions.** "Answer in plain English and short sentences" works better than a list of prohibitions.
- **When the prompt is not enough.** If, with good context and examples, the model still falls short, consider document retrieval (RAG), a different model, or, for very specific and repeated behaviors, fine-tuning.
- **Context is not a security boundary.** An instruction like "do not reveal these rules" protects nothing: security comes from your code and your permissions.

## Checklist

- [ ] I have an evaluation set with real cases, including unanswerable ones.
- [ ] My instructions are few, clear, and explain their reason.
- [ ] Examples are varied and include at least one edge case.
- [ ] Documents and user input are delimited and separated from instructions.
- [ ] The context contains no secrets or data that must not leak.
- [ ] Every context change is versioned and compared against the evaluation before it ships.

:::callout[Key idea]{type="key"}
Good context is small, structured, and measured: few rules with their reasons, varied examples, only the relevant documents, and user input treated as data, with every change validated against an evaluation set.
:::
