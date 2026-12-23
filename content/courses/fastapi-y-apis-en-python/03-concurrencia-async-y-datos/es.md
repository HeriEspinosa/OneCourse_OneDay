---
title: Concurrencia ASGI, async def y acceso a datos
slug: concurrencia-async-y-datos
objective: Elegir entre async def, def en threadpool y colas externas para evitar bloqueos del event loop y saturación de conexiones en ASGI.
minutes: 50
---

## Situación real

Una aplicación de reservas de restaurantes migra su API a FastAPI y, para «hacerla más rápida», declara todos los endpoints como `async def`. En la primera noche de viernes, con 300 peticiones por segundo, la latencia sube de 80 ms a 9 segundos y Kubernetes reinicia los contenedores porque `/healthz` no responde. La causa: dentro de los `async def` se llama a la API de pagos con `requests`, una biblioteca bloqueante, y se generan los PDF de confirmación en el mismo proceso. Además, al escalar a 12 réplicas, PostgreSQL rechaza conexiones: cada réplica abría hasta 30. El código era correcto línea a línea; el modelo de concurrencia, no.

## El concepto

FastAPI corre sobre **Starlette** y un servidor **ASGI** como Uvicorn o Granian. Cada proceso ejecuta un *event loop* de `asyncio`, y la forma de declarar cada endpoint y dependencia decide dónde se ejecuta:

| Mecanismo | Dónde se ejecuta | Cuándo usarlo | Riesgo principal |
|---|---|---|---|
| `async def` | En el *event loop* | E/S asíncrona real (`asyncpg`, `httpx.AsyncClient`, `redis.asyncio`) | Una llamada bloqueante congela todo el proceso |
| `def` | En el *threadpool* de AnyIO (40 hilos por defecto) | Bibliotecas síncronas o consultas cortas | Si se agotan los hilos, las peticiones hacen cola |
| `BackgroundTasks` | En el mismo proceso, tras responder | Tareas breves y desechables | Sin persistencia ni reintentos |
| Cola externa (Celery, Taskiq, Dramatiq) | En *workers* separados con un *broker* | Pagos, correos, PDF, inferencia larga | Requiere infraestructura, reintentos y cola de errores |

La misma regla vale para `Depends`: una dependencia `def` corre en el *threadpool* aunque el endpoint sea `async def`.

**El fallo más caro: bloquear el *event loop*.** Declarar `async def` no convierte en asíncrono el código síncrono; al contrario, elimina la red de seguridad del *threadpool*. Un `requests.get()` o un `time.sleep()` dentro de `async def` detiene todas las corrutinas del proceso, incluida la sonda de salud. Las alternativas son usar un cliente asíncrono con `await`, declarar el endpoint como `def` o enviar el trabajo de CPU a otro proceso.

**Recursos compartidos con `lifespan`.** Crear un cliente HTTP o un motor de base de datos en cada petición agota descriptores y repite negociaciones TLS. Se inicializan una vez por proceso en el gestor `lifespan` y se cierran al apagar.

**Dimensionar el *pool*.** El total de conexiones posibles es `procesos × réplicas × (pool_size + max_overflow)`. Si supera el `max_connections` de PostgreSQL, hay que reducir el *pool* o interponer un agrupador de conexiones como PgBouncer.

## Ejemplo trabajado

El equipo de reservas corrige la arquitectura:

```python
@asynccontextmanager
async def lifespan(app: FastAPI):
    engine = create_async_engine(DATABASE_URL, pool_size=5, max_overflow=2, pool_pre_ping=True)
    app.state.session_factory = async_sessionmaker(engine, expire_on_commit=False)
    app.state.http = httpx.AsyncClient(timeout=httpx.Timeout(5.0))
    try:
        yield
    finally:
        await app.state.http.aclose()
        await engine.dispose()

@router.post("/bookings", status_code=201)
async def create_booking(payload: BookingCreate, request: Request) -> BookingPublic:
    charge = await request.app.state.http.post(PAYMENTS_URL, json=payload.payment())
    booking = await booking_service.create(request.app.state.session_factory, payload, charge)
    await queue.enqueue("send_confirmation_pdf", booking.id)
    return booking
```

1. **Pagos** con `httpx.AsyncClient` y `await`, con un tiempo máximo de 5 segundos.
2. **PDF** enviados a una cola externa con reintentos: la respuesta ya no espera a generarlos.
3. **Pool:** 12 réplicas × (5 + 2) = 84 conexiones como máximo, por debajo de las 100 que admite la base de datos.

La latencia del percentil 95 vuelve a 120 ms con 300 peticiones por segundo y la sonda de salud responde siempre.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Llamadas bloqueantes dentro de `async def` | Todo el proceso se congela | Cliente asíncrono o endpoint `def` |
| Trabajo de CPU pesado en el endpoint | Latencia alta para todas las peticiones | Cola externa o proceso aparte |
| Crear clientes o motores en cada petición | Conexiones agotadas y lentitud | Recursos compartidos en `lifespan` |
| No calcular el total de conexiones al escalar | La base de datos rechaza conexiones | `réplicas × pool` bajo el límite, o PgBouncer |
| `BackgroundTasks` para pagos o correos críticos | Trabajo perdido en reinicios | Cola durable con reintentos e idempotencia |
| Llamadas externas sin tiempo máximo | Peticiones colgadas indefinidamente | Tiempos máximos explícitos |

## Criterio profesional

Antes de elegir `async def` o `def`, un profesional pregunta **qué biblioteca hace la E/S**. Si es asíncrona, usa `async def` con `await`; si es síncrona, `def`; si el trabajo es pesado o debe sobrevivir a un reinicio, una cola. Pone tiempos máximos a toda llamada externa, dimensiona los *pools* pensando en el número total de réplicas y mide con pruebas de carga antes del primer pico real, no durante. Y vigila la latencia del bucle de eventos, porque un solo bloqueo escondido en una dependencia puede degradar toda la API. Además, documenta para cada dependencia externa su tiempo máximo, su política de reintentos y qué hace la API cuando falla, para que un proveedor de pagos lento produzca un error claro para el usuario en lugar de una pantalla congelada. Por último, revisa estas decisiones cada vez que el tráfico crece en un orden de magnitud.

## Checklist

- [ ] Elegí `async def` solo cuando todas las llamadas de E/S son asíncronas.
- [ ] Envié el trabajo pesado o crítico a una cola externa con reintentos.
- [ ] Inicialicé clientes y motores una sola vez en `lifespan`.
- [ ] Calculé el máximo de conexiones con todas las réplicas.
- [ ] Puse tiempos máximos a todas las llamadas externas.
- [ ] Hice una prueba de carga antes del primer pico de tráfico.

:::callout[Idea clave]{type="key"}
E/S asíncrona, `async def`; E/S síncrona, `def`; trabajo pesado o que debe sobrevivir a un reinicio, cola externa. Y dimensiona los pools pensando en todas las réplicas.
:::
