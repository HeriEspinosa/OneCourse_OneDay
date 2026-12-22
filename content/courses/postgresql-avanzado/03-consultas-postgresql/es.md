---
title: Informes de una pasada con FILTER y DISTINCT ON en PostgreSQL
slug: consultas-postgresql
objective: Construir informes avanzados en una sola pasada usando FILTER, DISTINCT ON y agregados de PostgreSQL.
minutes: 55
---

## Situación real

Operaciones te pide un cuadro de mando por cliente sobre la tabla `pedidos` (15 millones de registros): total de pedidos históricos, cuántos tienen estado `'pagado'`, el importe acumulado de esos pedidos pagados (0 si no hay ninguno) y, en una vista hermana, el **último pedido de cada cliente** con su importe y fecha exactos.

En SQL genérico terminarías escribiendo expresiones `SUM(CASE WHEN ... THEN ... ELSE 0 END)` largas en cuatro columnas o CTEs extra con `ROW_NUMBER() OVER (...)` para cada consulta top-1. PostgreSQL ofrece extensiones nativas estandarizadas y sumamente expresivas —como la cláusula **`FILTER (WHERE ...)`**, **`DISTINCT ON (...)`** y agregados de colección como **`array_agg` / `string_agg`**— que expresan la intención de negocio con la mitad de ruido y en una sola pasada sobre los datos.

## El concepto

Tres herramientas propias del dialecto PostgreSQL simplifican radicalmente los informes productivos:

1. **Agregación filtrada con `FILTER (WHERE condición)` (estándar SQL:2003, soporte de primera clase en PostgreSQL):**
   ```sql
   COUNT(*) FILTER (WHERE estado = 'pagado') AS pagados,
   COALESCE(SUM(importe) FILTER (WHERE estado = 'pagado'), 0) AS importe_pagado
   ```
   A diferencia de `SUM(CASE WHEN ...)`, `FILTER` funciona sobre **cualquier** función agregada (`COUNT`, `SUM`, `AVG`, `MIN`, `MAX`, `array_agg`, `percentile_cont`), es mucho más legible en consultas con cinco o seis métricas distintas y evita errores clásicos de `COUNT(CASE ... ELSE 0)` (porque `FILTER` excluye las filas antes de alimentar el agregado). Recuerda un matiz vital: cuando ninguna fila cumple el `FILTER`, `COUNT(*) FILTER (...)` devuelve **`0`**, pero **`SUM(...) FILTER (...)` devuelve `NULL`**, por lo que debes envolver `SUM` con **`COALESCE(..., 0)`**.

2. **Top-1 ultrarrápido con `DISTINCT ON (columna)`:**
   ```sql
   SELECT DISTINCT ON (cliente_id)
     cliente_id, id, importe, creado_en
   FROM pedidos
   ORDER BY cliente_id ASC, creado_en DESC, id DESC;
   ```
   Conserva únicamente la **primera fila de cada grupo** según el `ORDER BY`. Regla obligatoria de PostgreSQL: las columnas dentro de `DISTINCT ON (...)` deben coincidir exactamente con el **prefijo izquierdo del `ORDER BY`**. Cuando existe un índice B-tree `(cliente_id, creado_en DESC, id DESC)`, PostgreSQL puede resolver `DISTINCT ON` con un salto rapidísimo sin materializar ni numerar toda la tabla.

3. **Agregados estadísticos y de colección (`percentile_cont`, `string_agg`, `jsonb_agg`):** permiten calcular medianas (`PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY importe)`) o listas ordenadas (`string_agg(codigo, ', ' ORDER BY codigo)`) directamente en SQL sin traer millones de filas a la aplicación.

## Ejemplo trabajado

Resolvamos el resumen de pedidos por cliente en una sola pasada sobre `pedidos`, garantizando `0` en `importe_pagado` para clientes que solo tienen pedidos pendientes o cancelados:

```sql
SELECT
  cliente_id,
  COUNT(*) AS pedidos,
  COUNT(*) FILTER (WHERE estado = 'pagado') AS pagados,
  COALESCE(SUM(importe) FILTER (WHERE estado = 'pagado'), 0) AS importe_pagado
FROM pedidos
GROUP BY cliente_id
ORDER BY importe_pagado DESC, cliente_id ASC;
```

Observa cómo cada columna maneja el caso borde del cliente 3 (que solo tiene un pedido `'pendiente'` de `80`):
- `COUNT(*)` devuelve `1`.
- `COUNT(*) FILTER (WHERE estado = 'pagado')` devuelve `0` de forma nativa.
- `SUM(importe) FILTER (WHERE estado = 'pagado')` devuelve `NULL` porque ninguna fila entró al `SUM`; envolverlo con `COALESCE(..., 0)` lo convierte en `0`, garantizando además que `ORDER BY importe_pagado DESC` coloque al cliente 3 al final (recuerda que sin `COALESCE`, en PostgreSQL `DESC` coloca **`NULL` primero**, ¡poniendo a los clientes con 0 ventas arriba del ranking!).

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
| --- | --- | --- |
| Omitir `COALESCE(..., 0)` alrededor de `SUM(importe) FILTER (WHERE ...)` | Clientes sin pedidos pagados aparecen con `NULL` y además suben al **primer puesto** al ordenar `DESC` | Envuelve siempre `SUM`/`AVG` con `FILTER` usando `COALESCE(..., 0)` (o añade `NULLS LAST` si `NULL` debe mantenerse) |
| Poner `WHERE estado = 'pagado'` en la consulta global en vez de `FILTER` | Desaparecen del informe los clientes que solo tienen pedidos cancelados o pendientes y `pedidos` deja de reflejar el total | Mantén todas las filas en el `FROM` y aplica el filtro únicamente en las métricas específicas mediante `FILTER (WHERE ...)` |
| Usar `DISTINCT ON (cliente_id)` con `ORDER BY creado_en DESC` (sin `cliente_id` primero) | PostgreSQL lanza `SELECT DISTINCT ON expressions must match initial ORDER BY expressions` | Coloca siempre las columnas de `DISTINCT ON` al principio del `ORDER BY` y después el criterio de desempate |
| Ordenar un reporte final de `DISTINCT ON` por `importe DESC` directamente | Al cambiar el `ORDER BY` rompes el requisito de `DISTINCT ON` | Resuelve `DISTINCT ON` en una CTE o subconsulta y aplica el `ORDER BY importe DESC` en el `SELECT` externo |
| Olvidar un criterio determinista de desempate en `DISTINCT ON` | Ante dos pedidos con la misma fecha, PostgreSQL devuelve cualquiera según el orden físico | Añade siempre `id DESC` o `id ASC` como última columna del `ORDER BY` |

## Criterio profesional

Usa **`FILTER (WHERE ...)`** siempre que escribas SQL dirigido a PostgreSQL (o SQLite 3.30+ / DuckDB) y necesites varias métricas condicionales en un solo `GROUP BY`: reduce errores de `COUNT` frente a `CASE`, funciona con cualquier agregado (incluidos `AVG`, `MAX` y `array_agg`) y comunica el propósito sin boilerplate.

Usa **`DISTINCT ON`** cuando necesites **estrictamente la primera fila por grupo** (top-1) y quieras aprovechar un índice compuesto existente en PostgreSQL. Si necesitas **top-3** por grupo o compatibilidad estricta con motores que no soportan `DISTINCT ON` (MySQL, SQL Server), recurre a `ROW_NUMBER() OVER (PARTITION BY ...)` en una CTE.

## Checklist

- [ ] Reemplazaste múltiples subconsultas o self-joins por agregados con `FILTER (WHERE ...)` en una sola pasada.
- [ ] Envolviste `SUM(...) FILTER (...)` con `COALESCE(..., 0)` para evitar `NULL` y sorpresas con `ORDER BY ... DESC`.
- [ ] Conservaste en el reporte los grupos con 0 coincidencias evitando filtrar de más en el `WHERE` global.
- [ ] Al usar `DISTINCT ON (a)`, `ORDER BY` empieza exactamente por `a` y termina con un desempate único (`id`).
- [ ] Validaste empates en `ORDER BY` final usando una columna determinista (`cliente_id ASC`).

:::callout[Idea clave]{type="key"}
**`FILTER (WHERE ...)`** y **`DISTINCT ON`** convierten informes complejos de PostgreSQL en consultas cortas de una sola pasada —recuerda siempre acompañar `SUM(...) FILTER (...)` con `COALESCE(..., 0)` para proteger tus rankings `DESC`.
:::
