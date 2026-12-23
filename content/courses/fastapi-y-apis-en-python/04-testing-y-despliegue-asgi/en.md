---
title: Testing, pagination, RFC 9457 and ASGI deployment
slug: testing-pagination-rfc-9457-and-asgi-deployment
objective: Test endpoints with dependency_overrides and design deterministic pagination, RFC 9457 errors and production ASGI deployment.
minutes: 50
---

## The real-world situation

A second-hand marketplace API has 600 tests that take 25 minutes because each one patches internal modules with `monkeypatch` and uses SQLite instead of PostgreSQL. The tests pass, but in production, queries with `ILIKE` and row locks fail, because SQLite has neither. The mobile app shows repeated listings while scrolling, because `offset` pagination skips or duplicates items when new listings arrive. Every error comes back in a different format (`{"detail": ...}`, `{"error": ...}`, plain text). And the last deployment cut off hundreds of requests because containers shut down without waiting for them to finish.

## The concept

**Testing at the injection boundary.** In FastAPI you do not need to patch internal modules: you replace dependencies with `app.dependency_overrides`, keeping all HTTP and Pydantic validation.

- `with TestClient(app) as client:` runs `lifespan` and suits fast synchronous tests.
- `httpx.AsyncClient(transport=ASGITransport(app=app), base_url="http://test")` suits asynchronous tests that share the *event loop*.
- Each test is isolated against a real PostgreSQL inside a transaction rolled back at the end, instead of replacing it with SQLite.
- `app.dependency_overrides.clear()` always goes in a `finally`, or an override leaks into the rest of the suite.

**Cursor pagination.**

| Criterion | Offset (`?offset=4000`) | Cursor (`?cursor=...`) |
|---|---|---|
| Cost on deep pages | Grows with the offset | Constant with a composite index |
| Stability with inserts and deletes | Duplicates or skips items | Deterministic with a `(created_at, id)` tiebreaker |
| Are there more pages? | Usually needs `COUNT(*)` | Fetch `limit + 1` rows |
| Jump to page N | Yes | No: sequential navigation |

The cursor is encoded as an opaque string (for example, URL-safe Base64 of `created_at|id`) and always includes a unique tiebreaker.

**Errors with RFC 9457.** All errors are unified under *Problem Details for HTTP APIs*, with `Content-Type: application/problem+json` and the members `type`, `title`, `status`, `detail` and `instance`. Clients tell errors apart by the stable URI in `type`, never by the text in `detail`, and you can add extensions such as `errors` or `trace_id`.

**ASGI deployment.** In production, run with `fastapi run` or `uvicorn app.main:app`, never with `--reload`.

- A fast liveness probe (`/healthz`) with no database; a readiness probe (`/readyz`) that checks dependencies.
- `--timeout-graceful-shutdown` to finish in-flight requests during a deployment.
- In Kubernetes, **one process per container**, scaled with replicas.
- Behind a proxy, `--proxy-headers` with `--forwarded-allow-ips` restricted to the proxy's network. Since FastAPI 0.146, the base path is set with `fastapi run --root-path`.

## Worked example

The marketplace team rebuilds its tests and API:

```python
@pytest.fixture
async def client(test_session):
    app.dependency_overrides[get_db] = lambda: test_session
    transport = httpx.ASGITransport(app=app)
    try:
        async with httpx.AsyncClient(transport=transport, base_url="http://test") as ac:
            yield ac
    finally:
        app.dependency_overrides.clear()

async def test_listing_pages_are_stable(client, seed_listings):
    first = (await client.get("/v1/listings?limit=20")).json()
    await create_listing(client)                       # a new listing arrives
    second = (await client.get(f"/v1/listings?limit=20&cursor={first['next_cursor']}")).json()
    ids = [x["id"] for x in first["items"] + second["items"]]
    assert len(ids) == len(set(ids))                   # no duplicates
```

The tests use PostgreSQL in a container with rolled-back transactions and drop from 25 to 4 minutes because they no longer recreate the database for each case. Cursor pagination removes the duplicates. A single exception handler returns every error in RFC 9457 format with a `trace_id`. And the deployment uses `--timeout-graceful-shutdown 30` and a `/readyz` probe, so no container receives traffic before it is ready or shuts down with requests half done.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Patching internal modules with `monkeypatch` | Fragile tests coupled to the implementation | `dependency_overrides` |
| SQLite instead of PostgreSQL in tests | Dialect errors only in production | Real PostgreSQL with rolled-back transactions |
| Not clearing `dependency_overrides` | Order-dependent tests | `clear()` in a `finally` |
| `offset` pagination on changing lists | Duplicated or skipped items | A cursor with a unique tiebreaker |
| Different error formats per route | Clients full of special cases | RFC 9457 in a single handler |
| `--reload` or several processes in a small container | Instability and exhausted memory | One process per container plus replicas |

## Professional judgment

A professional team tests **real HTTP behavior** with the same validation the client will see, and replaces only what sits at the edge: the test database, the authenticated user or an external service. They choose pagination by use case: cursors for changing lists and infinite scroll, `offset` only for small admin tables. They define a single error format and document it in OpenAPI. And they treat deployment as part of the product: probes that tell the truth, graceful shutdown and a reviewed proxy configuration, because a deployment that cuts requests is a bug users see. They also keep the test suite fast enough to run on every change, because a suite that takes half an hour ends up being skipped. When a production incident reveals a gap, the first step of the fix is a test that reproduces it.

## Checklist

- [ ] I replaced dependencies with `dependency_overrides` and cleared them in a `finally`.
- [ ] I tested against the same database engine as production.
- [ ] I implemented cursor pagination with a unique tiebreaker.
- [ ] I unified errors with RFC 9457 and `application/problem+json`.
- [ ] I separated liveness and readiness probes.
- [ ] I configured graceful shutdown and proxy headers.

:::callout[Key idea]{type="key"}
Test at the injection boundary against the real database, paginate with deterministic cursors, unify errors with RFC 9457 and deploy with probes and graceful shutdown.
:::
