---
title: Rutas, inyección de dependencias y OpenAPI 3.1
slug: rutas-dependencias-y-openapi
objective: Estructurar enrutadores modulares con Depends, códigos HTTP precisos, OpenAPI 3.1 y response_model sin exponer campos internos.
minutes: 50
---

## Situación real

La API de pedidos de una tienda de alimentación empezó con cinco rutas en `main.py`. Dos años después tiene 140 en el mismo archivo. Cada ruta abre su propia conexión a la base de datos y comprueba el token a su manera; tres de ellas olvidaron hacerlo. Un `DELETE` devuelve `200` con un cuerpo vacío, otro `204`, y un tercero `200` con el objeto borrado. El equipo de la aplicación móvil genera su cliente a partir de `/openapi.json`, pero la documentación dice que `GET /orders/{id}` devuelve `Order`, el modelo interno con el margen de beneficio y las notas de fraude. Nadie se atreve a tocar nada porque cualquier cambio rompe algo en otro sitio.

## El concepto

**Enrutadores por dominio.** Cada recurso vive en un `APIRouter` propio con prefijo, etiquetas para la documentación y dependencias comunes. `main.py` solo ensambla los módulos con `app.include_router(...)`. Si todas las rutas de un enrutador requieren autenticación, se declara `dependencies=[Depends(require_auth)]` en el enrutador y se ejecuta en cada petición, aunque el *handler* no use el usuario.

**Inyección con `Depends`.** FastAPI resuelve un grafo de dependencias en cada petición:

- **Caché por petición:** si `get_current_user` y `audit_log` dependen de `get_db`, FastAPI ejecuta `get_db` una sola vez y comparte la sesión.
- **Limpieza con `yield`:** lo anterior a `yield` prepara el recurso; el bloque `finally` lo libera al terminar, incluso si hay excepciones. Desde FastAPI 0.121, `Depends(..., scope="request")` permite cerrar el recurso antes de enviar la respuesta.
- **Alias con `Annotated`:** `DbDep = Annotated[Session, Depends(get_db)]` evita repetir firmas largas y facilita las pruebas.

**Códigos HTTP precisos.** El código por defecto es `200`; conviene explicitar la semántica de cada operación:

| Escenario | Código | Detalle |
|---|---|---|
| Recurso creado con `POST` | `201 Created` | Devuelve la representación pública creada |
| Borrado sin cuerpo | `204 No Content` | Respuesta vacía |
| Credencial ausente o caducada | `401 Unauthorized` | Con cabecera `WWW-Authenticate: Bearer` |
| Autenticado sin permiso | `403 Forbidden` | Sin revelar si existen recursos ajenos |
| Conflicto de estado o unicidad | `409 Conflict` | Correo duplicado, pedido ya enviado |

Desde FastAPI 0.122, las clases de seguridad integradas devuelven `401` (no `403`) cuando falta la credencial, como indica el estándar HTTP.

**`response_model` contra las fugas.** Declarar `response_model=OrderPublic`, o un tipo de retorno equivalente, hace que Pydantic valide la salida y **recorte** cualquier atributo no declarado. Devolver la entidad de base de datos sin contrato expone columnas internas, uno de los riesgos del OWASP API Security Top 10.

**OpenAPI 3.1 como artefacto vivo.** A partir de los enrutadores, modelos y el diccionario `responses={404: {"model": ProblemDetail}}`, FastAPI publica `/openapi.json`. Se usa para generar clientes tipados y para detectar en integración continua cambios que rompen el contrato. En APIs privadas, `/docs` y `/openapi.json` se desactivan o se protegen.

## Ejemplo trabajado

El equipo divide la aplicación en enrutadores (`orders`, `customers`, `catalog`) y centraliza las dependencias:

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

La autenticación ya no depende de que cada desarrollador la recuerde: está en el enrutador. Todos los `DELETE` devuelven `204`. `OrderPublic` excluye el margen y las notas de fraude. En integración continua, una comparación del `openapi.json` con la versión anterior bloquea cualquier cambio incompatible, como eliminar un campo, sin crear una versión nueva de la API.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Todas las rutas en `main.py` | Acoplamiento y cambios arriesgados | Un `APIRouter` por dominio |
| Autenticación repetida en cada *handler* | Rutas que la olvidan | Dependencia a nivel de enrutador |
| Devolver la entidad de base de datos | Exposición de campos internos | `response_model` con un contrato público |
| Códigos inconsistentes entre rutas | Clientes llenos de casos especiales | Tabla de códigos acordada por el equipo |
| Lanzar errores después del `yield` | El cliente ya recibió la respuesta | Validar y lanzar `HTTPException` antes del `yield` |
| `/docs` abierto en una API privada | Mapa completo para un atacante | Desactivar o proteger la documentación |

## Criterio profesional

Una API profesional es **predecible**: el mismo tipo de operación devuelve siempre el mismo código, los errores tienen la misma forma y la documentación coincide con lo que se devuelve. El equipo define estas convenciones una vez y las aplica con herramientas, no con memoria: dependencias en los enrutadores, contratos de salida obligatorios y comprobaciones automáticas del esquema OpenAPI. Trata `openapi.json` como un producto que consumen otros equipos y versiona los cambios incompatibles. Y mantiene las dependencias pequeñas y con una sola responsabilidad, porque son las piezas que más se reutilizan y las que más se sustituyen en las pruebas.

## Checklist

- [ ] Organicé las rutas en un `APIRouter` por dominio.
- [ ] Declaré la autenticación como dependencia del enrutador.
- [ ] Usé `yield` con `finally` para liberar recursos.
- [ ] Definí `status_code` explícito en cada operación.
- [ ] Declaré `response_model` o un tipo de retorno público en cada ruta.
- [ ] Protegí la documentación y comprobé los cambios de OpenAPI en integración continua.

:::callout[Idea clave]{type="key"}
Enrutadores por dominio, dependencias reutilizables, códigos HTTP coherentes y un contrato de salida en cada ruta: así la API es predecible y OpenAPI dice la verdad.
:::
