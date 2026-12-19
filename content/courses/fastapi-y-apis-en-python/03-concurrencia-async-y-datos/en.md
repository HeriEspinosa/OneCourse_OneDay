---
title: ASGI concurrency, async def and data access
slug: asgi-concurrency-async-and-data
objective: Choose between async def, threadpool def and external task queues to prevent event loop blocking and connection pool exhaustion in ASGI.
minutes: 45
---

## How FastAPI dispatches requests under ASGI

FastAPI runs on **Starlette** and an **ASGI** server (such as Uvicorn or Granian). Each worker process runs a single thread hosting an `asyncio` event loop, and how you declare every endpoint and dependency determines where it executes:

| Mechanism | Execution context | Best fit | Primary bottleneck |
|---|---|---|---|
| `async def` | Directly on the event loop | True async I/O (`asyncpg`, async `psycopg`, `httpx.AsyncClient`, `redis.asyncio`) | Any blocking call freezes the entire worker |
| Sync `def` | AnyIO worker threadpool (40 threads default) | Blocking drivers (`psycopg2`, legacy SDKs) or short sync calls | Exhausting all 40 threads queues incoming `def` requests |
| `BackgroundTasks` | Same process after sending the response | Ephemeral, non-critical work (local telemetry, light cache warm) | No persistence or retries; lost on restart or OOM kill |
| External queue (Celery, Taskiq, Dramatiq) | Separate workers backed by a broker | Billing, emails, webhooks, PDFs or long LLM pipelines | Requires queue infrastructure, retries and dead-letter handling |

The exact same dispatch rule applies to `Depends`: a synchronous `def` dependency runs in the threadpool even when consumed by an `async def` route.

## The costliest bug: blocking the event loop

Adding `async def` does not turn synchronous code non-blocking—it removes the threadpool safety net:

- ✗ Calling `requests.get(url)` or `time.sleep(2)` inside `async def`: the event loop halts completely and no other coroutine in that worker progresses—not even `/healthz`, triggering false orchestrator restarts.
- ✓ Use genuine async clients (`await http_client.get(url)`) inside `async def`, or declare the handler as plain `def` when calling a blocking library. Offload CPU-heavy work (compression, heavy parsing) to a separate worker process or queue.

## Lifespan management and connection pool math

Creating an HTTP client or database engine per request exhausts file descriptors and wastes TLS handshakes. Initialize shared clients once per worker inside FastAPI's `lifespan` context manager:

```python
from contextlib import asynccontextmanager
import httpx
from fastapi import FastAPI
from sqlalchemy.ext.asyncio import async_sessionmaker, create_async_engine

@asynccontextmanager
async def lifespan(app: FastAPI):
    engine = create_async_engine(DATABASE_URL, pool_size=10, max_overflow=5, pool_pre_ping=True)
    app.state.session_factory = async_sessionmaker(engine, expire_on_commit=False)
    app.state.http = httpx.AsyncClient(timeout=httpx.Timeout(5.0))
    try:
        yield
    finally:
        await app.state.http.aclose()
        await engine.dispose()

app = FastAPI(lifespan=lifespan)
```

Always size database pools across all worker processes: `max_connections = workers × (pool_size + max_overflow)`. Eight workers with `pool_size=20` and `max_overflow=10` can open up to 240 simultaneous PostgreSQL connections and hit `max_connections` unless you tune the budget or route through PgBouncer.

## BackgroundTasks versus durable queues

`BackgroundTasks` runs in-process right after the HTTP response finishes. It offers zero durability, no automatic retries and vanishes if Kubernetes terminates the container during a rolling deploy. Limit it to disposable side effects; any workflow requiring guaranteed delivery or running beyond a few seconds belongs in a durable queue with idempotent workers.

:::callout[Quick rule to never stall a worker]{type="key"}
Async I/O library → `async def` with `await`. Blocking I/O library → plain `def`. CPU-bound work or anything that must survive restarts → external worker queue.
:::
