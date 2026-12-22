---
title: Secure, evaluated RAG
slug: secure-evaluated-rag
objective: Design a RAG assistant that answers only from cited, permitted sources, resists prompt injection, and is evaluated before release.
minutes: 55
---

## The real-world situation

You are the technical lead of the HR assistant at a bank with 8,000 employees. The assistant answers questions about vacation, remote work, and benefits from 1,200 internal documents. The 150-person pilot gets 82% of questions right, but it leaves three incidents: it cited the 2023 remote-work policy, which has been repealed; an operations employee obtained the technology department's salary bands; and the security team found a PDF with hidden text instructing the model to add an external link to its answers. The rollout to the whole workforce is scheduled for Monday.

## The concept

A model does not know your internal policies or what changed yesterday. **RAG** (Retrieval-Augmented Generation) solves this on every question in four phases:

1. **Ingest**: turn documents into chunks with metadata (source, version, effective date, and **permissions**), from controlled sources.
2. **Retrieve**: find the relevant chunks, combining lexical and semantic search, **filtered by what this person is allowed to see**, and rerank them.
3. **Generate**: ask the model to answer **only** from those chunks, to **cite** each one, and to say "not stated" if the answer is not there.
4. **Validate and log**: check that citations exist and are permitted, treat the output as untrusted, and keep traces for auditing.

The core idea: **the model is not a security boundary**. No sentence in the prompt fully prevents an injection or a leak; your code provides the guarantees. The OWASP Top 10 for LLM Applications, 2026 edition, sums up the risks that hit RAG the hardest:

| Risk (OWASP 2026) | What happens in RAG | Defense in code |
|---|---|---|
| **LLM01 Prompt Injection** | A retrieved document includes hidden instructions (indirect injection) | Controlled ingestion sources, content treated as data, and actions confirmed outside the model |
| **LLM02 Sensitive Information Disclosure** | The assistant cites a document the person should not see | A permission filter in retrieval, **before** calling the model |
| **LLM07 Misinformation** | Confident but false or outdated answers | Only current versions, mandatory citations, and "not stated" |
| **LLM09 Vector and Embedding Weaknesses** | The index mixes data from different areas or customers | Per-chunk permission metadata and isolated indexes when needed |
| **LLM10 Improper Output Handling** | The UI renders a link or external image that leaks data | Treat output as untrusted: a domain allowlist and no external images |

**Evaluation** happens before release and on every change: retrieval quality (did it bring the right chunk?), faithfulness (is the answer grounded in it?), citation validity, behavior on unanswerable questions, and resistance to known attacks.

## Worked example

**Step 1. Contain.** You postpone the rollout by a week and prioritize by severity: first the data leak, then misinformation, then the injection.

**Step 2. Permissions in retrieval.** Each chunk carries the groups allowed to see it, copied from the document management system at ingestion. The retrieval query filters by the authenticated employee's groups. Also, salary bands leave the index: the assistant does not need them.

**Step 3. Currency.** Each policy carries a version and an effective date; the index only holds the current version, and the ingestion pipeline runs every time HR publishes a change. Old versions stay in the legal archive, outside the index.

**Step 4. Indirect injection.** Only documents from the official repository, which has owners and review, are ingested. The UI shows no external images and only links to intranet domains.

**Step 5. Evaluate.** You prepare 300 real questions: 50 with no answer in the documents, 40 known attacks, and permission tests with users from five departments. You agree thresholds with HR and security: at least 90% correct answers, 100% valid citations, and zero leaks. Result: 92%, valid citations, and zero leaks.

**Step 6. Roll out gradually.** Two departments first for two weeks, monitoring ratings, unanswered questions, cost per conversation, and injection attempts, with a clear path to escalate to an HR person.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Trusting the prompt with confidentiality | The red team extracts data with indirect questions | Filter by permissions in retrieval |
| Indexing every version of a policy | Answers based on repealed rules | Effective-date metadata and an index with current versions only |
| Ingesting any document from shared folders | Hidden instruction text shows up in answers | Curated sources with owners and review |
| Rendering model output as is | External links or images in the UI | A domain allowlist and no remote images |
| Validating with "I tried five questions" | Incidents in the first week | An evaluation set with unanswerable cases and attacks |
| Turning off logs to "protect privacy" | Impossible to audit an incident | Log with minimization, limited retention, and restricted access |

## Professional judgment

- **RAG or long context.** If the corpus is small, rarely changes, and has no per-person permissions, sending it all in the window can be simpler. With thousands of documents, per-person permissions, and frequent updates, RAG is the sustainable option.
- **"Not stated" is a good answer.** Measure the rate of answers without a source: an assistant that never says "I don't know" is making things up.
- **Human escalation.** Sensitive topics (leave, conflicts, disciplinary matters) go to a person even if the assistant has the answer.
- **Content governance.** RAG quality depends on document quality: every source needs an owner and a review date.

## Checklist

- [ ] Every chunk has a source, version, effective date, and permissions, and only controlled sources are ingested.
- [ ] Retrieval filters by the person's permissions before calling the model.
- [ ] The model answers only from cited chunks and can say "not stated".
- [ ] Output is treated as untrusted: citations validated, links allowlisted, and no external images.
- [ ] There is an evaluation set with unanswerable questions, attacks, and permission tests, with agreed thresholds.
- [ ] The rollout is gradual and monitored, with escalation to people.

:::callout[Key idea]{type="key"}
Secure RAG does not trust the prompt: it filters by permissions before retrieving, indexes only current content from controlled sources, treats output as untrusted, and proves its quality with an evaluation before every release.
:::
