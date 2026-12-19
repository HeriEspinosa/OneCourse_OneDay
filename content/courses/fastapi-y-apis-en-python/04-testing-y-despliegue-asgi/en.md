---
title: Testing, pagination, RFC 9457 and ASGI deployment
slug: testing-pagination-rfc-9457-and-asgi-deployment
objective: Test endpoints with dependency_overrides and design deterministic pagination, RFC 9457 errors and production ASGI deployments.
minutes: 50
---

## Deterministic tests without brittle mocks

In FastAPI you do not need to patch internal modules with `monkeypatch`: replace dependencies at the injection boundary via `app.dependency_overrides`. That swaps out database sessions, authenticated users or external clients while exercising full HTTP routing and Pydantic validation.

- Use `with TestClient(app) as client:` (backed by `httpx`) for fast synchronous tests: the `with` context ensures `lifespan` runs.
- Use `httpx.AsyncClient(transport=ASGITransport(app=app), base_url="http://test")` with `pytest-asyncio` whenever tests share a real async event loop and database pool (modern `httpx` removed the legacy direct `app=` parameter).
- Isolate each test against your real database engine by wrapping it in a transaction rolled back during fixture teardown, rather than swapping PostgreSQL for SQLite and hiding dialect or locking differences.

## Offset versus cursor (keyset) pagination

| Criterion | Offset (`?limit=20&offset=4000`) | Cursor / Keyset (`?limit=20&cursor=...`) |
|---|---|---|
| Deep-page cost | Degrades linearly (`O(offset)` discarded rows) | Constant with a composite index (`O(log n)`) |
| Stability under writes | Duplicates or skips rows across pages | Consistent and deterministic via `(created_at, id)` tie-break |
| Detecting next page | Often requires an expensive `COUNT(*)` | Fetch `limit + 1` rows and check `len(rows) > limit` |
| Direct jump to page N | Supported | Not native (built for sequential feeds and APIs) |

Encode cursors as opaque strings (such as URL-safe Base64 of `created_at|id`) and always include a unique tie-breaker (`id`) when timestamps collide.

## Standardized errors with RFC 9457

By default FastAPI returns `{"detail": "..."}`. In production, standardize errors around **RFC 9457** (*Problem Details for HTTP APIs*, which obsoleted RFC 7807) using `Content-Type: application/problem+json` and standard members `type`, `title`, `status`, `detail` and `instance`. Clients branch on the stable `type` URI rather than parsing localized prose in `detail`, and you can include extension members like `errors` or `trace_id` for log correlation.

```python
import httpx
import pytest
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse

@app.exception_handler(ValueError)
async def value_error_handler(request: Request, exc: ValueError) -> JSONResponse:
    return JSONResponse(
        status_code=400,
        media_type="application/problem+json",
        content={
            "type": "https://api.example.com/problems/invalid-input",
            "title": "Invalid request parameters",
            "status": 400,
            "detail": str(exc),
            "instance": str(request.url.path),
        },
    )

@pytest.fixture
async def client(test_session):
    app.dependency_overrides[get_db] = lambda: test_session
    transport = httpx.ASGITransport(app=app)
    try:
        async with httpx.AsyncClient(transport=transport, base_url="http://test") as ac:
            yield ac
    finally:
        app.dependency_overrides.clear()
```

## Production ASGI deployment

Run the service with `uvicorn app.main:app --host 0.0.0.0 --port 8000` (or `fastapi run`), never with `--reload`. Keep liveness probes (`/healthz`, fast with zero database round-trips) separate from readiness probes (`/readyz`, verifying pool connectivity), and set `--timeout-graceful-shutdown` so in-flight requests drain cleanly during rolling deploys.

- ✗ Packing multiple workers into a small container without tuning memory limits and DB pools, or leaving `--reload` enabled in production.
- ✓ Under Kubernetes or ECS, prefer **one worker per container** and scale horizontally via replicas; on standalone VMs set `--workers` to match CPU cores. Behind Nginx, Envoy or an ALB, enable `--proxy-headers` while restricting `--forwarded-allow-ips` to your proxy subnet, and configure `--timeout-keep-alive` and `--limit-concurrency`.

:::callout[Always clear dependency_overrides in teardown]{type="warning"}
Forgetting `app.dependency_overrides.clear()` inside a pytest fixture `finally` block leaks a fake user or test database into later tests, causing silent order-dependent false positives.
:::
