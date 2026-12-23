---
title: Routers, dependency injection and OpenAPI 3.1
slug: routers-dependencies-and-openapi
objective: Structure modular routers with Depends, precise HTTP status codes, OpenAPI 3.1 and response_model without exposing internal fields.
minutes: 50
---

## The real-world situation

A grocery store's order API started with five routes in `main.py`. Two years later it has 140 in the same file. Each route opens its own database connection and checks the token its own way; three of them forgot to. One `DELETE` returns `200` with an empty body, another `204`, and a third `200` with the deleted object. The mobile app team generates its client from `/openapi.json`, but the documentation says `GET /orders/{id}` returns `Order`, the internal model with the profit margin and fraud notes. Nobody dares to touch anything because every change breaks something somewhere else.

## The concept

**Routers by domain.** Each resource lives in its own `APIRouter` with a prefix, documentation tags and shared dependencies. `main.py` only assembles the modules with `app.include_router(...)`. If every route in a router requires authentication, you declare `dependencies=[Depends(require_auth)]` on the router, and it runs on every request even if the handler does not use the user.

**Injection with `Depends`.** FastAPI resolves a dependency graph on every request:

- **Per-request cache:** if `get_current_user` and `audit_log` both depend on `get_db`, FastAPI runs `get_db` only once and shares the session.
- **Cleanup with `yield`:** what comes before `yield` sets up the resource; the `finally` block releases it at the end, even on exceptions. Since FastAPI 0.121, `Depends(..., scope="request")` lets you close the resource before the response is sent.
- **Aliases with `Annotated`:** `DbDep = Annotated[Session, Depends(get_db)]` avoids repeating long signatures and makes testing easier.

**Precise HTTP status codes.** The default is `200`; make each operation's semantics explicit:

| Scenario | Code | Detail |
|---|---|---|
| Resource created with `POST` | `201 Created` | Return the created public representation |
| Deletion with no body | `204 No Content` | Empty response |
| Missing or expired credential | `401 Unauthorized` | With a `WWW-Authenticate: Bearer` header |
| Authenticated without permission | `403 Forbidden` | Without revealing whether others' resources exist |
| State or uniqueness conflict | `409 Conflict` | Duplicate email, order already shipped |

Since FastAPI 0.122, the built-in security classes return `401` (not `403`) when the credential is missing, as the HTTP standard says.

**`response_model` against leaks.** Declaring `response_model=OrderPublic`, or an equivalent return type, makes Pydantic validate the output and **strip** any undeclared attribute. Returning the database entity without a contract exposes internal columns, one of the risks in the OWASP API Security Top 10.

**OpenAPI 3.1 as a living artifact.** From the routers, models and the `responses={404: {"model": ProblemDetail}}` dictionary, FastAPI publishes `/openapi.json`. It is used to generate typed clients and to catch contract-breaking changes in continuous integration. In private APIs, `/docs` and `/openapi.json` are disabled or protected.

## Worked example

The team splits the application into routers (`orders`, `customers`, `catalog`) and centralizes dependencies:

```python
def get_db() -> Iterator[Session]:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

DbDep = Annotated[Session, Depends(get_db)]
router = APIRouter(prefix="/v1/orders", tags=["orders"], dependencies=[Depends(require_bearer)])

@router.post("", status_code=status.HTTP_201_CREATED, response_model=OrderPublic)
def create_order(payload: OrderCreate, db: DbDep, user: CurrentUserDep) -> OrderORM:
    return order_service.create(db, owner_id=user.id, data=payload)

@router.delete("/{order_id}", status_code=status.HTTP_204_NO_CONTENT)
def cancel_order(order_id: int, db: DbDep, user: CurrentUserDep) -> None:
    order_service.cancel(db, order_id=order_id, owner_id=user.id)
```

Authentication no longer depends on each developer remembering it: it lives on the router. Every `DELETE` returns `204`. `OrderPublic` excludes the margin and fraud notes. In continuous integration, a comparison of `openapi.json` against the previous version blocks any incompatible change, such as removing a field, without a new API version.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Every route in `main.py` | Coupling and risky changes | One `APIRouter` per domain |
| Authentication repeated in each handler | Routes that forget it | A router-level dependency |
| Returning the database entity | Internal fields exposed | `response_model` with a public contract |
| Inconsistent status codes across routes | Clients full of special cases | A status code table agreed by the team |
| Raising errors after `yield` | The client already received the response | Validate and raise `HTTPException` before `yield` |
| `/docs` open on a private API | A complete map for an attacker | Disable or protect the documentation |

## Professional judgment

A professional API is **predictable**: the same kind of operation always returns the same code, errors share the same shape and the documentation matches what is returned. The team defines these conventions once and enforces them with tools, not memory: dependencies on routers, mandatory output contracts and automatic checks of the OpenAPI schema. They treat `openapi.json` as a product other teams consume and version incompatible changes. And they keep dependencies small, with a single responsibility, because they are the pieces most often reused and most often replaced in tests.

## Checklist

- [ ] I organized routes into one `APIRouter` per domain.
- [ ] I declared authentication as a router dependency.
- [ ] I used `yield` with `finally` to release resources.
- [ ] I set an explicit `status_code` on every operation.
- [ ] I declared a `response_model` or a public return type on every route.
- [ ] I protected the documentation and checked OpenAPI changes in continuous integration.

:::callout[Key idea]{type="key"}
Routers by domain, reusable dependencies, consistent HTTP codes and an output contract on every route: that is how the API stays predictable and OpenAPI tells the truth.
:::
