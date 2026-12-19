---
title: Testing, paginación, RFC 9457 y despliegue ASGI
slug: testing-y-despliegue-asgi
objective: Probar endpoints con dependency_overrides y diseñar paginación determinista, errores RFC 9457 y despliegue ASGI en producción.
minutes: 50
---

## Pruebas deterministas sin mocks frágiles

En FastAPI no necesitas parchear módulos internos con `monkeypatch`: sustituye dependencias en el límite de inyección mediante `app.dependency_overrides`. Así cambias la sesión de base de datos, el usuario autenticado o un cliente externo conservando toda la validación HTTP y Pydantic real.

- Usa `with TestClient(app) as client:` (basado en `httpx`) para pruebas síncronas rápidas: el bloque `with` garantiza que se ejecute `lifespan`.
- Usa `httpx.AsyncClient(transport=ASGITransport(app=app), base_url="http://test")` con `pytest-asyncio` cuando tus tests compartan un *event loop* y un pool asíncrono real (recuerda que `httpx` moderno eliminó el antiguo parámetro directo `app=`).
- Aísla cada test contra una base de datos real envolviéndolo en una transacción con `rollback` al terminar la fixture, en lugar de sustituir PostgreSQL por SQLite y ocultar diferencias de dialecto o bloqueos.

## Paginación por offset frente a cursor (keyset)

| Criterio | Offset (`?limit=20&offset=4000`) | Cursor / Keyset (`?limit=20&cursor=...`) |
|---|---|---|
| Coste en páginas profundas | Degrada linealmente (`O(offset)` filas descartadas) | Constante con índice compuesto (`O(log n)`) |
| Estabilidad ante altas/bajas | Duplica o salta registros entre páginas | Consistente y determinista con desempate `(created_at, id)` |
| Detectar si hay más páginas | Suele requerir `COUNT(*)` costoso | Pide `limit + 1` filas y comprueba `len(rows) > limit` |
| Salto directo a página N | Soportado | No nativo (orientado a navegación secuencial o *feeds*) |

Codifica el cursor como cadena opaca (por ejemplo Base64 URL-safe de `created_at|id`) y usa siempre un segundo criterio único (`id`) para desempatar marcas de tiempo idénticas.

## Errores estandarizados con RFC 9457

Por defecto FastAPI devuelve `{"detail": "..."}`. En producción conviene unificar todos los errores bajo **RFC 9457** (*Problem Details for HTTP APIs*, sucesor de RFC 7807) con `Content-Type: application/problem+json` y los miembros estándar `type`, `title`, `status`, `detail` e `instance`. Los clientes distinguen el tipo de fallo por la URI estable en `type` (nunca analizando texto traducido en `detail`) y puedes añadir miembros de extensión como `errors` o `trace_id` para correlacionar trazas.

```python
import httpx
import pytest
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse

@app.exception_handler(ValueError)
async def value_error_handler(request: Request, exc: ValueError) -> JSONResponse:
    return JSONResponse(
        status_code=400,
        media_type="application/problem+json",
        content={
            "type": "https://api.example.com/problems/invalid-input",
            "title": "Invalid request parameters",
            "status": 400,
            "detail": str(exc),
            "instance": str(request.url.path),
        },
    )

@pytest.fixture
async def client(test_session):
    app.dependency_overrides[get_db] = lambda: test_session
    transport = httpx.ASGITransport(app=app)
    try:
        async with httpx.AsyncClient(transport=transport, base_url="http://test") as ac:
            yield ac
    finally:
        app.dependency_overrides.clear()
```

## Despliegue ASGI en producción

Ejecuta la aplicación con `uvicorn app.main:app --host 0.0.0.0 --port 8000` (o `fastapi run`), nunca con `--reload`. Separa la sonda de vida (`/healthz`, rápida y sin consultar la base de datos) de la sonda de preparación (`/readyz`, que verifica la conectividad del pool) y configura `--timeout-graceful-shutdown` para drenar peticiones activas sin cortes durante un despliegue rodante.

- ✗ Desplegar múltiples workers dentro de un contenedor pequeño sin ajustar límites de memoria ni pools de base de datos, o activar `--reload` en producción.
- ✓ En Kubernetes o ECS, prefiere **un worker por contenedor** y escala horizontalmente con réplicas; en máquinas virtuales dedicadas usa `--workers` acorde a los núcleos de CPU. Detrás de Nginx, Envoy o ALB, habilita `--proxy-headers` restringiendo `--forwarded-allow-ips` a la red del proxy y define `--timeout-keep-alive` y `--limit-concurrency`.

:::callout[Limpia siempre dependency_overrides en teardown]{type="warning"}
Si olvidas ejecutar `app.dependency_overrides.clear()` en un `finally` de tu fixture de `pytest`, un usuario falso o una base en memoria se filtrará al resto de la suite y producirá falsos positivos dependientes del orden.
:::
