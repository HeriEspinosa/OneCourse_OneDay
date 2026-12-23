---
title: Escalado de datos, particionado y sharding
slug: escalado-de-datos-y-particionado
objective: Elegir entre escalado vertical, réplicas de lectura, particionado y sharding con hashing consistente y mitigación de hot keys.
minutes: 50
---

## Situación real

La base de datos de un SaaS B2B crece un 15 % al mes. El primario PostgreSQL llega al 85 % de CPU en horas punta, un cliente grande genera el 20 % de las escrituras y la tabla de eventos ya tiene 2 000 millones de filas. Parte del equipo quiere shardar ya; otra parte cree que es prematuro. Te piden un plan que escale el tiempo necesario sin pagar antes de tiempo la complejidad de un sistema distribuido.

## El concepto

**Escalar en orden: lo barato primero.** Distribuir una base de datos dispara la complejidad operativa: se pierden los `JOIN` locales, las claves foráneas globales y las transacciones ACID sencillas. Antes se agotan los índices, el **pool de conexiones** (PgBouncer en modo transacción) y el **escalado vertical**: un PostgreSQL con NVMe y mucha RAM sostiene decenas de miles de QPS.

**Réplicas de lectura.** Cuando las lecturas saturan el primario, se añaden réplicas que reciben el WAL. Su contrapartida es el **retraso de la replicación asíncrona**: bajo picos de escritura, una réplica puede ir cientos de milisegundos o segundos por detrás y romper la lectura de las propias escrituras (el usuario guarda un cambio y, al recargar, ve el dato antiguo). Se mitiga enviando al primario, durante unos segundos, las lecturas de quien acaba de escribir, o esperando a que la réplica alcance una posición mínima del WAL.

**Particionado frente a sharding:**

| Estrategia | Escala lecturas | Escala escrituras | `JOIN` locales | Cuándo aplicarla |
|---|---|---|---|---|
| Escalado vertical | Sí, hasta el límite del hardware | Sí, hasta el límite | Sí | La base cabe en un nodo |
| Réplicas de lectura | Sí | No, un solo primario | Sí | Más del 80 % de lecturas que toleran retraso |
| Particionado declarativo | Mejora con la poda de particiones | No, mismo nodo | Sí | Tablas enormes y purga de histórico |
| Sharding horizontal | Sí | Sí, varios nodos | Solo dentro del shard | Las escrituras o el volumen superan un nodo |

El **particionado declarativo** de PostgreSQL (`RANGE` por fecha, `LIST` o `HASH`) divide una tabla lógica en segmentos físicos **en el mismo servidor**: índices más pequeños, `VACUUM` más rápido y borrado de histórico instantáneo eliminando particiones. El **sharding** reparte filas entre **servidores independientes** con una **clave de shard**, multiplicando la capacidad de escritura.

**Hashing consistente y nodos virtuales.** Con `hash(clave) % N`, pasar de 4 a 5 shards reubica alrededor del 80 % de las claves. El **hashing consistente** sitúa nodos y claves en un anillo; al pasar de `N` a `N + 1` shards solo se reubica `1 / (N + 1)` de las claves. Los **nodos virtuales** reparten cada servidor en muchas posiciones del anillo para equilibrar la carga.

**Claves calientes.** El hashing equilibra claves, no tráfico sesgado: una clave viral sigue saturando un shard. Para lecturas calientes, caché en proceso delante de Valkey/Redis con TTL con variación; para escrituras calientes, **salting** (`sku_42#0` … `sku_42#9`) y agregación en lectura, o un shard dedicado para un cliente enorme.

**Identificadores globales.** Con varios shards, cada secuencia local repite números. Se usan identificadores únicos y ordenados por tiempo, como **UUIDv7**, que PostgreSQL 18 genera con `uuidv7()`.

## Ejemplo trabajado

**Paso 1. Lo barato.** `EXPLAIN ANALYZE` revela dos consultas sin índice que consumían el 30 % de la CPU. Con PgBouncer, 4 000 conexiones de la aplicación pasan a 300 en el servidor.

**Paso 2. Réplicas.** Los informes y búsquedas van a dos réplicas; las lecturas tras una escritura van al primario durante cinco segundos.

**Paso 3. Particionado.** La tabla de eventos se particiona por mes. La purga mensual pasa de un `DELETE` de seis horas a eliminar una partición en segundos.

**Paso 4. Plan de sharding.** Con el crecimiento previsto, el primario llegará a su límite de escrituras en 14 meses. Se elige `tenant_id` como clave, con hashing consistente, identificadores UUIDv7 y un shard dedicado para el cliente que genera el 20 % del tráfico.

**Paso 5. Informes globales.** Los informes que cruzan todos los clientes se sirven desde un almacén analítico alimentado por captura de cambios (CDC), no desde los shards.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Shardar sin optimizar antes | Complejidad sin necesidad | Índices, pool, vertical y réplicas |
| Ignorar el retraso de las réplicas | Usuarios que no ven sus cambios | Lecturas recientes al primario |
| `DELETE` masivo de histórico | Horas de carga y bloat | Eliminar particiones |
| `hash % N` | Reubicación masiva al crecer | Hashing consistente |
| Clave de shard de baja cardinalidad o por fecha | Un shard concentra todo | `tenant_id` o `user_id` |
| Consultas globales contra los shards | Tráfico transaccional degradado | Almacén analítico con CDC |

## Criterio profesional

- **La complejidad se paga cada día.** Shardar solo cuando las escrituras superan un nodo.
- **La clave de shard es casi irreversible.** Alta cardinalidad y alineada con la consulta dominante.
- **Planifica el crecimiento con datos.** Una proyección de 12 meses decide cuándo actuar.
- **Separa lo transaccional de lo analítico.** Cada carga en el almacén que le conviene.

## Checklist

- [ ] Optimicé consultas, índices y conexiones antes de escalar.
- [ ] Las réplicas tienen una estrategia para leer las propias escrituras.
- [ ] Las tablas enormes están particionadas por la dimensión de purga.
- [ ] La clave de shard tiene alta cardinalidad y mantiene el tráfico dentro del shard.
- [ ] Uso hashing consistente con nodos virtuales e identificadores globales.
- [ ] Las claves calientes y los informes globales tienen su propia solución.

:::callout[Idea clave]{type="key"}
Se escala en orden: índices, conexiones, escalado vertical, réplicas y particionado; el sharding llega solo cuando las escrituras superan un nodo. Entonces, una buena clave de shard, hashing consistente e identificadores globales hacen que crecer no obligue a reubicarlo todo.
:::
