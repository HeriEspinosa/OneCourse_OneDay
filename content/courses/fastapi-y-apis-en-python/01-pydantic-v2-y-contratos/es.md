---
title: Pydantic v2 y contratos tipados
slug: pydantic-v2-y-contratos
objective: Diseñar esquemas separados de entrada y salida en Pydantic v2 aplicando coerción controlada, modo estricto y errores estructurados.
minutes: 50
---

## Situación real

Una plataforma de cursos en línea lanza su API de registro con un único modelo `User` que sirve para la tabla de base de datos, para el `POST /users` y para la respuesta. Tres semanas después, un auditor de seguridad encuentra dos problemas. El primero: cualquier persona puede registrarse enviando `{"role": "admin"}`, porque el modelo acepta ese campo. El segundo: el `GET /users/{id}` devuelve el `password_hash` de cada usuario, porque la respuesta es la entidad completa. Además, un cliente móvil envía la edad como texto (`"25"`) y otro como número, y nadie sabe cuál de los dos formatos es el correcto. Un solo modelo para todo se convirtió en una puerta abierta.

## El concepto

En FastAPI, los esquemas **Pydantic v2** son la fuente única de verdad en la frontera HTTP: validan cada petición, serializan la respuesta y generan el contrato **OpenAPI 3.1**. El núcleo de Pydantic v2 está escrito en Rust, y desde FastAPI 0.130 las respuestas JSON con tipo de retorno o `response_model` se serializan directamente con Pydantic, al menos el doble de rápido. Las versiones actuales de FastAPI ya **no admiten Pydantic v1**: todo el código usa `ConfigDict`, `model_dump`, `model_validate`, `@field_validator` y `@model_validator`.

**Coerción laxa frente a modo estricto.** Por defecto, Pydantic v2 es **laxo**: convierte entradas compatibles antes de validarlas.

| Entrada JSON | `int` laxo | `int` estricto | `bool` laxo | `bool` estricto |
|---|---|---|---|---|
| `42` | `42` | `42` | Error | Error |
| `"42"` | `42` | Error | Error | Error |
| `true` | `1` | Error | `True` | `True` |
| `"true"` | Error | Error | `True` | Error |

- Usa el modo **laxo** en `Query`, `Path`, `Header` y formularios, donde HTTP transporta texto.
- Activa `ConfigDict(strict=True)` o tipos como `StrictInt` en cuerpos JSON críticos: importes, estados, permisos.
- Declara `extra="forbid"` en los modelos de entrada para rechazar claves inesperadas y bloquear la **asignación masiva**.
- Reutiliza reglas con `Annotated`, por ejemplo `AgeInt = Annotated[StrictInt, Field(ge=18, le=120)]`.

**Un contrato por frontera.** En lugar de un modelo para todo: `UserCreate` (entrada del registro), `UserUpdate` (campos opcionales para `PATCH`), el modelo interno de base de datos y `UserPublic` (salida filtrada con `from_attributes=True`). `@field_validator(..., mode="before")` normaliza entradas brutas, como recortar espacios o pasar correos a minúsculas, y `@model_validator(mode="after")` comprueba reglas entre campos.

**Errores estructurados.** Cuando falla la validación, FastAPI responde `422` con **todos** los errores a la vez, cada uno con `loc` (ruta del campo), `msg` (descripción) y `type` (código estable). El cliente puede marcar todos los campos erróneos de una vez sin analizar textos.

## Ejemplo trabajado

El equipo rehace los contratos:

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

Ahora `{"role": "admin"}` falla por el patrón, una clave como `is_superuser` falla por `extra="forbid"`, la edad debe ser un entero real y la respuesta nunca incluye `password_hash`, porque `UserPublic` no lo declara. En el `PATCH`, el servicio aplica `payload.model_dump(exclude_unset=True)` para actualizar solo los campos enviados. El equipo documenta en OpenAPI que la edad es un entero y avisa al cliente móvil que enviaba texto.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Un solo modelo para entrada, base de datos y salida | Asignación masiva y fuga de datos | Un contrato por frontera |
| Aceptar claves extra en la entrada | Campos como `role` o `is_admin` se cuelan | `extra="forbid"` |
| `model_dump()` sin `exclude_unset` en `PATCH` | Los campos omitidos sobrescriben datos con `None` | `model_dump(exclude_unset=True)` |
| Coerción laxa en importes o permisos | `"1"` o `true` aceptados como números | Modo estricto en cuerpos críticos |
| Validar con expresiones regulares sobre mensajes | Clientes frágiles ante cambios de texto | Usar `loc` y `type` del error |
| Seguir usando la API de Pydantic v1 | No funciona en FastAPI actual | Migrar a la API nativa de v2 |

## Criterio profesional

Un buen diseño de API trata el contrato como una **frontera de seguridad**, no como un detalle de serialización. Cada modelo de entrada declara exactamente lo que acepta y rechaza lo demás; cada modelo de salida declara exactamente lo que expone. La coerción laxa se reserva para lo que HTTP obliga a recibir como texto, y el modo estricto protege importes, estados y permisos. Las reglas compartidas viven en tipos reutilizables con `Annotated`, para que una regla de negocio no tenga cinco versiones distintas. Y el contrato se revisa en cada cambio como se revisa el código, porque es lo que los clientes ven y de lo que dependen. Cuando un contrato debe cambiar, primero añade campos opcionales nuevos, da tiempo a los clientes para adaptarse y solo después retira los antiguos, anunciando cada paso en el registro de cambios y en la descripción de OpenAPI. Además, mantiene un pequeño conjunto de cuerpos de ejemplo, válidos e inválidos, que se ejecutan como pruebas en cada cambio.

## Checklist

- [ ] Separé los modelos de entrada, actualización, base de datos y salida.
- [ ] Declaré `extra="forbid"` en los modelos de entrada.
- [ ] Activé el modo estricto en los campos críticos de los cuerpos JSON.
- [ ] Normalicé las entradas con validadores `before` y validé reglas entre campos con `after`.
- [ ] Usé `exclude_unset=True` al aplicar actualizaciones parciales.
- [ ] Comprobé que ningún campo interno aparece en la respuesta.

:::callout[Idea clave]{type="key"}
El contrato Pydantic es una frontera de seguridad: separa entrada y salida, prohíbe claves extra, usa modo estricto donde importa y devuelve errores estructurados.
:::
