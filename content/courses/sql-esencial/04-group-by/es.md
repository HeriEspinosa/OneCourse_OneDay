---
title: Resumir datos con GROUP BY y HAVING
slug: resumir-con-group-by
objective: Calcular métricas agregadas por grupo con GROUP BY, COUNT, SUM y HAVING separando el filtrado de filas del de grupos.
minutes: 55
---

## Situación real

Eres analista de datos en un comercio minorista con 60 000 pedidos trimestrales. El equipo de fidelización prepara una campaña VIP y te pide un listado de **clientes recurrentes**: aquellos que acumulan **al menos 2 pedidos pagados**, mostrando el nombre del cliente, el número de pedidos pagados, el importe total pagado y el ticket promedio redondeado a 2 decimales. Un compañero nuevo incluye pedidos cancelados al contar y luego intenta filtrar el mínimo de pedidos dentro del `WHERE`, lo que provoca un error de sintaxis o, peor aún, otorga beneficios VIP a clientes que cancelaron casi todas sus compras.

## El concepto

Cuando una consulta responde preguntas agregadas («cuánto», «cuántos», «cuál es el promedio por categoría o cliente»), pasa de devolver filas individuales a devolver **una fila por grupo** mediante **funciones de agregación** y **`GROUP BY`**:

| Función | Qué calcula | Comportamiento con `NULL` |
|---|---|---|
| `COUNT(*)` | Total de filas del grupo | Cuenta todas las filas, aunque tengan `NULL` |
| `COUNT(columna)` | Filas donde `columna` tiene valor | Ignora los `NULL` |
| `COUNT(DISTINCT columna)` | Valores únicos no nulos | Ignora los `NULL` |
| `SUM(columna)` / `AVG(columna)` | Suma / promedio numérico | Ignora los `NULL`; devuelve `NULL` si todo es `NULL` |
| `MIN(columna)` / `MAX(columna)` | Valor mínimo y máximo | Ignora los `NULL` |

La clave para nunca equivocarse es memorizar el **orden lógico de ejecución** en PostgreSQL:

1. **`FROM`**: toma la tabla.
2. **`WHERE`**: descarta **filas individuales** antes de agrupar (por ejemplo, elimina pedidos `pendiente` y `cancelado`).
3. **`GROUP BY`**: agrupa las filas sobrevivientes según las columnas indicadas.
4. **`HAVING`**: descarta **grupos completos** usando condiciones sobre agregaciones (por ejemplo, `HAVING COUNT(*) >= 2`).
5. **`SELECT`**: calcula las columnas y expresiones finales (como `ROUND(AVG(total), 2)`).
6. **`ORDER BY`**: ordena los grupos resultantes.

En PostgreSQL rige una regla estricta: **toda columna que aparezca en `SELECT` fuera de una función de agregación debe figurar en `GROUP BY`** (salvo dependencia funcional de una clave primaria).

## Ejemplo trabajado

Con la tabla `pedidos`:

```sql
CREATE TABLE pedidos (
  id      int PRIMARY KEY,
  cliente text NOT NULL,
  total   numeric(10,2) NOT NULL,
  estado  text NOT NULL -- 'pagado' | 'pendiente' | 'cancelado'
);
```

Supongamos estos datos:

| id | cliente | total | estado |
|---|---|---|---|
| 1 | Ana | 100.00 | pagado |
| 2 | Ana | 50.00 | pagado |
| 3 | Ana | 25.00 | pagado |
| 4 | Ana | 400.00 | cancelado |
| 5 | Luis | 200.00 | pagado |
| 6 | Luis | 180.00 | cancelado |
| 7 | Marta | 90.00 | pagado |
| 8 | Marta | 85.00 | pagado |

Paso a paso:
- **`WHERE estado = 'pagado'`** descarta las filas `4` (Ana) y `6` (Luis) **antes** de formar grupos.
- **`GROUP BY cliente`** produce tres grupos: Ana (3 pedidos, suma 175.00, promedio 58.33), Luis (1 pedido, suma 200.00) y Marta (2 pedidos, suma 175.00, promedio 87.50).
- **`HAVING COUNT(*) >= 2`** descarta a Luis, que solo tuvo 1 pedido pagado (su pedido cancelado nunca entró al conteo).
- **`ORDER BY total DESC, cliente ASC`** desempata el total `175.00` colocando a Ana antes que a Marta.

```sql
SELECT
  cliente,
  COUNT(*) AS pedidos,
  SUM(total) AS total,
  ROUND(AVG(total), 2) AS ticket_promedio
FROM pedidos
WHERE estado = 'pagado'
GROUP BY cliente
HAVING COUNT(*) >= 2
ORDER BY total DESC, cliente ASC;
```

Resultado exacto:

| cliente | pedidos | total | ticket_promedio |
|---|---|---|---|
| Ana | 3 | 175.00 | 58.33 |
| Marta | 2 | 175.00 | 87.50 |

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Escribir `WHERE COUNT(*) >= 2` | PostgreSQL lanza `aggregate functions are not allowed in WHERE` | Mueve toda condición sobre funciones de agregación a la cláusula `HAVING` |
| Poner filtros de fila (como `estado = 'pagado'`) dentro de `HAVING` | Fallo de sintaxis si la columna no está en `GROUP BY`, o escaneo innecesario antes de filtrar | Filtra siempre las filas individuales en `WHERE` antes de agrupar |
| Usar `COUNT(*)` cuando el negocio pregunta «cuántos clientes distintos compraron» | El reporte cuenta pedidos totales en lugar de personas únicas | Usa `COUNT(DISTINCT cliente)` cuando la métrica exige unicidad |
| Incluir una columna en `SELECT` sin agruparla ni agregarla | PostgreSQL rechaza la consulta con `column must appear in the GROUP BY clause` | Añade la columna al `GROUP BY` o envuélvela en la agregación correcta |
| Olvidar redondear promedios `AVG(total)` | PostgreSQL devuelve `numeric` con 16+ decimales (`58.3333333333333333`) | Aplica `ROUND(AVG(total), 2)` explícitamente según el contrato del reporte |

## Criterio profesional

Separar `WHERE` de `HAVING` no es solo una cuestión de sintaxis: tiene impacto directo en **rendimiento**. Todo lo que filtras en `WHERE` reduce el volumen de filas antes de que el motor construya la tabla hash o ordene los grupos en memoria. Cuantas menos filas lleguen a `GROUP BY`, más rápida y barata es la consulta.

En reportes de negocio, presta mucha atención a cómo `AVG` trata los valores faltantes (`NULL`) frente a ceros (`0`): si una tabla de calificaciones tiene valores `[5, 5, NULL]`, `AVG` devuelve `5.0`, no `3.33`. De igual manera, si una consulta sobre toda la tabla sin `GROUP BY` filtra todas las filas, `COUNT(*)` devuelve `0`, pero `SUM` devuelve `NULL` —tema que profundizarás al trabajar con `NULL` y `COALESCE` en consultas avanzadas.

Por último, aunque PostgreSQL permite usar el alias del `SELECT` dentro de `ORDER BY` (`ORDER BY total DESC`), **no** permite usar ese alias dentro de `HAVING`: en `HAVING` repite siempre la expresión agregada (`HAVING COUNT(*) >= 2`).

## Checklist

- [ ] Filtré todas las condiciones de fila individual (como `estado = 'pagado'`) en `WHERE` antes de agrupar.
- [ ] Verifiqué que toda columna no agregada del `SELECT` aparece en `GROUP BY`.
- [ ] Apliqué las condiciones sobre métricas agregadas en `HAVING` repitiendo la función (sin alias del `SELECT`).
- [ ] Elegí conscientemente entre `COUNT(*)`, `COUNT(col)` y `COUNT(DISTINCT col)` y redondeé `AVG` cuando el requisito fija decimales.
- [ ] Cerré `ORDER BY` con un criterio determinista de desempate (por ejemplo, `cliente ASC`).

:::callout[Idea clave]{type="key"}
`WHERE` filtra **filas** antes de formar los grupos; `HAVING` filtra **grupos** después de calcular las agregaciones. Respetar ese orden lógico evita errores de negocio y mejora el rendimiento.
:::
