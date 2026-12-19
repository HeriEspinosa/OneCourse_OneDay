---
title: Rutas, inyección de dependencias y OpenAPI 3.1
slug: rutas-dependencias-y-openapi
objective: Estructurar enrutadores modulares con Depends, códigos HTTP precisos, OpenAPI 3.1 y response_model sin exponer campos internos.
minutes: 45
---

## Enrutadores modulares por dominio

Concentrar decenas de rutas en `main.py` acopla el ciclo de vida HTTP con el dominio y dificulta las pruebas. En FastAPI cada recurso o capacidad vive en un `APIRouter` propio con prefijo, etiquetas de documentación y dependencias comunes, y `main.py` únicamente ensambla los módulos con `app.include_router(...)`.

Si todas las rutas de un enrutador requieren autenticación o un rol específico, declara `dependencies=[Depends(require_auth)]` a nivel de router: la verificación se ejecuta en cada petición aunque el handler no necesite el objeto usuario en su firma.

## Inyección con Depends, caché y ciclo yield

El sistema `Depends` resuelve un grafo de dependencias por petición. Tres propiedades definen su uso profesional:

- **Caché por petición (`use_cache=True`):** si `get_current_user` y `audit_log` dependen ambos de `get_db`, FastAPI ejecuta `get_db` una sola vez por petición y comparte la instancia en todo el grafo.
- **Limpieza con `yield`:** todo lo previo a `yield` prepara el recurso (abrir sesión de base de datos o transacción); el bloque `finally` posterior a `yield` garantiza el cierre al terminar la respuesta, incluso ante excepciones.
- **Alias con `Annotated`:** definir `DbDep = Annotated[Session, Depends(get_db)]` evita repetir firmas largas, mantiene la compatibilidad con comprobadores estáticos y permite llamar funciones directamente en pruebas unitarias sin falsos valores por defecto.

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

## Códigos HTTP y prevención de fugas con response_model

El código por defecto en FastAPI es `200`, así que conviene explicitar la semántica HTTP en cada operación y blindar siempre la salida:

| Escenario | Código | Detalle clave |
|---|---|---|
| Recurso creado en `POST` | `201 Created` | Devuelve la representación pública recién creada |
| Borrado sin cuerpo en `DELETE` | `204 No Content` | Respuesta vacía (`Response(status_code=204)`) |
| Credencial ausente o expirada | `401 Unauthorized` | Incluye cabecera `WWW-Authenticate: Bearer` |
| Autenticado sin permiso suficiente | `403 Forbidden` | No revelar existencia de recursos ajenos si aplica |
| Violación de unicidad o estado | `409 Conflict` | Por ejemplo, correo duplicado o pedido ya enviado |

- ✗ Devolver directamente una entidad ORM sin `response_model`: expone columnas internas como `password_hash`, `api_secret` o notas de fraude (riesgo OWASP de exposición excesiva de datos).
- ✓ Declarar `response_model=OrderPublic` (o anotación de retorno estricta cuando coinciden los tipos): Pydantic valida y recorta automáticamente cualquier atributo no listado en el contrato público.

## OpenAPI 3.1 como artefacto vivo

A partir de `APIRouter`, `Depends`, `Field` y el diccionario `responses={404: {"model": ProblemDetail}}`, FastAPI publica `/openapi.json` en **OpenAPI 3.1** (compatible con JSON Schema Draft 2020-12), útil para generar SDKs tipados en CI. En APIs privadas de producción, desactiva o protege `/docs`, `/redoc` y `/openapi.json` (`docs_url=None, redoc_url=None`) detrás de autenticación interna.

:::callout[Controla los errores antes del yield]{type="tip"}
En una dependencia con `yield`, el código dentro de `finally` corre después de construir la respuesta. Valida precondiciones y lanza `HTTPException` antes de hacer `yield`; reserva el bloque posterior exclusivamente para liberar conexiones, cerrando transacciones limpiamente.
:::
