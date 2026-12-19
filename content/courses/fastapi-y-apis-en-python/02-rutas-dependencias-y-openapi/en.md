---
title: Routers, dependency injection and OpenAPI 3.1
slug: routers-dependencies-and-openapi
objective: Structure modular routers with Depends, precise HTTP status codes, OpenAPI 3.1 and response_model without exposing internal fields.
minutes: 45
---

## Modular domain routers

Packing dozens of endpoints into `main.py` couples the HTTP lifecycle to domain logic and makes testing painful. In FastAPI, each resource or capability lives in its own `APIRouter` with a URL prefix, documentation tags and shared dependencies, while `main.py` only wires modules together via `app.include_router(...)`.

When every route under a router requires authentication or a specific role, pass `dependencies=[Depends(require_auth)]` on the router itself: the check runs on every request even if individual handlers do not declare the user object in their signature.

## Dependency injection with Depends, caching and yield

FastAPI's `Depends` system resolves a per-request dependency graph. Three behaviors govern production usage:

- **Per-request caching (`use_cache=True`):** if both `get_current_user` and `audit_log` depend on `get_db`, FastAPI invokes `get_db` once per request and shares the resulting instance across the graph.
- **Deterministic teardown with `yield`:** code before `yield` acquires the resource (such as opening a database session); the `finally` block after `yield` guarantees cleanup after the response is built, even when an exception occurs.
- **Reusable `Annotated` aliases:** defining `DbDep = Annotated[Session, Depends(get_db)]` eliminates repeated signatures, keeps static type checkers happy and lets unit tests call functions directly without misleading default values.

```python
from collections.abc import Iterator
from typing import Annotated
from fastapi import APIRouter, Depends, HTTPException, Query, status

def get_db() -> Iterator[Session]:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

DbDep = Annotated[Session, Depends(get_db)]
PaginationDep = Annotated[tuple[int, int], Depends(lambda limit=Query(20, ge=1, le=100), offset=Query(0, ge=0): (limit, offset))]

router = APIRouter(prefix="/v1/orders", tags=["orders"], dependencies=[Depends(require_bearer)])

@router.post("", status_code=status.HTTP_201_CREATED, response_model=OrderPublic)
def create_order(payload: OrderCreate, db: DbDep, user: CurrentUserDep) -> OrderORM:
    return order_service.create(db, owner_id=user.id, data=payload)
```

## HTTP status codes and preventing leaks with response_model

FastAPI defaults to `200 OK`, so declare explicit HTTP semantics per operation and always guard outbound payloads:

| Scenario | Status code | Key detail |
|---|---|---|
| Resource created via `POST` | `201 Created` | Return the newly created public representation |
| Bodyless deletion via `DELETE` | `204 No Content` | Return an empty body (`Response(status_code=204)`) |
| Missing or expired credential | `401 Unauthorized` | Include `WWW-Authenticate: Bearer` header |
| Authenticated without permission | `403 Forbidden` | Avoid disclosing foreign resource existence when relevant |
| Uniqueness or state violation | `409 Conflict` | For example, duplicate email or already-shipped order |

- ✗ Returning an ORM entity directly without `response_model`: leaks internal columns such as `password_hash`, `api_secret` or fraud notes (classic OWASP excessive data exposure).
- ✓ Setting `response_model=OrderPublic` (or a strict return type annotation when types match): Pydantic validates and strips every attribute omitted from the public contract.

## OpenAPI 3.1 as a living artifact

From your `APIRouter`, `Depends`, `Field` constraints and `responses={404: {"model": ProblemDetail}}`, FastAPI emits `/openapi.json` in **OpenAPI 3.1** (aligned with JSON Schema Draft 2020-12), which you can feed into CI to generate typed client SDKs. For private production APIs, disable or gate `/docs`, `/redoc` and `/openapi.json` (`docs_url=None, redoc_url=None`) behind internal authentication.

:::callout[Raise request errors before yield]{type="tip"}
In a `yield` dependency, the `finally` block executes after the response has been built. Validate preconditions and raise `HTTPException` before yielding; reserve the post-`yield` section strictly for closing connections and cleaning up resources.
:::
