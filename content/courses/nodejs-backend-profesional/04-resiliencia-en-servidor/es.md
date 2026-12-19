---
title: Resiliencia, timeouts y defensa contra fallos en producción
slug: resiliencia-en-servidor
objective: Mitigar incidentes de latencia y caídas en APIs Node.js aplicando timeouts, aislamiento de CPU y degradación segura.
minutes: 45
---

## Efecto dominó en una API Node.js bajo carga

En un servidor de hilo único con recursos compartidos, un fallo localizado suele escalar rápido a caída total. Las tres causas raíz más frecuentes en producción se amplifican entre sí:

1. **Llamadas externas sin timeout:** un `fetch()` o consulta SQL sin límite de tiempo retiene sockets, promesas y conexiones del pool cuando un proveedor se degrada.
2. **Bloqueo del event loop:** una compresión síncrona, serialización de decenas de megabytes o expresión regular vulnerable a ReDoS congela todos los endpoints y provoca que el orquestador reinicie pods al fallar `/healthz`.
3. **Caídas y despliegues sin cierre limpio:** matar el proceso sin drenar conexiones o usar un `keepAliveTimeout` menor que el del balanceador produce ráfagas de `502 Bad Gateway`.

## Capas de defensa y presupuestos en producción

Cada frontera de red, memoria y cómputo requiere límites explícitos antes de salir a producción:

| Mecanismo | Qué protege | Configuración concreta en Node.js |
|---|---|---|
| **Timeouts de cliente** | Sockets y pool de conexiones | `fetch(url, { signal: AbortSignal.timeout(4000) })` |
| **Timeouts de servidor** | Ataques *slowloris* y carreras `502` | Ajustar `headersTimeout`, `requestTimeout` y `keepAliveTimeout` > balanceador (p. ej. 65 s vs 60 s) |
| **Límites de entrada** | Memoria RAM y parser JSON | Limitar tamaño de body (p. ej. 256 KB en JSON) y concurrencia máxima por instancia |
| **Reintentos seguros** | Fallos transitorios (`503`, `429`, red) | *Exponential backoff* + *jitter*, máx. 2–3 intentos, solo en operaciones idempotentes |
| **Circuit breaker y bulkhead** | Cascada ante proveedor caído | Estados *closed → open → half-open*; responder rápido `503` (RFC 9457) con `Retry-After` |
| **Aislamiento de CPU** | Latencia p99 del event loop | Streams con `pipeline()`, `worker_threads` acotados o cola asíncrona externa |

```ts
const controller = AbortSignal.any([
  requestSignal,
  AbortSignal.timeout(4_000),
]);

const response = await fetch('https://tax.partner.internal/stamp', {
  method: 'POST',
  body: payload,
  signal: controller,
});
```

Propagar `requestSignal` con `AbortSignal.any()` cancela la llamada saliente en cuanto el cliente cierra la conexión, evitando trabajo fantasma en el servidor. Cuando el proveedor supera el umbral de fallos, el **circuit breaker** pasa a estado *open* para fallar rápido sin agotar sockets y prueba recuperación controlada en *half-open*.

## Errores fatales y antipatrones que empeoran un incidente

- `✗` Reintentar de inmediato en bucle cerrado (*retry storm*): multiplica el tráfico justo cuando el proveedor está saturado, y reintentar `400`/`422` o cobros sin `Idempotency-Key` duplica efectos secundarios.
- `✗` Ignorar excepciones con `process.on('uncaughtException', () => {})`: el proceso sigue atendiendo tráfico en un estado de memoria inconsistente.
- `✓` Registrar errores fatales y `unhandledRejection` en logs JSON estructurados correlacionados con `traceparent` (W3C Trace Context), iniciar un drenaje acotado y salir con código `1` para que el orquestador levante una réplica sana.

:::callout[Presupuesto de tiempo de extremo a extremo]{type="key"}
La suma de todos los timeouts y reintentos hacia dependencias internas debe ser siempre menor que el timeout configurado en el API gateway o balanceador. Si tu servicio reintenta durante 25 segundos y el gateway corta a los 15, tu backend consume CPU y base de datos generando respuestas que nadie recibirá.
:::
