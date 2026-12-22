---
title: Subconsultas y expresiones de tabla común (CTE)
slug: subconsultas-y-cte
objective: Estructurar consultas analíticas complejas en pasos legibles con CTEs y subconsultas SQL.
minutes: 55
---

## Situación real

Trabajas en el equipo de precios de un marketplace de electrónica con 80 000 SKUs distribuidos en 15 categorías. El gerente comercial te pide listar los productos «premium» de cada categoría: aquellos cuyo precio es **estrictamente mayor que el precio promedio de su propia categoría**.

Si intentas escribir `WHERE precio > AVG(precio)` directamente en el `SELECT`, PostgreSQL rechaza la consulta porque las funciones agregadas no se permiten en `WHERE`. Un compañero resuelve el problema metiendo tres subconsultas anidadas dentro de `FROM` y `WHERE`, difíciles de leer y casi imposibles de depurar. El patrón profesional consiste en descomponer el problema de arriba hacia abajo con una **Expresión de Tabla Común (`WITH` / CTE)**.

## El concepto

Tanto las **subconsultas** como las **CTEs (*Common Table Expressions*)** te permiten producir un conjunto de filas intermedio y reutilizarlo dentro de una consulta más grande, pero cumplen roles distintos en legibilidad y diseño:

1. **CTE (`WITH nombre AS (SELECT ...)`):** define una «tabla temporal con nombre» válida únicamente durante la ejecución de esa consulta. Puedes encadenar varias CTEs separadas por comas, de modo que el lector sigue la lógica paso a paso (Paso 1: promedios por categoría; Paso 2: cruce con productos y filtrado), igual que una serie de funciones bien nombradas en código.
2. **Subconsulta escalar / en `WHERE` (`IN`, `EXISTS`):** útil para filtros puntuales de existencia (`WHERE EXISTS (SELECT 1 FROM pedidos o WHERE o.cliente_id = c.id)`), porque `EXISTS` se detiene en la primera coincidencia y maneja `NULL` de forma segura.
3. **Subconsulta correlacionada:** se refiere a una columna de la consulta externa (por ejemplo, calcular `AVG(precio)` por cada fila externa). Aunque PostgreSQL suele optimizarla a un join interno, resulta mucho más clara y auditable expresada como CTE agregada + `JOIN`.

Un dato técnico clave de PostgreSQL 12+ (vigente en PostgreSQL 16/17/18): las CTEs no recursivas referenciadas una sola vez se **integran (*inline*) automáticamente** en el plan de ejecución del optimizador (no crean barreras de optimización artificiales), salvo que pidas explícitamente `AS MATERIALIZED` cuando quieras evaluar un cálculo costoso una sola vez y reutilizarlo múltiples veces.

## Ejemplo trabajado

Veamos cómo identificar todos los productos que superan el precio promedio de su propia categoría usando una CTE limpia y un `JOIN` explícito:

```sql
WITH promedios_categoria AS (
  SELECT
    categoria,
    AVG(precio) AS precio_promedio
  FROM productos
  GROUP BY categoria
)
SELECT
  p.id,
  p.nombre,
  p.categoria,
  p.precio
FROM productos p
JOIN promedios_categoria pc
  ON pc.categoria = p.categoria
WHERE p.precio > pc.precio_promedio
ORDER BY p.categoria ASC, p.precio DESC, p.id ASC;
```

Sigue la lógica de lectura en cinco segundos:

1. `promedios_categoria` produce exactamente **una fila por categoría** con su `precio_promedio` exacto (`numeric` sin redondeos prematuros).
2. El `JOIN` adjunta ese promedio a cada producto de la categoría sin duplicar filas porque `categoria` es única en la CTE.
3. El filtro `WHERE p.precio > pc.precio_promedio` conserva únicamente los estrictamente superiores (un producto cuyo precio sea **igual** al promedio —o único en su categoría— queda excluido).
4. Si necesitáramos depurar por qué un producto concreto entró o salió, basta con ejecutar `SELECT * FROM promedios_categoria` de forma aislada.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
| --- | --- | --- |
| Usar `AVG(precio)` directamente en `WHERE` | PostgreSQL lanza `aggregate functions are not allowed in WHERE` | Calcula el agregado en una CTE (o subconsulta) y filtra después en el `SELECT` externo |
| Comparar contra el promedio global `WHERE precio > (SELECT AVG(precio) FROM productos)` | Productos caros de categorías baratas desaparecen y todos los portátiles entran | Agrupa el promedio `GROUP BY categoria` en la CTE y cruza por `categoria` |
| Usar `>=` en vez de `>` cuando el requisito pide «mayor que el promedio» | Categorías con un solo producto o precios idénticos se cuelan en el resultado | Verifica estrictamente si el negocio pide estrictamente mayor (`>`) o mayor o igual (`>=`) |
| Multiplicar filas en el `JOIN` porque la CTE no agrupó por la clave de cruce | Un mismo producto aparece repetido varias veces en la salida | Asegura que la CTE tenga granularidad 1 fila por clave (`GROUP BY categoria`) antes de hacer `JOIN` |
| Usar `NOT IN (SELECT ...)` sobre una columna que puede contener `NULL` | La consulta devuelve cero filas en silencio | Sustituye por `NOT EXISTS (SELECT 1 FROM ... WHERE ...)` |

## Criterio profesional

Usa **CTEs (`WITH`)** siempre que tu consulta requiera más de un nivel de agregación, cruce de métricas por grupo o tres o más transformaciones secuenciales: tu «yo del futuro» y los revisores de PR te lo agradecerán. Da a cada CTE un nombre de dominio descriptivo (`promedios_categoria`, `clientes_activos_q4`), nunca `cte1` o `temp`.

Reserva las subconsultas cortas en `WHERE` para **`EXISTS` / `NOT EXISTS`** (semi-joins y anti-joins), donde expresan la intención con máxima claridad y permiten al planificador de PostgreSQL detener el escaneo al primer acierto. Y recuerda que en reportes que comparan cada fila con el promedio de su grupo también existe la alternativa con función de ventana (`AVG(precio) OVER (PARTITION BY categoria)`); elige CTE + `GROUP BY` cuando necesites reutilizar o filtrar ese agregado por categoría en varios pasos.

## Checklist

- [ ] Cada CTE tiene un nombre descriptivo y una granularidad clara (1 fila por clave de agrupación).
- [ ] Evitaste anidar subconsultas de tres niveles dentro de `FROM` cuando una CTE encadenada es más legible.
- [ ] Al cruzar la CTE con la tabla principal, la clave del `JOIN` es única en la CTE para no duplicar filas.
- [ ] Comprobaste casos límite: categorías con un solo producto y productos exactamente iguales al promedio.
- [ ] Usas `NOT EXISTS` en lugar de `NOT IN` cuando la subconsulta podría devolver `NULL`.

:::callout[Idea clave]{type="key"}
Una **CTE (`WITH`)** convierte consultas enredadas en pasos con nombre que se leen de arriba abajo, se depuran por separado y mantienen intacto el rendimiento del optimizador de PostgreSQL.
:::
