---
title: Context and memory in long-running agents
slug: context-and-memory-in-agents
objective: Implement context management for a long-running agent by clearing old results, dropping history, and protecting key information.
minutes: 55
---

## The real-world situation

You are an AI engineer at a software-as-a-service company. The diagnostics agent investigates incidents by reading logs, metrics, and deployments; a typical investigation lasts two hours and makes about **180 tool calls**. Around call 60, the 200,000-token window fills up with log output, quality plummets, and the agent **re-checks hypotheses it had already ruled out**. Sometimes it even forgets the original goal. The SRE team asks you to make the agent handle long investigations without losing the thread or blowing up the cost.

## The concept

A model's context is a finite resource and, on top of that, it **degrades**: with very long contexts, the model pays less attention to what sits in the middle. **Context engineering for agents** decides what stays, what gets summarized, and what is stored outside the window. The most common techniques:

| Technique | What it does | When to use it |
|---|---|---|
| **Tool-result clearing** | Replaces old outputs with a short placeholder ("result removed") | Large outputs that have already served their purpose |
| **Compaction** | Summarizes old history into a structured summary and keeps recent turns | Long conversations with decisions to remember |
| **External notes** | The agent writes hypotheses, decisions, and to-dos to a file or database and rereads them | Tasks lasting hours or several sessions |
| **Subagents** | A helper agent explores with its own context and returns a condensed summary | Broad explorations that would clutter the main context |
| **Just-in-time loading** | Identifiers or paths are kept, and content is loaded only when needed | Large documents, files, and logs |
| **Progressive disclosure of capabilities** | The agent sees only each capability's name and description and loads full instructions when using it | Agents with many available skills |

Some information must **never** leave the context: the system prompt, the task goal, decisions marked as important, and the last message. Everything else is managed by age and size.

**Long-term memory** (a user's preferences, facts learned across sessions) is something else: persistent data the agent reads and writes. That makes it an attack target: the OWASP Top 10 for Agentic Applications lists it as **ASI06 Memory & Context Poisoning**. Whatever is written to memory is validated, isolated per user, and tagged with its provenance.

## Worked example

**Step 1. Set thresholds.** With a 200,000-token window, management kicks in at 70% usage (140,000 tokens) to leave room for output and reasoning.

**Step 2. Mark what is protected.** The system prompt, the message with the goal (pinned), and the last message are never touched.

**Step 3. Clear the cheap things first.** Old tool results are replaced with a placeholder of about 20 tokens, oldest first, keeping the two most recent results, which the model is probably still using. Each clearing is reversible: the agent can call the tool again if it needs to.

**Step 4. Drop only if that is not enough.** If, after clearing, it is still over budget, the oldest unprotected messages are dropped until it fits. Before dropping, a summary of decisions is written to `NOTES.md`.

**Step 5. Report.** The function returns what was cleared, what was dropped, the final token count, and whether it fits. If even the protected messages do not fit, it says so (`fits: false`) instead of breaking the goal.

In the practice you will implement this algorithm as a pure function. With it, the diagnostics agent keeps the cost per investigation stable and stops repeating checks, because decisions live in its notes.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Blindly trimming history from the start | The agent forgets its goal or the system prompt | Protect the system prompt, the goal, and pinned decisions |
| Summarizing everything on every turn | Extra cost and loss of recent detail | Compact only past a threshold and keep recent turns |
| Clearing the latest tool result | The agent repeats the same call | Keep the most recent results |
| Separating a tool call from its result | Format errors or incoherent reasoning | Clear or drop the call and its result as one unit |
| Writing everything the model says to memory | Malicious instructions persist across sessions | Validate, isolate per user, and record provenance |
| Using subagents for small tasks | Multiplied cost with no gain | Subagents only for broad, independent explorations |

## Professional judgment

- **Start with what is reversible.** Clearing tool results loses little information because the calls can be repeated; summarizing and dropping lose more.
- **Notes before magic memory.** A structured notes file (hypotheses, ruled-out options, to-dos) is auditable and easy to debug.
- **Persistent memory is personal data.** Apply retention, the right to erasure, and access control as with any other data.
- **Measure the effect.** Compare success rate, steps, and cost on long tasks with and without each technique; some improve cost and hurt quality.

## Checklist

- [ ] Context management triggers at a threshold that leaves room for output.
- [ ] The system prompt, the goal, and the last message are protected.
- [ ] I clear old tool results before dropping messages.
- [ ] Important decisions are saved to notes before history is dropped.
- [ ] Persistent memory is validated, isolated per user, and records its provenance.
- [ ] I measure success, steps, and cost on long tasks before and after each change.

:::callout[Key idea]{type="key"}
An agent's context is a budget: protect what is essential, clear what can be recovered first, drop only what is old, and store outside the window whatever must survive.
:::
