---
title: Pydantic v2 y contratos tipados
slug: pydantic-v2-y-contratos
objective: Diseñar esquemas separados de entrada y salida en Pydantic v2 aplicando coerción controlada, modo estricto y errores estructurados.
minutes: 45
---

## Un solo contrato para validar, serializar y documentar

En FastAPI, tus esquemas **Pydantic v2** son la fuente única de verdad en la frontera HTTP: validan cada petición entrante, serializan la respuesta y generan el contrato **OpenAPI 3.1** (JSON Schema Draft 2020-12). El motor de Pydantic v2 (`pydantic-core`) está escrito en **Rust**, lo que multiplica el rendimiento frente a v1; además, `model_validate_json()` analiza bytes JSON directamente en Rust sin construir diccionarios intermedios en Python. En FastAPI moderno la capa de compatibilidad heredada con Pydantic v1 ya fue retirada: todo el código nuevo usa exclusivamente la API nativa de v2 (`ConfigDict`, `model_dump`, `model_validate`, `@field_validator` y `@model_validator`).

## Coerción laxa frente a modo estricto

Por defecto, Pydantic v2 opera en modo **laxo** (coercitivo): convierte entradas compatibles antes de validarlas. Eso es imprescindible en parámetros de consulta y cabeceras HTTP, que siempre llegan como texto, pero puede ocultar errores en cuerpos JSON financieros o de permisos.

| Entrada JSON | Campo `int` (laxo) | Campo `int` (`strict=True`) | Campo `bool` (laxo) | Campo `bool` (`strict=True`) |
|---|---|---|---|---|
| `42` | `42` | `42` | Error | Error |
| `"42"` | `42` | Error (`int_type`) | Error | Error |
| `true` | `1` | Error (`int_type`) | `True` | `True` |
| `"true"` | Error | Error | `True` | Error (`bool_type`) |

Criterio práctico de decisión:

- Usa modo **laxo** en `Query`, `Path`, `Header` y formularios donde HTTP transporta cadenas.
- Activa `ConfigDict(strict=True)` o tipos `StrictInt`/`StrictBool` en cuerpos JSON críticos (importes, estados, banderas de autorización).
- Declara `extra="forbid"` en modelos de entrada para rechazar claves inesperadas y bloquear ataques de asignación masiva (*mass assignment*).
- Reutiliza alias tipados con `Annotated` (como `AgeInt = Annotated[StrictInt, Field(ge=18, le=120)]`) para evitar duplicar reglas entre esquemas.

## Separar contratos y validadores por fase

Reutilizar el mismo modelo para la tabla de base de datos, el `POST` y la respuesta es el antipatrón más costoso en APIs reales:

- ✗ Un solo modelo `User` compartido: un cliente malicioso envía `{"role": "admin"}` en el registro o recibe `password_hash` en el `GET`.
- ✓ Contratos por frontera: `UserCreate` (entrada obligatoria), `UserUpdate` (campos opcionales para `PATCH`), modelo ORM interno y `UserPublic` (salida filtrada con `from_attributes=True`).

Usa `@field_validator(..., mode="before")` para normalizar entradas brutas (recortar espacios, pasar correos a minúsculas) antes de la validación de tipo, y `@model_validator(mode="after")` para reglas entre varios campos, como comprobar que una fecha de fin sea posterior a la de inicio.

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

## Errores estructurados en HTTP 422

Cuando falla un modelo de entrada, FastAPI no lanza un `500` ni devuelve texto libre: recopila **todos** los fallos del `ValidationError` y responde `422 Unprocessable Content` con una lista donde cada elemento trae `loc` (ruta del campo), `msg` (descripción) y `type` (código estable de máquina). Así el cliente resalta todos los campos erróneos en un solo viaje sin depender de expresiones regulares sobre mensajes humanos.

:::callout[Usa exclude_unset en actualizaciones PATCH]{type="warning"}
Al aplicar un `UserUpdate`, llama siempre a `payload.model_dump(exclude_unset=True)`. Si llamas a `model_dump()` a secas, los campos omitidos en el JSON llegan como `None` y sobrescriben datos reales en tu base de datos.
:::
