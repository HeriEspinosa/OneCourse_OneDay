---
title: Concurrencia ASGI, async def y acceso a datos
slug: concurrencia-async-y-datos
objective: Elegir entre async def, def en threadpool y colas externas para evitar bloqueos del event loop y saturación de conexiones en ASGI.
minutes: 45
---

## Cómo despacha peticiones FastAPI bajo ASGI

FastAPI corre sobre **Starlette** y un servidor **ASGI** (como Uvicorn o Granian). Cada proceso worker ejecuta un único hilo con un *event loop* de `asyncio`, pero el modo en que declaras cada endpoint y cada dependencia cambia por completo su ejecución:

| Mecanismo | Dónde se ejecuta | Cuándo usarlo | Cuello de botella principal |
|---|---|---|---|
| `async def` | Directamente en el *event loop* | E/S asíncrona real (`asyncpg`, `psycopg` async, `httpx.AsyncClient`, `redis.asyncio`) | Cualquier llamada bloqueante congela el worker entero |
| `def` síncrono | En el *threadpool* de AnyIO (40 hilos por defecto) | Drivers síncronos (`psycopg2`, SDKs legacy) o consultas cortas sin `await` | Si saturas los 40 hilos, las nuevas peticiones `def` hacen cola |
| `BackgroundTasks` | En el mismo proceso tras responder | Tareas efímeras no críticas (métrica local, invalidación leve) | Sin persistencia ni reintentos; se pierde ante reinicio u OOM |
| Cola externa (Celery, Taskiq, Dramatiq) | Workers separados con *broker* | Pagos, correos, webhooks, PDFs o inferencia LLM larga | Requiere infraestructura de cola, reintentos y *dead-letter queue* |

La misma regla aplica a `Depends`: una dependencia `def` corre en el *threadpool* incluso si el endpoint que la consume es `async def`.

## El fallo más caro: bloquear el event loop

Declarar `async def` no hace mágico un código síncrono; al contrario, elimina la red de seguridad del *threadpool*:

- ✗ `async def get_quote(): return requests.get(url).json()` o `time.sleep(2)` dentro de `async def`: el *event loop* se detiene por completo y ninguna otra corrutina de ese worker avanza, ni siquiera `/healthz`, provocando reinicios falsos del orquestador.
- ✓ Usa clientes asíncronos reales (`await http_client.get(url)`) en `async def`, o declara el endpoint como `def` normal cuando dependas de una biblioteca bloqueante. Si la tarea es intensiva en CPU (compresión, modelos pesados), descárgala a un proceso o cola externa.

## Ciclo de vida lifespan y tamaño de pools

Crear un cliente HTTP o un motor de base de datos por petición agota descriptores de archivo y abre *handshakes* TLS innecesarios. Inicializa los recursos compartidos una sola vez por worker en el gestor de contexto `lifespan`:

```python
from contextlib import asynccontextmanager
import httpx
from fastapi import FastAPI
from sqlalchemy.ext.asyncio import async_sessionmaker, create_async_engine

@asynccontextmanager
async def lifespan(app: FastAPI):
    engine = create_async_engine(DATABASE_URL, pool_size=10, max_overflow=5, pool_pre_ping=True)
    app.state.session_factory = async_sessionmaker(engine, expire_on_commit=False)
    app.state.http = httpx.AsyncClient(timeout=httpx.Timeout(5.0))
    try:
        yield
    finally:
        await app.state.http.aclose()
        await engine.dispose()

app = FastAPI(lifespan=lifespan)
```

Dimensiona siempre el pool por el total de procesos: `conexiones_máximas = workers × (pool_size + max_overflow)`. Ocho workers con `pool_size=20` y `max_overflow=10` pueden abrir hasta 240 conexiones simultáneas contra PostgreSQL y saturar `max_connections` si no ajustas los límites o interpones PgBouncer.

## BackgroundTasks frente a colas durables

`BackgroundTasks` corre dentro del mismo worker después de enviar la respuesta HTTP. No persiste en disco, no reintenta fallos de red y desaparece si Kubernetes detiene el contenedor durante un despliegue. Resérvalo para trabajo desechable; todo proceso que deba garantizar entrega o superar pocos segundos pertenece a una cola durable con idempotencia.

:::callout[Regla rápida para no congelar el worker]{type="key"}
Biblioteca de E/S asíncrona → `async def` con `await`. Biblioteca de E/S síncrona → `def`. Trabajo de CPU pesado o que debe sobrevivir a un reinicio → cola de workers externa.
:::
