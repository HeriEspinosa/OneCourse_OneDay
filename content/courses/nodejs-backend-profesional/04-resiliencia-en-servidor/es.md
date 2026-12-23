---
title: Resiliencia, timeouts y defensa contra fallos en producción
slug: resiliencia-en-servidor
objective: Mitigar incidentes de latencia y caídas en APIs Node.js aplicando timeouts, aislamiento de CPU y degradación segura.
minutes: 50
---

## Situación real

Rodrigo está de guardia en una empresa de software de facturación electrónica. Cada factura que emite la API debe timbrarse con un proveedor fiscal externo. Un viernes a las 18:10, el proveedor empieza a responder en 30 segundos en lugar de 300 ms. La API de Rodrigo no tiene timeout en esa llamada, así que cada petición retiene un socket y una conexión del pool de base de datos mientras espera. En cuatro minutos el pool se agota, las rutas que nada tienen que ver con el timbrado (consultar clientes, descargar PDF) también se quedan esperando y el gateway empieza a cortar a los 15 segundos con `504`.

Para empeorar las cosas, el cliente HTTP reintenta automáticamente tres veces sin espera, de modo que el proveedor degradado recibe cuatro veces más tráfico justo cuando menos puede atenderlo. Un fallo localizado en una dependencia se ha convertido en una caída total. Esta lección trata de cómo poner límites explícitos para que un problema ajeno no se convierta en tu incidente.

## El concepto

En un servidor de hilo único con recursos compartidos, los fallos se propagan en cadena. Las tres causas raíz más frecuentes se amplifican entre sí: **llamadas externas sin timeout**, que retienen sockets y conexiones; **bloqueo del event loop**, que congela todas las rutas y hace fallar el liveness probe; y **reinicios sin cierre limpio**, que añaden ráfagas de `502` a cada intento de recuperación.

La defensa consiste en poner un límite a cada recurso:

| Mecanismo | Qué protege | Configuración en Node.js |
|---|---|---|
| **Timeouts de cliente** | Sockets y pool de conexiones | `fetch(url, { signal: AbortSignal.timeout(4000) })` |
| **Timeouts de servidor** | *Slowloris* y carreras con el balanceador | `headersTimeout`, `requestTimeout` y `keepAliveTimeout` por encima del balanceador |
| **Límites de entrada** | Memoria y parser JSON | Tamaño máximo de body (p. ej. 256 KB) y concurrencia por instancia |
| **Reintentos seguros** | Fallos transitorios (`503`, `429`, red) | *Exponential backoff* con *jitter*, 2–3 intentos, solo operaciones idempotentes |
| **Circuit breaker** | Cascada ante un proveedor caído | Estados *closed → open → half-open*; fallar rápido con `503` y `Retry-After` |
| **Bulkhead** | Aislamiento entre funcionalidades | Pool o límite de concurrencia propio por dependencia |
| **Aislamiento de CPU** | Latencia del event loop | `pipeline()`, `worker_threads` acotados o colas externas |

Todos estos límites se rigen por un **presupuesto de tiempo de extremo a extremo**: la suma de timeouts, esperas entre reintentos y procesamiento debe ser menor que el timeout del gateway. Si no, tu servicio consume CPU y conexiones generando respuestas que nadie recibirá.

Con `AbortSignal.any()` combinas la cancelación del cliente con el timeout propio, de modo que si el usuario cierra la conexión, la llamada saliente se cancela y no queda trabajo fantasma:

```ts
const signal = AbortSignal.any([requestSignal, AbortSignal.timeout(4_000)]);
const response = await fetch('https://tax.partner.internal/stamp', {
  method: 'POST',
  body: payload,
  signal,
});
```

## Ejemplo trabajado

Tras el incidente, Rodrigo rediseña la llamada de timbrado partiendo del presupuesto. El gateway corta a los 15 s, así que reserva 2 s para el resto de la petición y deja 13 s para el proveedor. Con un timeout de 4 s por intento, 2 intentos y una espera de entre 200 y 400 ms con *jitter*, el peor caso es 4 + 0,4 + 4 = 8,4 s: cabe con margen.

Después añade un circuit breaker: si en una ventana de 20 peticiones falla más del 50 %, el circuito pasa a *open* y durante 30 s responde de inmediato `503` con `Content-Type: application/problem+json` y `Retry-After: 30`, sin tocar al proveedor. Pasado ese tiempo entra en *half-open*, deja pasar una petición de prueba y vuelve a *closed* si tiene éxito. Las facturas no timbradas se guardan con estado `pending_stamp` en una cola, y un worker las reintenta cuando el proveedor se recupera, usando una `Idempotency-Key` por factura para no timbrar dos veces.

Por último, aplica un bulkhead: el timbrado solo puede usar 10 conexiones simultáneas del pool de 40. En el siguiente episodio de lentitud del proveedor, la latencia p99 de las rutas de clientes y PDF se mantiene en 120 ms, el gateway no registra ningún `504` y las 1800 facturas pendientes se timbran solas en 11 minutos cuando el proveedor se normaliza.

## Errores frecuentes y antipatrones

| Antipatrón | Consecuencia | Alternativa profesional |
|---|---|---|
| Llamadas salientes sin timeout | Sockets y conexiones retenidos hasta agotar el pool | `AbortSignal.timeout` en cada llamada |
| Reintentar al instante en bucle (*retry storm*) | Multiplica la carga sobre un proveedor saturado | Backoff exponencial con jitter y máximo de intentos |
| Reintentar `400`, `422` o cobros sin `Idempotency-Key` | Duplica efectos secundarios o repite errores del cliente | Reintentar solo fallos transitorios en operaciones idempotentes |
| Timeouts que suman más que el del gateway | Trabajo que nadie recibe y saturación interna | Presupuesto de tiempo de extremo a extremo |
| `process.on('uncaughtException', () => {})` | El proceso sigue atendiendo en estado inconsistente | Registrar, drenar de forma acotada y salir con `1` |
| Subir el timeout del liveness para ocultar bloqueos | Los usuarios siguen esperando y el problema persiste | Diagnosticar el bloqueo con perfil de CPU y métricas de lag |

## Criterio profesional

La resiliencia no consiste en evitar todos los fallos, sino en decidir de antemano cómo falla tu sistema. Ante cada dependencia te preguntas: ¿cuánto tiempo estoy dispuesto a esperar?, ¿qué pasa si no responde?, ¿puedo responder algo útil sin ella? Las respuestas se convierten en timeouts, en un circuit breaker y en una degradación concreta, como encolar el trabajo o servir datos en caché.

Reintenta con disciplina: solo errores transitorios, solo operaciones idempotentes y siempre con espera creciente y aleatoria. Un reintento sin control es la forma más rápida de convertir una degradación ajena en una caída propia.

Ante errores fatales, prioriza la consistencia sobre la disponibilidad del proceso: registra el error con su `traceparent`, inicia un drenaje acotado y deja que el orquestador levante una réplica sana. Un proceso que sigue vivo con la memoria corrupta es más peligroso que uno que se reinicia.

## Checklist

- [ ] Toda llamada saliente tiene timeout y se cancela si el cliente se desconecta.
- [ ] La suma de timeouts y reintentos cabe en el timeout del gateway.
- [ ] Los reintentos usan backoff con jitter y solo en operaciones idempotentes.
- [ ] Las dependencias críticas tienen circuit breaker y límite de concurrencia propio.
- [ ] Los errores fatales se registran y provocan un reinicio ordenado.

:::callout[Idea clave]{type="key"}
Pon un límite a cada recurso y un presupuesto a cada petición: timeouts, reintentos disciplinados, circuit breakers y bulkheads impiden que el fallo de una dependencia se convierta en la caída de todo tu servicio.
:::
