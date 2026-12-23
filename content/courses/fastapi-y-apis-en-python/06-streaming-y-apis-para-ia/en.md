---
title: Streaming and AI APIs
slug: streaming-and-ai-apis
objective: Design streaming endpoints with Server-Sent Events for AI responses, controlling timeouts, disconnections, costs and observability.
minutes: 50
---

## The real-world situation

An HR software company adds an assistant to its product that answers questions about collective agreements and payroll using a language model. The first version is a `POST /ask` that waits for the model's full answer, between 15 and 40 seconds, and returns it all at once. Users think the app has frozen and press the button several times, which multiplies the cost. The load balancer cuts requests at 30 seconds. When someone closes the tab, the server keeps generating, and paying for, the answer to the end. And at the end of the month, the model provider's bill triples the budget, with nobody knowing which customers generated it.

## The concept

**Why streaming.** Language models generate text bit by bit. Sending it as it is produced cuts the **time to first chunk** from tens of seconds to under one, even though the total time is the same.

| Option | Direction | When to use it |
|---|---|---|
| **Server-Sent Events (SSE)** | Server → client, over HTTP | AI responses, notifications, progress |
| **JSON Lines** | Server → client, one JSON object per line | Large exports, service-to-service integration |
| **WebSocket** | Bidirectional | Real-time chat with messages both ways, collaboration |
| **Polling** | The client asks periodically | Long background tasks with state in a queue |

FastAPI supports streaming JSON Lines and binary data with `yield` since version 0.134, and native Server-Sent Events since 0.135, in the `fastapi.sse` module. SSE runs over plain HTTP, passes through proxies, and the browser reconnects on its own with `EventSource`.

**What to control in an AI endpoint:**

- **Timeouts:** a maximum time to first chunk and a total one; proxies must allow long connections and not buffer the response (in Nginx, `X-Accel-Buffering: no`).
- **Disconnections:** if the client leaves, **cancel** the generation so you do not pay for tokens nobody will read; in Starlette, check with `await request.is_disconnected()`.
- **Heartbeats:** a periodic comment (`: ping`) keeps intermediaries from closing the connection for inactivity.
- **Retries and idempotency:** an idempotency key prevents generating the same answer twice if the user presses again.
- **Costs:** token limits per request and a budget per customer or organization.
- **Observability:** log per request the model, input and output tokens, latency and a trace ID, without storing unnecessary personal data.
- **Security:** authentication, rate limits and input validation as on any other route, plus defenses against prompt injection.

## Worked example

The team redesigns the assistant:

```python
async def answer_events(request: Request, question: Question, user: User) -> AsyncIterator[str]:
    budget = await budgets.reserve(user.org_id, max_tokens=800)
    async with asyncio.timeout(60):
        async for chunk in llm.stream(question.text, max_tokens=800):
            if await request.is_disconnected():
                await budgets.release_unused(budget)
                return
            yield f"data: {json.dumps({'text': chunk.text})}\n\n"
    yield "event: done\ndata: {}\n\n"

@router.post("/ask")
async def ask(request: Request, question: Question, user: CurrentUserDep) -> StreamingResponse:
    return StreamingResponse(answer_events(request, question, user),
                             media_type="text/event-stream",
                             headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"})
```

1. The first chunk arrives in under a second, and the user sees the answer take shape.
2. If the user closes the tab, generation stops and the unused budget is released.
3. Each organization has a monthly token budget, and the interface disables the button while an answer is in progress.
4. Each request logs organization, model, tokens and latency: at the end of the month, cost is split by customer, and it turns out 60% came from an integration that repeated questions, which is solved with a cache.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Waiting for the model's full answer | Users think the app froze | Streaming with SSE |
| Not canceling when the client disconnects | Paying for tokens nobody reads | Check for disconnection and cancel |
| A proxy that buffers the response | The stream arrives all at once at the end | Disable proxy buffering |
| No token limits or budget | Unpredictable bills | Per-request and per-customer limits |
| Retries without idempotency | Duplicated answers and costs | An idempotency key |
| Not logging tokens or latency | Impossible to know who generates the cost | Per-request metrics with a trace |

## Professional judgment

An AI endpoint is an **expensive, slow and unpredictable** route, and it is designed as such. A professional first optimizes the user's perception with streaming, then protects cost with limits, cancellation and idempotency, and finally makes everything visible with per-customer metrics. They choose SSE when communication flows from server to client and reserve WebSocket for truly bidirectional conversations. They test behavior with the real proxy and load balancer, because many streaming problems only appear there. And they treat both user input and model output as untrusted data, with the same validation as any other part of the API. Finally, they agree with product on what a good answer is and keep a set of test questions with expected answers, so that changing the model, the prompt or the provider is a measured decision rather than a leap of faith.

## Checklist

- [ ] I streamed the model's response (SSE or JSON Lines).
- [ ] I configured timeouts and disabled proxy buffering.
- [ ] I canceled generation when the client disconnects.
- [ ] I applied token limits and a per-customer budget.
- [ ] I used idempotency keys for retries.
- [ ] I logged model, tokens, latency and trace on every request.

:::callout[Key idea]{type="key"}
An AI route is expensive and slow: stream the response with SSE, cancel when the client leaves, limit tokens and budget, and measure the cost of every request.
:::
