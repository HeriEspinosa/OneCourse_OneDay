---
title: Multi-agent orchestration
slug: multi-agent-orchestration
objective: Decide when to use a multi-agent system and design its orchestration, context sharing, and inter-agent communication.
minutes: 50
---

## The real-world situation

You are an AI architect at a consulting firm. Analysts ask an agent for reports like "compare pricing, plans, and positioning of 12 competitors in the payroll market". With a single agent, each report takes 40 minutes, fills the context with web pages, and leaves four competitors unanalyzed. At the same time, another team proposes turning the HR FAQ chatbot into "a system of five specialized agents". You are asked for a clear rule: when splitting the work across several agents pays off, and how to do it without multiplying cost and errors.

## The concept

A **multi-agent system** splits a task across several agents, each with its own context, tools, and instructions. The most common patterns are:

| Pattern | How it works | Fits |
|---|---|---|
| **Orchestrator and workers** | A lead agent plans, delegates subtasks to subagents in parallel, and synthesizes | Broad research, tasks that split into independent parts |
| **Handoff** | A triage agent passes the conversation to a specialist with a summary | Customer service with clearly separated areas |
| **Sequence** | Each agent transforms the previous one's output | Processes with fixed stages |
| **Generator and evaluator** | One produces and another critiques until a criterion is met | Tasks with clear quality criteria |

The main advantage is **parallelism and context isolation**: each subagent explores without filling the lead agent's window and returns only a summary. Cost multiplies too: the Anthropic team that built its multi-agent research system reported in 2025 that it used about **15 times more tokens** than a regular chat. So the rule is economic: the task's value has to justify that cost.

It works well when subtasks are **independent**, the information exceeds what fits in one context, and the task is valuable. It works poorly when agents must constantly share and modify the same state (for example, several agents editing the same code files) or when the task is simple.

To connect agents from **different systems or organizations** there is **A2A** (Agent2Agent), an open protocol launched by Google in 2025 and later contributed to the Linux Foundation. Each agent publishes an **Agent Card** with its capabilities, endpoint, and how to authenticate, and agents exchange tasks with states, messages, and artifacts over HTTP. The split with MCP is clear: **MCP connects an agent to tools and data; A2A connects agents to each other**.

The specific risks are in the OWASP Top 10 for Agentic Applications: **ASI07 Insecure Inter-Agent Communication** (trusting another agent without verification) and **ASI08 Cascading Failures** (one agent's error spreading through the whole system).

## Worked example

**Step 1. Decide.** The competitor report is parallelizable (each competitor is analyzed separately), exceeds one context, and is worth thousands to the client: multi-agent is justified. The FAQ chatbot is not: a single agent with good RAG is cheaper and more reliable.

**Step 2. Delegate precisely.** The orchestrator splits the 12 competitors into four groups of three and sends each subagent an explicit spec: goal, assigned competitors (and which ones are **not** theirs), allowed sources, a JSON output format (plan, monthly price, currency, source, and date), and a budget of 40 tool calls.

**Step 3. Validate before synthesizing.** The orchestrator validates each subagent's JSON: a result without a source or in a currency other than the one requested goes back to the subagent or is flagged as doubtful, instead of entering the report.

**Step 4. Observe.** Every agent and every tool call produces a trace span, so a wrong figure can be traced back to the subagent and the page that produced it.

**Result:** the report takes 9 minutes instead of 40, covers all 12 competitors, and costs about six times more in tokens, a cost the firm accepts given the deliverable's value.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Multi-agent for simple tasks | Multiplied cost with no quality gain | A single agent or a fixed workflow |
| Vague delegation ("research the market") | Subagents duplicate work or go out of scope | A spec with goal, boundaries, format, and budget |
| Several agents modifying the same state | Conflicts and inconsistent results | A single agent for tasks with shared state |
| Synthesizing without validating | One subagent's error reaches the final report | Structured outputs validated before use |
| Trusting another agent's responses | Injected instructions travel between agents | Treat its output as untrusted data and authenticate the sender |
| No budget per subagent | One subagent burns hours and money | Step, cost, and time limits per subagent |

## Professional judgment

- **Start with a single agent** and move to several when evaluation shows that context size or lack of parallelism is the bottleneck.
- **The orchestrator owns the result.** It must verify, not just paste summaries together.
- **A2A to cross boundaries.** Inside your system, a function call or a handoff is enough; A2A pays off when the other agent belongs to another team, vendor, or company.
- **Measure cost per completed task**, not per call: a more expensive multi-agent system can be cheaper if it gets it right the first time.

## Checklist

- [ ] I justified multi-agent by parallelism, context size, and task value.
- [ ] Each subagent gets a goal, boundaries, sources, format, and budget.
- [ ] Subagent outputs are structured and validated before synthesis.
- [ ] Other agents' responses are treated as untrusted data.
- [ ] There are traces per agent and per tool call.
- [ ] I measure quality and cost per completed task against the single-agent version.

:::callout[Key idea]{type="key"}
Multiple agents win when the work splits into independent, valuable parts: delegate with precise specs, validate before synthesizing, and treat other agents as untrusted sources.
:::
