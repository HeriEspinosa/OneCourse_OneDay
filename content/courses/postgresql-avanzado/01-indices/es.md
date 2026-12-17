---
title: Índices y EXPLAIN
slug: indices-y-explain
objective: Diagnosticar una consulta lenta con EXPLAIN ANALYZE y elegir el índice que la acelera sin castigar las escrituras.
minutes: 50
---

## Por qué una consulta es lenta

Sin índice, para encontrar los pedidos de un cliente PostgreSQL lee **toda** la tabla fila por fila (*Seq Scan*). Con mil filas no se nota; con cincuenta millones, sí. Un **índice** es una estructura ordenada aparte (por defecto un árbol **B-tree**) que permite saltar directamente a las filas buscadas, como el índice alfabético de un libro.

## EXPLAIN: pregúntale al planificador

```sql
EXPLAIN ANALYZE
SELECT * FROM pedidos WHERE cliente_id = 42 AND estado = 'pendiente';
```

- `EXPLAIN` muestra el **plan** que el planificador eligió y su coste estimado.
- `EXPLAIN ANALYZE` además **ejecuta** la consulta y muestra los tiempos y filas reales. Cuidado: con un `UPDATE` o `DELETE` los cambios se aplican, así que envuélvelo en `BEGIN … ROLLBACK`.

| Nodo del plan | Qué significa |
|---|---|
| `Seq Scan` | Lee la tabla completa |
| `Index Scan` | Usa el índice y luego visita la tabla |
| `Index Only Scan` | Todo lo necesario está en el índice; ni siquiera toca la tabla |
| `Bitmap Heap Scan` | Combina uno o varios índices para muchas filas dispersas |

Si las filas estimadas y las reales difieren mucho, las estadísticas están desactualizadas: `ANALYZE pedidos` las renueva.

## Diseñar el índice correcto

- **Índice compuesto:** `CREATE INDEX ON pedidos (cliente_id, estado)` sirve para filtrar por `cliente_id` y por `cliente_id` + `estado`. El orden importa: la primera columna debe ser la que más se filtra por igualdad. PostgreSQL 18 añadió el *skip scan*, que en algunos casos aprovecha el índice sin la primera columna, pero no sustituye a un buen orden.
- **Expresiones:** `WHERE lower(email) = '…'` no usa un índice sobre `email`; necesita `CREATE INDEX ON usuarios (lower(email))`.
- **Índices parciales:** `CREATE INDEX ON pedidos (creado_en) WHERE estado = 'pendiente'` es pequeño y rápido si casi siempre consultas los pendientes.
- **Búsqueda dentro del texto:** `LIKE '%mate%'` no puede usar un B-tree; para eso hay índices GIN con trigramas (`pg_trgm`).

:::callout[Cada índice tiene un coste]{type="warning"}
Los índices ocupan disco y hacen más lento cada `INSERT` y `UPDATE`. Crea los que piden tus consultas reales, elimina los que nadie usa (`pg_stat_user_indexes`) y, en producción, usa `CREATE INDEX CONCURRENTLY` para no bloquear las escrituras mientras se construye.
:::
