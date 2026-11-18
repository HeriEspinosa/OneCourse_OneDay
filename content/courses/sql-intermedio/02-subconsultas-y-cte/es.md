---
title: Subconsultas y CTE
slug: subconsultas-y-cte
objective: Resolver una consulta en dos pasos con una CTE (WITH) que calcule un resumen y lo compare con cada fila.
minutes: 50
---

## Cuando una consulta necesita otra

Muchas preguntas reales tienen dos pasos: «¿qué productos cuestan más que **el promedio de su categoría**?». Primero hay que calcular el promedio de cada categoría; después, comparar cada producto con el suyo. SQL resuelve esto con **subconsultas**: una consulta dentro de otra.

```sql
SELECT nombre, precio
FROM productos
WHERE precio > (SELECT AVG(precio) FROM productos);
```

Esa subconsulta devuelve un solo valor (el promedio global). Pero para comparar con el promedio **de cada categoría** necesitamos una tabla de promedios y unirla con los productos.

## WITH: consultas con nombre

Una **CTE** (*Common Table Expression*) le pone nombre a un resultado intermedio con `WITH`. Se lee de arriba abajo, como una receta:

```sql
WITH promedios AS (
  SELECT categoria, AVG(precio) AS promedio
  FROM productos
  GROUP BY categoria
)
SELECT p.id, p.nombre, p.categoria, p.precio
FROM productos p
JOIN promedios pr ON pr.categoria = p.categoria
WHERE p.precio > pr.promedio;
```

1. `promedios` es una tabla temporal con una fila por categoría.
2. La consulta principal une cada producto con el promedio de **su** categoría y filtra.

Puedes encadenar varias CTE separadas por comas (`WITH a AS (…), b AS (…)`) y cada una puede usar las anteriores. Así una consulta de 40 líneas se convierte en pasos con nombre que cualquiera del equipo entiende y revisa.

## Subconsulta, CTE o JOIN

- Una **subconsulta escalar** (devuelve un valor) va bien en `WHERE` o en el `SELECT`.
- `WHERE x IN (SELECT …)` y `WHERE EXISTS (SELECT …)` preguntan si hay coincidencias en otra tabla.
- Una **CTE** brilla cuando el resultado intermedio tiene varias columnas o se usa más de una vez.

:::callout[Rendimiento]{type="tip"}
Desde PostgreSQL 12, una CTE que se usa una sola vez y no tiene efectos secundarios se integra en la consulta principal (*inlining*), así que no cuesta más que escribirlo todo junto. Úsalas sin miedo para ganar legibilidad.
:::

Ojo con la comparación: «más que el promedio» es `>`, no `>=`. Los datos de prueba incluyen productos que valen **exactamente** el promedio de su categoría.
