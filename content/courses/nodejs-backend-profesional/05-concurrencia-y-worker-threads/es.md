---
title: Concurrencia controlada, worker threads y contexto por petición
slug: concurrencia-y-worker-threads
objective: Diseñar concurrencia acotada en Node.js combinando límites de promesas, pools de worker_threads y contexto por petición.
minutes: 50
---

## Situación real

Elena trabaja en una plataforma de formación online que vende cursos a empresas. Un cliente nuevo sube un CSV con 12 000 empleados para darlos de alta en bloque. El endpoint de importación hace lo que parece natural: `await Promise.all(rows.map(createStudent))`. En menos de un segundo lanza 12 000 consultas contra un pool de 20 conexiones; la mayoría espera en cola, muchas superan su timeout, la base de datos llega al 100 % de CPU y el resto de clientes ve la plataforma caída durante cinco minutos.

Ese mismo mes aparece un segundo problema: al terminar un curso, la API genera el certificado en PDF dentro del hilo principal. Cada PDF tarda 250 ms de CPU y, en las horas punta de fin de trimestre, el lag del event loop supera los 3 segundos. Elena descubre que tiene dos problemas opuestos: demasiada concurrencia de I/O sin control y demasiado trabajo de CPU en el hilo equivocado. Además, cuando revisa los logs, no puede saber qué línea pertenece a qué importación.

## El concepto

**Concurrencia de I/O acotada.** `Promise.all` no limita nada: arranca todas las promesas a la vez. Para lotes grandes, la herramienta correcta es un **límite de concurrencia** (un semáforo): como máximo *N* tareas en vuelo y, cuando una termina, empieza la siguiente. El valor de *N* no se elige al azar; se deriva del recurso más escaso, normalmente el pool de conexiones o el límite de peticiones del proveedor. Combina el límite con `Promise.allSettled` cuando quieras procesar todos los elementos aunque algunos fallen, y con `AbortSignal` para cancelar el lote si el cliente se va.

**CPU fuera del hilo principal.** Los **`worker_threads`** ejecutan JavaScript en hilos con su propio event loop y su propio heap. Son la opción adecuada para trabajo de CPU: generar PDF, redimensionar imágenes, comprimir o parsear archivos grandes. Crear un worker cuesta decenas de milisegundos y memoria, así que en producción se usa un **pool** de tamaño fijo (por ejemplo con Piscina) con una cola acotada. Los datos viajan entre hilos por `postMessage`, que copia con *structured clone*; para buffers grandes conviene transferir un `ArrayBuffer` en lugar de copiarlo.

| Herramienta | Resuelve | No resuelve |
|---|---|---|
| Límite de concurrencia (semáforo) | Saturación de pools, APIs externas y memoria | Trabajo de CPU en el hilo principal |
| Pool de `worker_threads` | CPU intensiva sin bloquear el event loop | I/O masivo; añade coste de copia de mensajes |
| Módulo `cluster` | Varios procesos en una máquina sin orquestador | En Kubernetes es mejor escalar réplicas |
| Cola externa (BullMQ, SQS) | Trabajo largo, reintentos y picos | Respuestas síncronas inmediatas |
| `AsyncLocalStorage` | Contexto por petición (requestId, tenant) | Compartir estado entre hilos o procesos |

**Contexto por petición.** `AsyncLocalStorage`, de `node:async_hooks`, propaga un almacén a través de todas las operaciones asíncronas que nacen de una petición. Es la base para que cada log, cada consulta y cada span de trazas lleven el mismo `requestId` o `traceparent` sin pasarlo como parámetro por todas las funciones.

En contenedores, dimensiona los pools según el **límite de CPU del pod**, no según los núcleos de la máquina que lo aloja. Un pod con 2 vCPU y un pool de 16 workers solo consigue más cambios de contexto y más memoria.

## Ejemplo trabajado

Elena reescribe la importación con un límite de 8 tareas simultáneas, menos de la mitad del pool de 20 conexiones, para que el resto de la plataforma siga teniendo conexiones libres:

```ts
import { AsyncLocalStorage } from 'node:async_hooks';

export const requestContext = new AsyncLocalStorage<{ requestId: string }>();

async function runWithLimit<T>(items: T[], limit: number, task: (item: T) => Promise<void>) {
  let next = 0;
  const lanes = Array.from({ length: limit }, async () => {
    while (next < items.length) {
      const item = items[next++];
      await task(item);
    }
  });
  await Promise.all(lanes);
}
```

Cada alta tarda unos 40 ms, así que el lote completo dura aproximadamente 12 000 × 40 / 8 = 60 000 ms, un minuto. Como sigue siendo demasiado para una petición HTTP, el endpoint pasa a devolver `202 Accepted` con un identificador de trabajo y la importación corre en segundo plano, informando del progreso en `GET /imports/{id}`. Las filas que fallan se acumulan en un informe en vez de abortar todo el lote.

Para los certificados, configura un pool de 3 workers en pods de 4 vCPU, dejando un núcleo al hilo principal. Con 250 ms por PDF, el pool genera unos 12 certificados por segundo. La cola del pool se limita a 200 tareas; si se llena, la API responde `503` con `Retry-After` en lugar de acumular memoria sin control. Por último, envuelve cada petición en `requestContext.run({ requestId }, ...)` y su logger añade el `requestId` automáticamente. En el siguiente cierre de trimestre, el lag p99 se mantiene en 25 ms y cada importación se puede rastrear de principio a fin.

## Errores frecuentes y antipatrones

| Antipatrón | Consecuencia | Alternativa profesional |
|---|---|---|
| `Promise.all` sobre miles de elementos | Satura pools, proveedores y memoria | Límite de concurrencia derivado del recurso más escaso |
| Crear un worker nuevo por petición | Latencia de arranque y memoria desbocada | Pool fijo con cola acotada |
| Pool con más workers que vCPU del pod | Cambios de contexto y menos rendimiento | Tamaño según el límite de CPU del contenedor |
| Enviar objetos enormes por `postMessage` | La copia cuesta tanto como el trabajo | Transferir `ArrayBuffer` o pasar referencias a almacenamiento |
| Usar `cluster` dentro de pods de Kubernetes | Duplica la gestión de procesos y oculta métricas | Un proceso por contenedor y escalado horizontal |
| Pasar `requestId` a mano por todas las funciones | Se pierde en cuanto alguien lo olvida | `AsyncLocalStorage` en la frontera de la petición |

## Criterio profesional

Antes de añadir concurrencia, identifica qué tipo de trabajo tienes. Si es espera de I/O, el event loop ya es concurrente: lo que necesitas es un límite para no saturar el recurso compartido. Si es CPU, ninguna cantidad de promesas lo arregla: necesitas otro hilo, otro proceso o una cola.

Deriva cada límite de un número real: conexiones del pool, peticiones por segundo que admite el proveedor, vCPU del pod o memoria disponible. Documenta ese razonamiento junto a la configuración para que nadie suba el valor «para ir más rápido» sin entender qué satura.

Cuando una operación supera unos pocos segundos, sácala de la petición HTTP: responde `202`, procesa en segundo plano y expón el progreso. Y propaga siempre el contexto con `AsyncLocalStorage`, porque un sistema concurrente que no puedes rastrear es un sistema que no puedes depurar.

## Checklist

- [ ] Ningún lote grande usa `Promise.all` sin límite de concurrencia.
- [ ] Cada límite se deriva de un recurso medible y está documentado.
- [ ] El trabajo de CPU corre en un pool de workers de tamaño fijo y cola acotada.
- [ ] Las operaciones largas responden `202` y se procesan en segundo plano.
- [ ] Logs y trazas llevan el contexto de la petición mediante `AsyncLocalStorage`.

:::callout[Idea clave]{type="key"}
La concurrencia profesional es concurrencia con límites: acota el I/O según el recurso más escaso, saca la CPU a un pool de workers dimensionado al pod y propaga el contexto de cada petición para poder rastrearla.
:::
