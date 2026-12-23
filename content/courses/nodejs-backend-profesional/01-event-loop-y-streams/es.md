---
title: Event loop, streams y ciclo LTS de Node.js
slug: event-loop-y-streams
objective: Diagnosticar bloqueos del event loop, controlar contrapresión en streams y elegir la línea LTS vigente de Node.js.
minutes: 50
---

## Situación real

Lucía es desarrolladora backend en una empresa de logística. Su API en Node.js atiende el seguimiento de envíos de 40 000 clientes y, durante meses, la latencia p99 se mantuvo por debajo de 90 ms. Un lunes, el equipo comercial empieza a descargar un nuevo informe mensual de entregas en CSV comprimido. A partir de ese momento, cada descarga congela la instancia durante varios segundos: el endpoint `/healthz` deja de responder, Kubernetes reinicia el pod y los clientes que solo querían consultar un número de guía reciben errores `502`.

El código del informe parecía inocente: una función `async` que leía todas las filas, construía un único string gigante con `JSON.stringify`, lo comprimía con `zlib.gzipSync` y lo enviaba con `res.end()`. Nadie en la revisión de código vio el problema, porque la palabra `async` daba una falsa sensación de que el trabajo «corría aparte». Esta lección te enseña a ver lo que Lucía no vio: qué ejecuta realmente el hilo principal, cómo fluye la memoria en un stream y sobre qué versión de Node.js conviene construir.

## El concepto

Node.js ejecuta tu JavaScript en **un único hilo principal** gobernado por el **event loop** de **libuv**. Ese modelo escala a decenas de miles de conexiones porque la espera de red (sockets TCP, HTTP, consultas a bases de datos) se delega al sistema operativo mediante `epoll`, `kqueue` o `IOCP`, y el hilo solo despierta un callback cuando hay datos listos. Mientras ese hilo ejecuta código síncrono, en cambio, el proceso entero queda sordo: no acepta peticiones, no responde probes y no vacía búferes.

Cada vuelta del bucle recorre fases fijas: **timers** (`setTimeout`, `setInterval`), **pending callbacks**, **poll** (lectura y despacho de I/O), **check** (`setImmediate`) y **close callbacks**. Entre fase y fase se vacían por completo las colas de `process.nextTick` y de microtareas (`Promise.then`, `queueMicrotask`). Por eso un `process.nextTick` recursivo o una cadena infinita de promesas resueltas también bloquea el servidor: el bucle nunca llega a la fase `poll`.

No todo el I/O lo resuelve el sistema operativo. Las operaciones de archivo (`fs`), `dns.lookup`, la compresión asíncrona (`zlib`) y la criptografía costosa (`crypto.scrypt`, `pbkdf2`) usan el **thread pool de libuv**, con 4 hilos por defecto y ajustable con `UV_THREADPOOL_SIZE` antes de que el proceso empiece a usarlo. Si ese pool se satura, las peticiones esperan aunque la CPU esté libre.

| Tipo de carga | Impacto en el event loop | Estrategia recomendada |
|---|---|---|
| HTTP o SQL asíncronos | Nulo; la espera la gestiona el SO | Concurrencia acotada y timeouts |
| `fs.promises`, `zlib` o `crypto.scrypt` asíncronos | Ocupa el thread pool de libuv | Vigilar saturación y limitar concurrencia |
| `JSON.parse` de decenas de MB, `gzipSync`, regex con backtracking | **Bloquea todo el proceso** | Streams por fragmentos, límites de payload o `worker_threads` |

La segunda pieza son los **streams** y la **contrapresión** (*backpressure*). Cuando un productor rápido (un archivo, un cursor SQL) alimenta a un consumidor lento (un cliente móvil con mala cobertura), los fragmentos se acumulan en memoria. Cada `Writable` tiene un `highWaterMark`; cuando `write(chunk)` devuelve `false`, el productor debe pausar hasta el evento `drain`. La función `pipeline` de `node:stream/promises` hace todo esto por ti: propaga la contrapresión, destruye la cadena si un eslabón falla y cierra descriptores.

La tercera pieza es la **línea de soporte**. Hasta Node.js 26, las versiones pares eran LTS y las impares ramas *Current* de vida corta. A partir de Node.js 27 el proyecto adopta un calendario anual: cada versión mayor sale en abril, pasa a LTS en octubre y recibe 36 meses de soporte total.

| Línea | Estado en diciembre de 2026 | Fin de soporte | Uso recomendado |
|---|---|---|---|
| **Node.js 26** | Active LTS (desde oct. 2026) | Abril 2029 | Servicios nuevos; incluye Temporal por defecto, V8 14.6 y Undici 8 |
| **Node.js 24** | Maintenance LTS | Abril 2028 | Producción estable con plan de migración a 26 |
| **Node.js 22** | Maintenance LTS | Abril 2027 | Migrar este trimestre |
| **Node.js 20 y 25** | **EOL** | Expirado | Retirar; ya no recibe parches de seguridad |
| **Node.js 27** | Alpha (primera del calendario anual) | Abril 2030 | Solo pruebas de compatibilidad hasta su salida en abril de 2027 |

## Ejemplo trabajado

Lucía empieza por medir en lugar de adivinar. Activa `monitorEventLoopDelay` de `node:perf_hooks` y exporta el percentil 99 como métrica:

```ts
import { monitorEventLoopDelay } from 'node:perf_hooks';

const lag = monitorEventLoopDelay({ resolution: 20 });
lag.enable();
setInterval(() => {
  metrics.gauge('event_loop_lag_p99_ms', lag.percentile(99) / 1e6);
  lag.reset();
}, 10_000);
```

En el panel ve picos de 2,3 s de lag exactamente cuando se descarga el informe. Un perfil de CPU con `node --cpu-prof` confirma que el 92 % del tiempo de esos picos lo consumen `JSON.stringify` y `gzipSync`. El informe tiene 380 000 filas y el string final pesa 410 MB antes de comprimir, lo que además dispara la memoria del pod a 1,4 GB.

La solución sustituye el string gigante por un flujo: un cursor de la base de datos que emite filas, un `Transform` que convierte cada fila en una línea CSV y un `createGzip()` asíncrono, todo unido con `pipeline` hacia la respuesta HTTP:

```ts
import { pipeline } from 'node:stream/promises';
import { createGzip } from 'node:zlib';

res.setHeader('Content-Type', 'text/csv');
res.setHeader('Content-Encoding', 'gzip');
await pipeline(db.streamDeliveries(month), toCsvLine, createGzip(), res);
```

Tras el despliegue, el lag p99 vuelve a 18 ms durante las descargas, la memoria máxima baja a 90 MB y el liveness probe no vuelve a fallar. Si un cliente cancela la descarga a la mitad, `pipeline` destruye el cursor y libera la conexión del pool, algo que el código original nunca hacía. Como cierre, Lucía programa la migración de Node.js 22 a Node.js 26 antes de abril de 2027.

## Errores frecuentes y antipatrones

| Antipatrón | Por qué falla | Alternativa profesional |
|---|---|---|
| Envolver `gzipSync` o `JSON.stringify` masivo en una función `async` | `async` no cambia de hilo; el trabajo sigue siendo síncrono | Streams con `pipeline` o un pool acotado de `worker_threads` |
| Leer 500 MB con `fs.promises.readFile()` para reenviarlos | Carga todo en RAM y provoca OOM bajo concurrencia | `createReadStream` + `pipeline` |
| Ignorar el `false` que devuelve `res.write(chunk)` | El búfer crece sin límite ante clientes lentos | Pausar hasta `drain` o usar `pipeline` |
| Usar `.pipe()` sin gestionar errores | Un fallo intermedio deja descriptores y conexiones abiertas | `pipeline`, que destruye toda la cadena |
| Subir `UV_THREADPOOL_SIZE` a 128 «por si acaso» | Más hilos compiten por CPU y memoria sin resolver la causa | Medir saturación y limitar la concurrencia de `fs`/`crypto` |
| Mantener Node.js 20 en producción | Ya no recibe parches de seguridad | Planificar la migración a 24 o 26 con pruebas de regresión |

## Criterio profesional

Un backend profesional trata el hilo principal como un recurso escaso. La pregunta que te haces en cada revisión de código no es «¿esta función es `async`?», sino «¿cuánto tiempo de CPU síncrona consume por petición y cuánto crece con el tamaño de la entrada?». Cualquier operación cuyo coste dependa del tamaño de un archivo, de un payload o de una consulta debe procesarse por fragmentos o fuera del hilo principal.

Mide siempre antes de optimizar: el lag del event loop, el uso del thread pool y la memoria por petición te dicen dónde está el problema; el perfil de CPU te dice qué línea lo causa. Fija alertas sobre un lag p99 sostenido por encima de 50–100 ms, porque aparece mucho antes de que fallen los healthchecks.

En cuanto a versiones, elige la LTS activa para servicios nuevos y no dejes que ninguna línea llegue a su fin de soporte en producción. Con el calendario anual que llega en 2027, la cadencia de actualización se vuelve predecible: planifica una migración al año, ejecútala con la suite de pruebas y un despliegue canario, y revisa las rupturas documentadas, como la eliminación de los módulos internos `_stream_*` en Node.js 26.

## Checklist

- [ ] Mido el lag del event loop (p99) y tengo una alerta configurada.
- [ ] Ninguna ruta ejecuta trabajo síncrono cuyo coste crece con el tamaño de la entrada.
- [ ] Encadeno streams con `pipeline` y respeto la contrapresión.
- [ ] Sé qué operaciones usan el thread pool de libuv y limito su concurrencia.
- [ ] Mis servicios corren en una línea LTS con fecha de migración planificada.

:::callout[Idea clave]{type="key"}
`async` no significa «en otro hilo». El event loop atiende a miles de clientes solo si ninguno de ellos le roba CPU síncrona; procesa por fragmentos con `pipeline`, mide el lag y corre siempre sobre una línea LTS.
:::
