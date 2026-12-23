---
title: ASGI concurrency, async def and data access
slug: asgi-concurrency-async-and-data
objective: Choose between async def, threadpool def and external queues to avoid event loop blocking and connection exhaustion in ASGI.
minutes: 50
---

## The real-world situation

A restaurant booking app migrates its API to FastAPI and, to "make it faster," declares every endpoint as `async def`. On the first Friday night, at 300 requests per second, latency climbs from 80 ms to 9 seconds, and Kubernetes restarts the containers because `/healthz` does not respond. The cause: inside the `async def` handlers, the payments API is called with `requests`, a blocking library, and the confirmation PDFs are generated in the same process. On top of that, when scaling to 12 replicas, PostgreSQL rejects connections: each replica was opening up to 30. The code was correct line by line; the concurrency model was not.

## The concept

FastAPI runs on **Starlette** and an **ASGI** server such as Uvicorn or Granian. Each process runs an `asyncio` *event loop*, and how you declare each endpoint and dependency decides where it runs:

| Mechanism | Where it runs | When to use it | Main risk |
|---|---|---|---|
| `async def` | On the *event loop* | Real async I/O (`asyncpg`, `httpx.AsyncClient`, `redis.asyncio`) | One blocking call freezes the whole process |
| `def` | On AnyIO's *threadpool* (40 threads by default) | Sync libraries or short queries | If threads run out, requests queue up |
| `BackgroundTasks` | In the same process, after responding | Short, disposable tasks | No persistence or retries |
| External queue (Celery, Taskiq, Dramatiq) | On separate workers with a *broker* | Payments, emails, PDFs, long inference | Needs infrastructure, retries and a dead-letter queue |

The same rule applies to `Depends`: a `def` dependency runs on the *threadpool* even if the endpoint is `async def`.

**The costliest failure: blocking the *event loop*.** Declaring `async def` does not make sync code asynchronous; on the contrary, it removes the *threadpool* safety net. A `requests.get()` or `time.sleep()` inside `async def` stops every coroutine in the process, including the health probe. The alternatives are an async client with `await`, declaring the endpoint as `def` or sending CPU work to another process.

**Shared resources with `lifespan`.** Creating an HTTP client or database engine on every request exhausts file descriptors and repeats TLS handshakes. They are initialized once per process in the `lifespan` manager and closed on shutdown.

**Sizing the *pool*.** The total possible connections is `processes × replicas × (pool_size + max_overflow)`. If it exceeds PostgreSQL's `max_connections`, shrink the pool or put a connection pooler such as PgBouncer in front.

## Worked example

The booking team fixes the architecture:

```python
@asynccontextmanager
async def lifespan(app: FastAPI):
    engine = create_async_engine(DATABASE_URL, pool_size=5, max_overflow=2, pool_pre_ping=True)
    app.state.session_factory = async_sessionmaker(engine, expire_on_commit=False)
    app.state.http = httpx.AsyncClient(timeout=httpx.Timeout(5.0))
    try:
        yield
    finally:
        await app.state.http.aclose()
        await engine.dispose()

@router.post("/bookings", status_code=201)
async def create_booking(payload: BookingCreate, request: Request) -> BookingPublic:
    charge = await request.app.state.http.post(PAYMENTS_URL, json=payload.payment())
    booking = await booking_service.create(request.app.state.session_factory, payload, charge)
    await queue.enqueue("send_confirmation_pdf", booking.id)
    return booking
```

1. **Payments** with `httpx.AsyncClient` and `await`, with a 5-second timeout.
2. **PDFs** sent to an external queue with retries: the response no longer waits for them.
3. **Pool:** 12 replicas × (5 + 2) = 84 connections at most, below the 100 the database allows.

p95 latency returns to 120 ms at 300 requests per second, and the health probe always responds.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Blocking calls inside `async def` | The whole process freezes | An async client or a `def` endpoint |
| Heavy CPU work in the endpoint | High latency for every request | An external queue or separate process |
| Creating clients or engines per request | Exhausted connections and slowness | Shared resources in `lifespan` |
| Not calculating total connections when scaling | The database rejects connections | `replicas × pool` under the limit, or PgBouncer |
| `BackgroundTasks` for payments or critical emails | Work lost on restarts | A durable queue with retries and idempotency |
| External calls without a timeout | Requests hang indefinitely | Explicit timeouts |

## Professional judgment

Before choosing `async def` or `def`, a professional asks **which library does the I/O**. If it is async, they use `async def` with `await`; if it is sync, `def`; if the work is heavy or must survive a restart, a queue. They set timeouts on every external call, size pools with the total number of replicas in mind and measure with load tests before the first real peak, not during it. And they monitor event loop latency, because a single hidden block in a dependency can degrade the whole API. They also document, for each external dependency, its timeout, its retry policy and what the API does when it fails, so that a slow payment provider produces a clear error for the user instead of a frozen screen. Finally, they review these decisions whenever traffic grows by an order of magnitude.

## Checklist

- [ ] I chose `async def` only when every I/O call is asynchronous.
- [ ] I sent heavy or critical work to an external queue with retries.
- [ ] I initialized clients and engines once in `lifespan`.
- [ ] I calculated the maximum connections across every replica.
- [ ] I set timeouts on every external call.
- [ ] I ran a load test before the first traffic peak.

:::callout[Key idea]{type="key"}
Async I/O, `async def`; sync I/O, `def`; heavy work or work that must survive a restart, an external queue. And size pools with every replica in mind.
:::
