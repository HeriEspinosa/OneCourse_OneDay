---
title: Escalado de datos, particionado y sharding
slug: escalado-de-datos-y-particionado
objective: Elegir entre escalado vertical, réplicas de lectura, particionado y sharding con hashing consistente y mitigación de hot keys.
minutes: 45
---

## Escalado vertical y réplicas de lectura antes de distribuir

Distribuir una base de datos dispara la complejidad operativa: pierdes `JOIN` locales, claves foráneas globales y transacciones ACID simples. Agota primero índices, *connection pooling* y **escalado vertical**: un servidor PostgreSQL con NVMe y amplia RAM sostiene decenas de miles de QPS sin coste distribuido.

Cuando las lecturas saturan el primario, añade **réplicas de lectura** mediante envío del WAL. Su contrapartida es el **lag de replicación asíncrona**: bajo picos de escritura, una réplica puede retrasarse cientos de milisegundos o segundos, rompiendo *read-your-own-writes* (el usuario guarda un cambio y al recargar ve datos antiguos). Mitígalo enrutando al primario las lecturas del usuario recién escritor durante una ventana corta, manteniendo flujos críticos en el primario o esperando una posición mínima de LSN.

## Particionado frente a sharding

| Estrategia | Escala lecturas | Escala escrituras | `JOIN` locales | Cuándo aplicarla |
|---|---|---|---|---|
| **Escalado vertical** | Sí (hasta límite HW) | Sí (hasta límite HW) | Sí | Base que cabe en un único nodo |
| **Réplicas de lectura** | Sí (lineal) | No (un primario) | Sí | >80 % lecturas tolerantes a lag |
| **Particionado declarativo** | Mejora (pruning) | No (mismo nodo) | Sí | Tablas masivas, purga rápida de histórico |
| **Sharding horizontal** | Sí | Sí (multi-nodo) | Solo intra-shard | Escrituras o volumen superan un nodo |

El **particionado declarativo** en PostgreSQL (`RANGE` por fecha, `LIST` o `HASH`) divide una tabla lógica en segmentos físicos **en el mismo servidor**: mantiene índices pequeños, acelera `VACUUM` y borra histórico al instante con `DROP TABLE`. El **sharding** reparte filas entre **servidores independientes** usando una **shard key**, multiplicando la capacidad de escritura a cambio de perder `JOIN` y transacciones simples entre nodos.

## Hashing consistente y mitigación de claves calientes

Usar `hash(key) % N` rompe el clúster al escalar: pasar de 4 a 5 shards reubica ~80 % de las claves. El **hashing consistente** sitúa nodos y claves en un anillo (`0..2³²−1`); al añadir un shard equilibrado (de `N` a `N + 1`), solo se reubica `1 / (N + 1)` de las claves. Los **nodos virtuales (vnodes)** —decenas o cientos de posiciones por servidor físico— suavizan huecos desiguales y ajustan pesos según hardware.

Sin embargo, el hashing consistente equilibra **claves**, no **tráfico sesgado**. Una clave viral (**hot key**) sigue saturando un solo shard. Mitígala según el patrón:

- **Lecturas calientes:** caché L1 en proceso delante de réplicas Valkey/Redis con TTL con jitter.
- **Escrituras calientes:** **key salting** (`sku_42#0`..`sku_42#9`) para repartir escrituras y agregar en lectura, o shard dedicado para grandes inquilinos.

:::callout[La shard key es casi irreversible]{type="warning"}
Elegir `created_at` o un campo de baja cardinalidad (`country`) concentra todas las escrituras vivas en un shard. Selecciona una clave de alta cardinalidad alineada con la consulta dominante (`tenant_id`, `user_id`) para mantener >95 % del tráfico intra-shard.
:::

- `✗` Shardar una base PostgreSQL de 300 GB sin optimizar consultas ni probar particionado declarativo.
- `✓` Agotar escalado vertical, réplicas y particionado; shardar solo cuando las escrituras superen un nodo.
