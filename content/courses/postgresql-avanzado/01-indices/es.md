---
title: Planes EXPLAIN ANALYZE y diseño de índices en PostgreSQL
slug: indices
objective: Diagnosticar planes de EXPLAIN ANALYZE y diseñar índices B-tree, parciales, funcionales y GIN en PostgreSQL.
minutes: 55
---

## Situación real

Lunes 9:15 a. m. en una plataforma SaaS de pedidos con 30 millones de filas en la tabla `pedidos`. El panel de clientes empieza a tardar 9 segundos por carga y el uso de CPU del servidor PostgreSQL supera el 90 %. Un compañero propone «crear índices en todas las columnas de `pedidos` para que vuele». Si le haces caso, el tamaño en disco se duplicará, cada `INSERT` y `UPDATE` de facturación se volverá dramáticamente más lento y, aun así, las búsquedas con `lower(email)` o `LIKE '%mate%'` seguirán haciendo escaneos completos.

Diagnosticar con **`EXPLAIN (ANALYZE, BUFFERS)`** y diseñar exactamente el tipo de índice que exige cada patrón de acceso es una de las habilidades más rentables de un ingeniero backend o de datos.

## El concepto

Antes de tocar un solo índice, mide el plan real ejecutando **`EXPLAIN (ANALYZE, BUFFERS)`**:

- **`EXPLAIN` a secas** solo muestra el plan **estimado** por el optimizador a partir de las estadísticas de `ANALYZE` (no ejecuta la consulta).
- **`EXPLAIN ANALYZE`** ejecuta realmente la consulta (¡envuélvelo en `BEGIN; ... ROLLBACK;` si analizas un `UPDATE`/`DELETE`!) y compara filas estimadas frente a reales (`actual rows`). Si hay divergencias enormes (estima 10 y encuentra 500 000), las estadísticas están desactualizadas (`ANALYZE tabla`).
- **`BUFFERS`** muestra cuántas páginas de 8 KiB se leyeron desde caché compartida (`shared hit`) o desde disco (`shared read`): es la métrica objetiva de coste real, mucho más estable que los milisegundos.

PostgreSQL ofrece una familia de índices especializados —no solo B-tree básico— para patrones concretos:

1. **B-tree compuesto `(a, b)`:** el caballo de batalla para `=`, `<`, `>`, `BETWEEN` y `ORDER BY`. El **orden de las columnas manda**: pon primero las columnas filtradas por **igualdad** (`cliente_id = $1`) y al final la columna de **rango u ordenación** (`creado_en DESC`). Un índice `(cliente_id, estado)` acelera consultas por `cliente_id` solo y por `(cliente_id, estado)`, pero rara vez sirve para filtrar únicamente por `estado`.
2. **Índice parcial (`WHERE ...`):** indexa únicamente un subconjunto pequeño y caliente de filas (por ejemplo `CREATE INDEX ... ON pedidos (cliente_id) WHERE estado = 'pendiente'`). Ocupa una fracción mínima de disco, cabe en RAM y apenas penaliza escrituras de filas ya completadas.
3. **Índice funcional / por expresión:** si una consulta aplica una función a la columna (`WHERE lower(email) = $1`), un B-tree normal sobre `email` queda inutilizado; necesitas `CREATE INDEX ON usuarios (lower(email))`.
4. **Índice de cobertura (`INCLUDE`):** `CREATE INDEX ON pedidos (cliente_id) INCLUDE (total, estado)` permite un **`Index Only Scan`** sin visitar la tabla principal (*heap*) cuando el mapa de visibilidad está limpio.
5. **GIN (y `pg_trgm` / `jsonb_path_ops`):** indispensable para búsquedas con comodín inicial `LIKE '%mate%'` (mediante extensión `pg_trgm` + `gin_trgm_ops`), arrays y contención `@>` en `JSONB`.

Y en producción con tráfico vivo, crea siempre los índices con **`CREATE INDEX CONCURRENTLY`**: tarda un poco más y no puede ir dentro de un bloque `BEGIN ... COMMIT`, pero permite que `INSERT`, `UPDATE` y `DELETE` sigan funcionando sin bloqueo de escrituras.

## Ejemplo trabajado

Veamos el diagnóstico completo de una consulta lenta del panel de pedidos:

```sql
-- 1. Medir el plan real y lecturas de páginas
EXPLAIN (ANALYZE, BUFFERS)
SELECT id, total, creado_en
FROM pedidos
WHERE cliente_id = 42 AND estado = 'pendiente'
ORDER BY creado_en DESC
LIMIT 20;

-- Salida inicial (sin índice):
-- Seq Scan on pedidos  (actual time=0.41..8420.12 rows=18 loops=1)
--   Filter: ((cliente_id = 42) AND (estado = 'pendiente'))
--   Rows Removed by Filter: 29999982
--   Buffers: shared hit=1240 read=412890

-- 2. Diseño del índice parcial + cobertura para tráfico en vivo (sin bloquear escrituras):
CREATE INDEX CONCURRENTLY idx_pedidos_pendientes_cliente_fecha
ON pedidos (cliente_id, creado_en DESC)
INCLUDE (id, total)
WHERE estado = 'pendiente';
```

Observa por qué este único índice supera por goleada a crear tres índices separados:
- Solo indexa las filas con `estado = 'pendiente'` (supón 3 % de 30 millones → 900 000 filas en lugar de 30 millones, reduciendo el índice ~97 %).
- Igualdad primero (`cliente_id`) + ordenación después (`creado_en DESC`) satisface el `ORDER BY ... LIMIT 20` directamente en orden de índice sin paso `Sort`.
- `INCLUDE (id, total)` habilita `Index Only Scan`, bajando de ~414 000 páginas leídas a menos de 10 páginas (< 1 ms).

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
| --- | --- | --- |
| Ejecutar `CREATE INDEX` sin `CONCURRENTLY` sobre una tabla activa de producción | Todos los `INSERT`/`UPDATE`/`DELETE` quedan colgados esperando un `SHARE` lock | Usa siempre `CREATE INDEX CONCURRENTLY` (fuera de bloque `BEGIN/COMMIT`) y revisa si quedó `INVALID` tras fallo |
| Envolver una columna indexada en una función (`WHERE lower(email) = $1` o `WHERE date_trunc('day', creado_en) = ...`) | `EXPLAIN ANALYZE` muestra `Seq Scan` pese a existir un índice en `email` o `creado_en` | Usa un índice por expresión `(lower(email))` o reescribe el predicado como rango sargable (`>=` y `<`) |
| Poner la columna de rango antes que la de igualdad en un índice compuesto (`(creado_en, cliente_id)`) | El plan escanea cientos de miles de entradas de índice antes de filtrar por `cliente_id` | Sigue la regla **igualdad primero, rango/orden después**: `(cliente_id, creado_en)` |
| Indexar columnas de baja cardinalidad solas (`estado` con 3 valores) esperando acelerar un 60 % de filas | El planificador ignora el índice y elige `Seq Scan` porque es más barato leer secuencialmente | Usa índices parciales para valores minoritarios (`WHERE estado = 'pendiente'`) o índices compuestos selectivos |
| Crear 15 índices sobre la misma tabla «por si acaso» | Aumento drástico en latencia de `INSERT`/`UPDATE`, crecimiento de WAL y bloqueos de HOT updates | Audita `pg_stat_user_indexes` y elimina índices con `idx_scan = 0` o redundantes (p. ej. `(a)` cuando ya existe `(a, b)`) |

## Criterio profesional

Todo índice es un **intercambio entre lecturas y escrituras**: acelera `SELECT` selectivos, pero cuesta espacio en disco, memoria caché compartida, ancho de banda WAL y CPU en cada `INSERT`, `UPDATE` y `DELETE` (además de impedir optimizaciones HOT en PostgreSQL cuando actualizas una columna indexada).

Por eso un ingeniero senior nunca adivina índices: primero identifica las consultas con mayor tiempo total en `pg_stat_statements`, ejecuta `EXPLAIN (ANALYZE, BUFFERS)` en un entorno representativo, comprueba que las estadísticas estén al día (`ANALYZE`) y verifica **después** de crear el índice que `shared hit + shared read` haya caído drásticamente. Y si un `CREATE INDEX CONCURRENTLY` falla a mitad (por ejemplo, por duplicados en un índice `UNIQUE`), recuerda inspeccionar `\d tabla` o `pg_index.indisvalid`: PostgreSQL deja un índice marcado `INVALID` que debes eliminar con `DROP INDEX CONCURRENTLY`.

## Checklist

- [ ] Mediste el plan real con `EXPLAIN (ANALYZE, BUFFERS)` antes y después del cambio.
- [ ] En índices compuestos colocaste columnas de igualdad antes que columnas de rango u `ORDER BY`.
- [ ] Aprovechaste índices parciales (`WHERE`), por expresión (`lower(email)`) o GIN (`pg_trgm` / `JSONB`) cuando el patrón lo exige.
- [ ] Ejecutas `CREATE INDEX CONCURRENTLY` (fuera de transacción explícita) en tablas con tráfico en vivo.
- [ ] Auditaste índices redundantes o no utilizados para proteger el rendimiento de escrituras y HOT updates.

:::callout[Idea clave]{type="key"}
No adivines índices: mide primero con **`EXPLAIN (ANALYZE, BUFFERS)`**, diseña el índice exacto (compuesto, parcial, funcional o GIN) y créalo con **`CONCURRENTLY`** para acelerar lecturas sin castigar escrituras ni bloquear producción.
:::
