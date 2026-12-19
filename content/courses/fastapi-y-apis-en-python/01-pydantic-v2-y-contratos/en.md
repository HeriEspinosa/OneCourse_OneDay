---
title: Pydantic v2 and typed contracts
slug: pydantic-v2-and-typed-contracts
objective: Design separate input and output schemas in Pydantic v2 using controlled coercion, strict mode and structured validation errors.
minutes: 45
---

## One contract to validate, serialize and document

In FastAPI, your **Pydantic v2** schemas are the single source of truth at the HTTP boundary: they validate incoming requests, serialize outgoing responses and generate your **OpenAPI 3.1** specification (JSON Schema Draft 2020-12). Pydantic v2 executes validation in **Rust** via `pydantic-core`, delivering an order-of-magnitude speedup over v1; calling `model_validate_json()` parses JSON bytes directly inside Rust without building intermediate Python dictionaries. In modern FastAPI, the legacy Pydantic v1 compatibility layer has been retired, so production code uses the native v2 API throughout (`ConfigDict`, `model_dump`, `model_validate`, `@field_validator` and `@model_validator`).

## Lax coercion versus strict mode

By default, Pydantic v2 runs in **lax** (coercive) mode, converting compatible inputs before validating them. That coercion is essential for query parameters and HTTP headers, which always arrive as strings, yet it can mask bugs in JSON bodies carrying monetary amounts or permission flags.

| JSON input | `int` field (lax) | `int` field (`strict=True`) | `bool` field (lax) | `bool` field (`strict=True`) |
|---|---|---|---|---|
| `42` | `42` | `42` | Error | Error |
| `"42"` | `42` | Error (`int_type`) | Error | Error |
| `true` | `1` | Error (`int_type`) | `True` | `True` |
| `"true"` | Error | Error | `True` | Error (`bool_type`) |

Practical decision rules:

- Keep **lax** mode for `Query`, `Path`, `Header` and form fields where HTTP transmits text.
- Enable `ConfigDict(strict=True)` or `StrictInt`/`StrictBool` on critical JSON payloads (amounts, states, authorization flags).
- Set `extra="forbid"` on input models to reject unknown keys and block mass-assignment attacks.
- Reuse typed `Annotated` aliases (such as `AgeInt = Annotated[StrictInt, Field(ge=18, le=120)]`) to avoid duplicating constraints across schemas.

## Separate contracts and validator phases

Reusing one model across your database table, `POST` handler and JSON response is the most expensive antipattern in backend APIs:

- ✗ A single shared `User` model: a malicious client sends `{"role": "admin"}` during signup or receives `password_hash` on `GET`.
- ✓ Dedicated boundary schemas: `UserCreate` (required input), `UserUpdate` (optional fields for `PATCH`), internal ORM model and `UserPublic` (filtered output with `from_attributes=True`).

Use `@field_validator(..., mode="before")` to normalize raw inputs (trimming whitespace, lowercasing emails) before type validation runs, and `@model_validator(mode="after")` for cross-field invariants such as verifying that an end timestamp falls after a start timestamp.

```python
from datetime import datetime
from typing import Annotated
from pydantic import BaseModel, ConfigDict, EmailStr, Field, StrictInt, field_validator

AgeInt = Annotated[StrictInt, Field(ge=18, le=120)]

class UserCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    email: EmailStr
    age: AgeInt
    role: Annotated[str, Field(pattern="^(member|editor)$")] = "member"

    @field_validator("email", mode="before")
    @classmethod
    def normalize_email(cls, value: object) -> object:
        return value.strip().lower() if isinstance(value, str) else value

class UserUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    age: AgeInt | None = None
    role: Annotated[str, Field(pattern="^(member|editor)$")] | None = None

class UserPublic(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    email: EmailStr
    role: str
    created_at: datetime
```

## Structured errors on HTTP 422

When an input schema fails, FastAPI neither crashes with a `500` nor returns an unstructured string. It collects **every** failing field from `ValidationError` and returns `422 Unprocessable Content` containing an array of objects with `loc` (field path), `msg` (human message) and `type` (stable machine code). Clients can highlight every invalid field in one round trip without parsing error prose.

:::callout[Always pass exclude_unset on PATCH updates]{type="warning"}
When applying a `UserUpdate` model, call `payload.model_dump(exclude_unset=True)`. Calling bare `model_dump()` turns omitted JSON keys into `None` and overwrites existing columns in your database.
:::
