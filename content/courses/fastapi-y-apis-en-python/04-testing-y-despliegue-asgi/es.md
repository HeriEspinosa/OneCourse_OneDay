---
title: Testing, paginación, RFC 9457 y despliegue ASGI
slug: testing-y-despliegue-asgi
objective: Probar endpoints con dependency_overrides y diseñar paginación determinista, errores RFC 9457 y despliegue ASGI en producción.
minutes: 50
---

## Situación real

La API de un marketplace de segunda mano tiene 600 pruebas que tardan 25 minutos porque cada una parchea módulos internos con `monkeypatch` y usa SQLite en lugar de PostgreSQL. Las pruebas pasan, pero en producción fallan las consultas con `ILIKE` y los bloqueos de filas, que SQLite no tiene. La aplicación móvil muestra anuncios repetidos al desplazarse, porque la paginación por `offset` salta o duplica elementos cuando entran anuncios nuevos. Cada error devuelve un formato distinto (`{"detail": ...}`, `{"error": ...}`, texto plano). Y en el último despliegue se cortaron cientos de peticiones porque los contenedores se apagaron sin esperar a que terminaran.

## El concepto

**Pruebas en la frontera de inyección.** En FastAPI no hace falta parchear módulos internos: se sustituyen dependencias con `app.dependency_overrides`, conservando toda la validación HTTP y de Pydantic.

- `with TestClient(app) as client:` ejecuta `lifespan` y sirve para pruebas síncronas rápidas.
- `httpx.AsyncClient(transport=ASGITransport(app=app), base_url="http://test")` sirve para pruebas asíncronas que comparten el *event loop*.
- Cada prueba se aísla contra un PostgreSQL real dentro de una transacción que se deshace al terminar, en lugar de sustituirlo por SQLite.
- `app.dependency_overrides.clear()` va siempre en un `finally`, o una sustitución se filtra al resto de pruebas.

**Paginación por cursor.**

| Criterio | Offset (`?offset=4000`) | Cursor (`?cursor=...`) |
|---|---|---|
| Coste en páginas profundas | Crece con el desplazamiento | Constante con un índice compuesto |
| Estabilidad ante altas y bajas | Duplica o salta elementos | Determinista con desempate `(created_at, id)` |
| ¿Hay más páginas? | Suele requerir `COUNT(*)` | Pedir `limit + 1` filas |
| Saltar a la página N | Sí | No: navegación secuencial |

El cursor se codifica como una cadena opaca (por ejemplo, Base64 URL-safe de `created_at|id`) y siempre incluye un criterio único para desempatar.

**Errores con RFC 9457.** Se unifican todos los errores bajo *Problem Details for HTTP APIs*, con `Content-Type: application/problem+json` y los miembros `type`, `title`, `status`, `detail` e `instance`. Los clientes distinguen el error por la URI estable de `type`, nunca por el texto de `detail`, y se pueden añadir extensiones como `errors` o `trace_id`.

**Despliegue ASGI.** En producción se ejecuta con `fastapi run` o `uvicorn app.main:app`, nunca con `--reload`.

- Sonda de vida (`/healthz`) rápida y sin base de datos; sonda de preparación (`/readyz`) que comprueba las dependencias.
- `--timeout-graceful-shutdown` para terminar las peticiones en curso durante un despliegue.
- En Kubernetes, **un proceso por contenedor** y escalado con réplicas.
- Detrás de un proxy, `--proxy-headers` con `--forwarded-allow-ips` restringido a la red del proxy. Desde FastAPI 0.146, la ruta base se indica con `fastapi run --root-path`.

## Ejemplo trabajado

El equipo del marketplace rehace sus pruebas y su API:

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
    await create_listing(client)                       # entra un anuncio nuevo
    second = (await client.get(f"/v1/listings?limit=20&cursor={first['next_cursor']}")).json()
    ids = [x["id"] for x in first["items"] + second["items"]]
    assert len(ids) == len(set(ids))                   # sin duplicados
```

Las pruebas usan PostgreSQL en un contenedor con transacciones que se deshacen y bajan de 25 a 4 minutos porque ya no recrean la base de datos en cada caso. La paginación por cursor elimina los duplicados. Un único manejador de excepciones devuelve todos los errores en formato RFC 9457 con `trace_id`. Y el despliegue usa `--timeout-graceful-shutdown 30` y una sonda `/readyz`, de modo que ningún contenedor recibe tráfico antes de estar listo ni se apaga con peticiones a medias.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Parchear módulos internos con `monkeypatch` | Pruebas frágiles acopladas a la implementación | `dependency_overrides` |
| SQLite en lugar de PostgreSQL en las pruebas | Errores de dialecto solo en producción | PostgreSQL real con transacciones deshechas |
| No limpiar `dependency_overrides` | Pruebas que dependen del orden | `clear()` en un `finally` |
| Paginación por `offset` en listados que cambian | Elementos duplicados o saltados | Cursor con desempate único |
| Formatos de error distintos por ruta | Clientes llenos de casos especiales | RFC 9457 en un manejador único |
| `--reload` o varios procesos por contenedor pequeño | Inestabilidad y memoria agotada | Un proceso por contenedor y réplicas |

## Criterio profesional

Un equipo profesional prueba **el comportamiento HTTP real** con las mismas validaciones que verá el cliente, y sustituye solo lo que está en el borde: la base de datos de pruebas, el usuario autenticado o un servicio externo. Elige la paginación según el uso: cursor para listados que cambian y desplazamiento infinito, *offset* solo para tablas administrativas pequeñas. Define un único formato de error y lo documenta en OpenAPI. Y trata el despliegue como parte del producto: sondas que dicen la verdad, apagado ordenado y configuración del proxy revisada, porque un despliegue que corta peticiones es un error que ven los usuarios. Además, mantiene la batería de pruebas lo bastante rápida para ejecutarla en cada cambio, porque una batería que tarda media hora acaba saltándose. Cuando un incidente en producción revela un hueco, el primer paso de la corrección es una prueba que lo reproduce.

## Checklist

- [ ] Sustituí dependencias con `dependency_overrides` y las limpié en un `finally`.
- [ ] Probé contra el mismo motor de base de datos que producción.
- [ ] Implementé paginación por cursor con un desempate único.
- [ ] Unifiqué los errores con RFC 9457 y `application/problem+json`.
- [ ] Separé las sondas de vida y de preparación.
- [ ] Configuré el apagado ordenado y las cabeceras del proxy.

:::callout[Idea clave]{type="key"}
Prueba en la frontera de inyección contra la base de datos real, pagina con cursores deterministas, unifica los errores con RFC 9457 y despliega con sondas y apagado ordenado.
:::
