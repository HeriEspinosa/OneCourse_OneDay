---
title: Pydantic v2 and typed contracts
slug: pydantic-v2-and-typed-contracts
objective: Design separate input and output schemas in Pydantic v2 applying controlled coercion, strict mode and structured errors.
minutes: 50
---

## The real-world situation

An online learning platform launches its sign-up API with a single `User` model that serves as the database table, the `POST /users` body and the response. Three weeks later, a security auditor finds two problems. First: anyone can sign up by sending `{"role": "admin"}`, because the model accepts that field. Second: `GET /users/{id}` returns each user's `password_hash`, because the response is the full entity. On top of that, one mobile client sends age as text (`"25"`) and another as a number, and nobody knows which format is correct. One model for everything became an open door.

## The concept

In FastAPI, **Pydantic v2** schemas are the single source of truth at the HTTP boundary: they validate every request, serialize the response and generate the **OpenAPI 3.1** contract. Pydantic v2's core is written in Rust, and since FastAPI 0.130, JSON responses with a return type or `response_model` are serialized directly by Pydantic, at least twice as fast. Current FastAPI versions **no longer support Pydantic v1**: all code uses `ConfigDict`, `model_dump`, `model_validate`, `@field_validator` and `@model_validator`.

**Lax coercion versus strict mode.** By default, Pydantic v2 is **lax**: it converts compatible inputs before validating them.

| JSON input | Lax `int` | Strict `int` | Lax `bool` | Strict `bool` |
|---|---|---|---|---|
| `42` | `42` | `42` | Error | Error |
| `"42"` | `42` | Error | Error | Error |
| `true` | `1` | Error | `True` | `True` |
| `"true"` | Error | Error | `True` | Error |

- Use **lax** mode for `Query`, `Path`, `Header` and forms, where HTTP carries text.
- Enable `ConfigDict(strict=True)` or types such as `StrictInt` in critical JSON bodies: amounts, states, permissions.
- Declare `extra="forbid"` on input models to reject unexpected keys and block **mass assignment**.
- Reuse rules with `Annotated`, for example `AgeInt = Annotated[StrictInt, Field(ge=18, le=120)]`.

**One contract per boundary.** Instead of one model for everything: `UserCreate` (sign-up input), `UserUpdate` (optional fields for `PATCH`), the internal database model and `UserPublic` (filtered output with `from_attributes=True`). `@field_validator(..., mode="before")` normalizes raw input, such as trimming spaces or lowercasing emails, and `@model_validator(mode="after")` checks rules across fields.

**Structured errors.** When validation fails, FastAPI responds `422` with **every** error at once, each with `loc` (field path), `msg` (description) and `type` (stable code). The client can flag every invalid field at once without parsing text.

## Worked example

The team rebuilds the contracts:

```python
from typing import Annotated
from pydantic import BaseModel, ConfigDict, EmailStr, Field, StrictInt, field_validator

AgeInt = Annotated[StrictInt, Field(ge=18, le=120)]
Role = Annotated[str, Field(pattern="^(member|editor)$")]

class UserCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")
    email: EmailStr
    age: AgeInt
    role: Role = "member"

    @field_validator("email", mode="before")
    @classmethod
    def normalize_email(cls, value: object) -> object:
        return value.strip().lower() if isinstance(value, str) else value

class UserUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")
    age: AgeInt | None = None
    role: Role | None = None

class UserPublic(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    email: EmailStr
    role: str
```

Now `{"role": "admin"}` fails on the pattern, a key like `is_superuser` fails because of `extra="forbid"`, age must be a real integer and the response never includes `password_hash`, because `UserPublic` does not declare it. In the `PATCH`, the service applies `payload.model_dump(exclude_unset=True)` to update only the fields sent. The team documents in OpenAPI that age is an integer and notifies the mobile client that was sending text.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| One model for input, database and output | Mass assignment and data leaks | One contract per boundary |
| Accepting extra keys on input | Fields like `role` or `is_admin` slip in | `extra="forbid"` |
| `model_dump()` without `exclude_unset` in `PATCH` | Omitted fields overwrite data with `None` | `model_dump(exclude_unset=True)` |
| Lax coercion on amounts or permissions | `"1"` or `true` accepted as numbers | Strict mode on critical bodies |
| Matching error messages with regular expressions | Clients break when wording changes | Use the error's `loc` and `type` |
| Still using the Pydantic v1 API | Does not work in current FastAPI | Migrate to the native v2 API |

## Professional judgment

Good API design treats the contract as a **security boundary**, not a serialization detail. Each input model declares exactly what it accepts and rejects the rest; each output model declares exactly what it exposes. Lax coercion is reserved for what HTTP forces you to receive as text, and strict mode protects amounts, states and permissions. Shared rules live in reusable `Annotated` types, so a business rule does not end up with five different versions. And the contract is reviewed on every change just like code, because it is what clients see and depend on. When a contract must change, they add new optional fields first, give clients time to adapt and only then remove the old ones, announcing every step in the changelog and in the OpenAPI description. They also keep a small set of example payloads, valid and invalid, that run as tests on every change.

## Checklist

- [ ] I separated the input, update, database and output models.
- [ ] I declared `extra="forbid"` on input models.
- [ ] I enabled strict mode on critical fields in JSON bodies.
- [ ] I normalized input with `before` validators and checked cross-field rules with `after`.
- [ ] I used `exclude_unset=True` when applying partial updates.
- [ ] I checked that no internal field appears in the response.

:::callout[Key idea]{type="key"}
The Pydantic contract is a security boundary: separate input from output, forbid extra keys, use strict mode where it matters and return structured errors.
:::
