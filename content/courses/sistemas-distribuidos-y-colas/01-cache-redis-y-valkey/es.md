---
title: Caché distribuida con Redis 8 y Valkey
slug: cache-distribuida-redis-8-y-valkey
objective: Elegir estrategias de caché, TTL con jitter, políticas de expulsión y licenciamiento entre Redis 8 y Valkey según la carga.
minutes: 45
---

## Patrones de lectura y escritura

Una caché distribuida reduce latencia y protege la base de datos primaria, pero introduce una copia que puede desincronizarse. La elección del patrón depende de la relación lectura/escritura y de cuánta obsolescencia tolera el negocio.

| Patrón | Flujo | Ventaja clave | Riesgo principal |
|---|---|---|---|
| **Cache-aside** (lazy loading) | La app lee caché; si falla (*miss*), consulta BD y rellena caché | Solo almacena datos realmente pedidos; tolera caída de caché | Primer acceso lento (*cold start*) y datos obsoletos hasta expirar o invalidar |
| **Write-through** | Cada escritura actualiza caché y BD de forma síncrona | Caché siempre caliente y coherente tras escribir | Mayor latencia de escritura y datos que quizá nunca se lean |
| **Write-behind** | Escribe en caché y persiste a BD en segundo plano | Máximo rendimiento en escritura masiva | Pérdida de datos si el nodo de caché cae antes de volcar a BD |

Para la mayoría de APIs de lectura intensiva, **cache-aside** con invalidación explícita en escrituras críticas (borrar la clave tras confirmar el `COMMIT`, no antes) ofrece el mejor equilibrio.

## TTL con jitter y estampida de caché

Si un lote de 50 000 claves expira a la misma hora exacta (`TTL = 3600`), todas fallan a la vez y descargan un pico letal sobre la base de datos. A ese fallo sincronizado se le llama **estampida de caché** (*cache stampede* o *thundering herd*). El mismo fenómeno ocurre cuando caduca una única clave muy caliente (*hot key*) que recibe cientos de peticiones por segundo.

```js
// ✓ TTL con jitter (±15 %) para repartir expiraciones
function ttlWithJitter(baseSeconds, spread = 0.15) {
  const factor = 1 + (Math.random() * 2 - 1) * spread;
  return Math.max(1, Math.round(baseSeconds * factor));
}
```

Defensas complementarias frente a fallos de caché:

- **Estampida en *hot keys*:** coordina las reconstrucciones con *singleflight* (una sola petición recalcula por proceso), un bloqueo distribuido corto (`SET lock:k 1 NX PX 3000`) o recálculo probabilístico temprano antes de que venza el TTL.
- **Penetración de caché:** consultas repetidas por IDs inexistentes atraviesan siempre la caché hasta la BD. Mitígalo guardando marcadores vacíos con TTL muy corto (*negative caching*, 15–60 s) o un filtro de Bloom.

Antipatrones frecuentes:

- ✗ **Mismo TTL fijo** en cargas masivas → ✓ Añade siempre jitter aleatorio de ±10–20 %.
- ✗ **Invalidar la caché antes del `COMMIT`** en BD → ✓ Invalida después de confirmar la transacción para evitar que un lector concurrente vuelva a cachear el valor viejo.

## Políticas de expulsión (`maxmemory-policy`)

Cuando se agota la memoria asignada, el motor decide qué descartar según `maxmemory-policy`:

| Política | Comportamiento | Cuándo usarla |
|---|---|---|
| `allkeys-lfu` | Expulsa claves menos usadas por frecuencia | Distribuciones muy sesgadas donde pocas claves concentran el tráfico |
| `allkeys-lru` | Expulsa claves menos usadas recientemente | Caché pura de propósito general con localidad temporal |
| `volatile-lru` / `volatile-ttl` | Solo expulsa claves que tengan TTL | Instancia compartida entre caché efímera y claves persistentes |
| `noeviction` | Devuelve error en escrituras al llenar RAM | Colas, *rate limiters* o sesiones donde expulsar datos rompe la corrección |

## Licenciamiento en 2026: Redis 8 frente a Valkey

En marzo de 2024 Redis abandonó BSD-3-Clause por licencias *source-available* (RSALv2 y SSPLv1), lo que originó **Valkey**, un *fork* gobernado por la **Linux Foundation** y respaldado por los grandes proveedores cloud. Valkey conserva la licencia permisiva **BSD-3-Clause** y la compatibilidad de protocolo (RESP2/RESP3), además de mejoras propias de I/O multihilo.

Con **Redis 8**, Redis adoptó un modelo **tri-licencia (AGPLv3, RSALv2 y SSPLv1)** e integró módulos como JSON, Search y TimeSeries en la distribución base. Aunque **AGPLv3** vuelve a ser una licencia *open source* aprobada por la OSI, impone **copyleft de red** si modificas el servidor y lo expones como servicio.

:::callout[Criterio práctico de selección]{type="key"}
Elige **Valkey** cuando tu política legal o tu plataforma cloud exijan una licencia permisiva BSD-3-Clause sin copyleft y quieras portabilidad directa entre proveedores. Elige **Redis 8** si dependes de módulos avanzados o soporte comercial de Redis y tu equipo legal aprueba operar bajo AGPLv3, RSALv2 o licencia comercial.
:::
