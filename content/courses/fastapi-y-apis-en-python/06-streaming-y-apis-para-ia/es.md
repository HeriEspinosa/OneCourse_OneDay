---
title: Streaming y APIs para IA
slug: streaming-y-apis-para-ia
objective: Diseñar endpoints de streaming con Server-Sent Events para respuestas de IA, controlando tiempos, desconexiones, costes y observabilidad.
minutes: 50
---

## Situación real

Una empresa de software de recursos humanos añade a su producto un asistente que responde preguntas sobre convenios y nóminas usando un modelo de lenguaje. La primera versión es un `POST /ask` que espera la respuesta completa del modelo, entre 15 y 40 segundos, y la devuelve de golpe. Los usuarios creen que la aplicación se ha colgado y pulsan el botón varias veces, lo que multiplica el coste. El balanceador corta las peticiones a los 30 segundos. Cuando alguien cierra la pestaña, el servidor sigue generando y pagando la respuesta hasta el final. Y a fin de mes, la factura del proveedor del modelo triplica el presupuesto, sin que nadie sepa qué clientes la generaron.

## El concepto

**Por qué *streaming*.** Los modelos de lenguaje generan el texto poco a poco. Enviarlo a medida que se produce reduce el **tiempo hasta el primer fragmento** de decenas de segundos a menos de uno, aunque el tiempo total sea el mismo.

| Opción | Dirección | Cuándo usarla |
|---|---|---|
| **Server-Sent Events (SSE)** | Servidor → cliente, sobre HTTP | Respuestas de IA, notificaciones, progreso |
| **JSON Lines** | Servidor → cliente, un objeto JSON por línea | Exportaciones grandes, integración entre servicios |
| **WebSocket** | Bidireccional | Chat en tiempo real con mensajes en ambos sentidos, colaboración |
| **Sondeo** | Cliente pregunta periódicamente | Tareas largas en segundo plano con estado en una cola |

FastAPI admite *streaming* de JSON Lines y datos binarios con `yield` desde la versión 0.134, y Server-Sent Events de forma nativa desde la 0.135, en el módulo `fastapi.sse`. SSE funciona sobre HTTP normal, atraviesa proxies y el navegador reconecta solo con `EventSource`.

**Lo que hay que controlar en un endpoint de IA:**

- **Tiempos:** un tiempo máximo hasta el primer fragmento y otro total; los *proxies* deben permitir conexiones largas y no almacenar la respuesta en búfer (en Nginx, `X-Accel-Buffering: no`).
- **Desconexiones:** si el cliente se va, hay que **cancelar** la generación para no pagar tokens que nadie leerá; en Starlette se comprueba con `await request.is_disconnected()`.
- **Latidos:** un comentario periódico (`: ping`) evita que los intermediarios cierren la conexión por inactividad.
- **Reintentos e idempotencia:** una clave de idempotencia evita generar dos veces la misma respuesta si el usuario pulsa de nuevo.
- **Costes:** límites de tokens por petición y presupuesto por cliente u organización.
- **Observabilidad:** registrar por petición el modelo, los tokens de entrada y salida, la latencia y un identificador de traza, sin guardar datos personales innecesarios.
- **Seguridad:** autenticación, límites de peticiones y validación de la entrada como en cualquier otra ruta, además de defensas contra la inyección de instrucciones.

## Ejemplo trabajado

El equipo rediseña el asistente:

```python
async def answer_events(request: Request, question: Question, user: User) -> AsyncIterator[str]:
    budget = await budgets.reserve(user.org_id, max_tokens=800)
    async with asyncio.timeout(60):
        async for chunk in llm.stream(question.text, max_tokens=800):
            if await request.is_disconnected():
                await budgets.release_unused(budget)
                return
            yield f"data: {json.dumps({'text': chunk.text})}\n\n"
    yield "event: done\ndata: {}\n\n"

@router.post("/ask")
async def ask(request: Request, question: Question, user: CurrentUserDep) -> StreamingResponse:
    return StreamingResponse(answer_events(request, question, user),
                             media_type="text/event-stream",
                             headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"})
```

1. El primer fragmento llega en menos de un segundo y el usuario ve la respuesta formarse.
2. Si cierra la pestaña, la generación se detiene y se libera el presupuesto no usado.
3. Cada organización tiene un presupuesto mensual de tokens y la interfaz desactiva el botón mientras hay una respuesta en curso.
4. Cada petición registra organización, modelo, tokens y latencia: a fin de mes, el coste se reparte por cliente y se detecta que el 60 % venía de una integración que repetía preguntas, lo que se resuelve con una caché.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Esperar la respuesta completa del modelo | Usuarios que creen que la aplicación se colgó | *Streaming* con SSE |
| No cancelar al desconectarse el cliente | Se pagan tokens que nadie lee | Comprobar la desconexión y cancelar |
| *Proxy* que almacena la respuesta en búfer | El *streaming* llega de golpe al final | Desactivar el búfer en el *proxy* |
| Sin límites de tokens ni presupuesto | Facturas imprevisibles | Límites por petición y por cliente |
| Reintentos sin idempotencia | Respuestas y costes duplicados | Clave de idempotencia |
| No registrar tokens ni latencia | Imposible saber quién genera el coste | Métricas por petición con traza |

## Criterio profesional

Un endpoint de IA es una ruta **cara, lenta e impredecible**, y se diseña como tal. Un profesional optimiza primero la percepción del usuario con *streaming*, después protege el coste con límites, cancelación e idempotencia, y por último hace visible todo con métricas por cliente. Elige SSE cuando la comunicación va del servidor al cliente y reserva WebSocket para conversaciones realmente bidireccionales. Prueba el comportamiento con el *proxy* y el balanceador reales, porque muchos problemas de *streaming* solo aparecen allí. Y trata la entrada del usuario y la salida del modelo como datos no confiables, con las mismas validaciones que cualquier otra parte de la API. Por último, acuerda con producto qué es una buena respuesta y mantiene un conjunto de preguntas de prueba con respuestas esperadas, para que cambiar de modelo, de instrucciones o de proveedor sea una decisión medida y no un salto de fe.

## Checklist

- [ ] Envié la respuesta del modelo con *streaming* (SSE o JSON Lines).
- [ ] Configuré tiempos máximos y desactivé el búfer del *proxy*.
- [ ] Cancelé la generación cuando el cliente se desconecta.
- [ ] Apliqué límites de tokens y presupuesto por cliente.
- [ ] Usé claves de idempotencia para los reintentos.
- [ ] Registré modelo, tokens, latencia y traza en cada petición.

:::callout[Idea clave]{type="key"}
Una ruta de IA es cara y lenta: transmite la respuesta con SSE, cancela cuando el cliente se va, limita tokens y presupuesto, y mide el coste de cada petición.
:::
