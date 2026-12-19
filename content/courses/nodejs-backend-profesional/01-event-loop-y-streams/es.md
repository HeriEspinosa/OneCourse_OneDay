---
title: Event loop, streams y ciclo LTS de Node.js
slug: event-loop-y-streams
objective: Diagnosticar bloqueos del event loop, controlar contrapresión en streams y elegir la línea LTS vigente de Node.js.
minutes: 45
---

## Un hilo de JavaScript sobre I/O asíncrono de libuv

Node.js ejecuta tu código JavaScript en un único hilo principal impulsado por el **event loop** de **libuv**. Ese modelo escala a decenas de miles de conexiones simultáneas porque las operaciones de red (sockets TCP, HTTP, consultas a bases de datos) se delegan al sistema operativo (`epoll`, `kqueue` o `IOCP`) y solo despiertan un callback cuando hay datos listos.

Cada iteración del bucle atraviesa fases bien definidas: **timers** (`setTimeout`, `setInterval`), **pending callbacks**, **poll** (lectura y despacho de eventos de I/O), **check** (`setImmediate`) y **close callbacks**. Entre cada transición se vacían las colas de `process.nextTick` y microtareas (`Promise.then`, `queueMicrotask`). Un bucle recursivo de `process.nextTick` impide avanzar a la fase `poll` y deja sin respuesta a todos los sockets activos.

No todo I/O es del sistema operativo: operaciones de archivos (`fs`), resolución DNS bloqueante (`dns.lookup`), compresión (`zlib`) y criptografía (`crypto.scrypt`) corren en el **thread pool de libuv** (4 hilos por defecto, configurable con `UV_THREADPOOL_SIZE` antes de iniciar el trabajo).

## I/O asíncrono frente a tareas CPU-bound

Mientras el hilo principal ejecuta JavaScript síncrono, el proceso no acepta nuevas peticiones ni responde healthchecks.

| Tipo de carga | Impacto en el event loop | Estrategia recomendada |
|---|---|---|
| Consultas HTTP o SQL asíncronas | Nulo; espera delegada al SO | Concurrencia controlada y timeouts |
| `fs.promises`, `zlib` o `crypto.scrypt` asíncronos | Usa el thread pool de libuv | Vigilar saturación del pool y concurrencia |
| `JSON.parse` masivo, `gzipSync`, regex con backtracking | **Bloquea todo el servidor** | Streams por fragmentos, límites de payload o `worker_threads` |

- `✗` Envolver `zlib.gzipSync(buffer)` en una función `async`: sigue ejecutándose de forma síncrona en el hilo principal.
- `✓` Usar `zlib.createGzip()` con streams o mover cálculos pesados a un pool acotado de `worker_threads`.

## Streams y contrapresión (backpressure)

Cuando lees un archivo o consulta grande y lo envías a un cliente HTTP lento, el productor genera datos más rápido de lo que el consumidor puede vaciar su búfer. Si ignoras ese desequilibrio, los fragmentos se acumulan en RAM hasta que el contenedor muere por **OOM**.

- `✗` Cargar 500 MB con `fs.promises.readFile()` o llamar a `res.write(chunk)` sin comprobar si devolvió `false`.
- `✓` Componer origen, transformaciones y destino con `pipeline` de `node:stream/promises`: propaga la contrapresión, cancela la cadena ante errores y cierra descriptores automáticamente.

```ts
import { createReadStream } from 'node:fs';
import { pipeline } from 'node:stream/promises';
import { createGzip } from 'node:zlib';

await pipeline(
  createReadStream('/data/report.ndjson'),
  createGzip(),
  response,
);
```

Si gestionas escritura manual, cuando `writable.write(chunk)` devuelve `false` (búfer sobre `highWaterMark`), pausa el origen con `readable.pause()`, espera el evento `drain` y reanuda con `readable.resume()`.

## Ciclo de soporte LTS de Node.js (diciembre 2026)

En producción solo deben correr líneas **LTS** (versiones pares). Las impares son ramas *Current* de vida corta orientadas a pruebas.

| Línea | Estado a dic. 2026 | Fin de soporte | Uso recomendado |
|---|---|---|---|
| **Node.js 26 (`Lithium`)** | Active LTS | Abril 2029 | Servicios nuevos y migraciones objetivo |
| **Node.js 24 (`Krypton`)** | Maintenance LTS | Abril 2028 | Producción estable; type-stripping nativo y OpenSSL 3.5 |
| **Node.js 22 (`Jod`)** | Maintenance LTS | Abril 2027 | Mantener solo con plan de actualización en curso |
| **Node.js 20** | **EOL** (abr. 2026) | Expirado | Retirar de inmediato; sin parches de seguridad |

:::callout[Mide el lag antes de optimizar]{type="tip"}
Activa `monitorEventLoopDelay({ resolution: 20 })` de `node:perf_hooks` y exporta su percentil 99 a tus métricas. Un lag sostenido por encima de 50 ms delata trabajo síncrono o presión de garbage collector mucho antes de que caigan los healthchecks.
:::
