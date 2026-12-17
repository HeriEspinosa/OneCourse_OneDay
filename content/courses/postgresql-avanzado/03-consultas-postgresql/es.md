---
title: FILTER, DISTINCT ON y JSONB
slug: filter-distinct-on-y-jsonb
objective: Resolver informes en una sola consulta con agregaciones FILTER, DISTINCT ON y operadores JSONB de PostgreSQL.
minutes: 45
---

## Más allá del SQL estándar

PostgreSQL añade herramientas que convierten informes de varias consultas (o de un bucle en la aplicación) en **una sola consulta** legible y rápida.

## Agregaciones con FILTER

Para contar o sumar solo algunas filas de cada grupo, sin escribir un `CASE` dentro de cada función:

```sql
SELECT cliente_id,
       COUNT(*)                                     AS pedidos,
       COUNT(*)    FILTER (WHERE estado = 'pagado') AS pagados,
       SUM(importe) FILTER (WHERE estado = 'pagado') AS importe_pagado
FROM pedidos
GROUP BY cliente_id;
```

Cada agregación aplica su propio filtro dentro del mismo `GROUP BY`. Ojo: si un grupo no tiene filas que cumplan el filtro, `SUM` devuelve `NULL`, no `0`; envuélvelo en `COALESCE(…, 0)`. `COUNT` sí devuelve `0`.

## DISTINCT ON: la fila más reciente de cada grupo

```sql
SELECT DISTINCT ON (cliente_id) cliente_id, id, fecha, importe
FROM pedidos
ORDER BY cliente_id, fecha DESC;
```

Devuelve **un pedido por cliente**: el primero según el `ORDER BY`, es decir, el más reciente. Es la forma más corta de resolver «el último X de cada Y». Regla: las expresiones de `DISTINCT ON` deben ir al principio del `ORDER BY`.

## JSONB para datos semiestructurados

Cuando una parte de los datos varía (atributos de producto, metadatos de un evento), una columna `jsonb` evita decenas de columnas casi vacías:

```sql
SELECT id, atributos->>'color' AS color
FROM productos
WHERE atributos @> '{"talla": "M"}';
```

- `->` devuelve JSON y `->>` devuelve texto.
- `@>` pregunta «¿contiene este fragmento?» y se acelera con un índice **GIN**.
- Lo que filtras siempre y necesita integridad (precio, estado, claves foráneas) sigue en columnas normales.

## Otras piezas útiles

- `INSERT … ON CONFLICT (email) DO UPDATE` hace un *upsert* atómico.
- `RETURNING` devuelve las filas insertadas o modificadas sin una segunda consulta.
- PostgreSQL 18 incluye `uuidv7()`: identificadores únicos ordenados por tiempo, más amables con los índices que los UUID aleatorios.

:::callout[La consulta de la práctica es de solo lectura]{type="tip"}
Se ejecuta en un PostgreSQL real dentro del navegador y del servidor (PGlite), con datos que cambian en cada intento. Las escrituras se rechazan.
:::
