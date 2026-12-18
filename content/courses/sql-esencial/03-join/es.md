---
title: Combinar tablas con JOIN
slug: combinar-tablas-con-join
objective: Combinar dos tablas relacionadas con JOIN sin perder las filas que no tienen coincidencias.
minutes: 45
---

## Los datos viven en varias tablas

Una base de datos bien diseñada no repite información: los clientes están en una tabla y los pedidos en otra. Cada pedido guarda el **id** de su cliente (`cliente_id`), que es una referencia a la tabla `clientes`. Para responder "¿cuánto compró cada cliente?" hay que **unir** ambas tablas.

```sql
SELECT c.nombre, p.total
FROM clientes c
JOIN pedidos p ON p.cliente_id = c.id;
```

`c` y `p` son **alias**: nombres cortos para no repetir el nombre de cada tabla. La condición `ON` dice cómo se relacionan las filas.

## INNER JOIN y LEFT JOIN

- `JOIN` (o `INNER JOIN`) devuelve solo las combinaciones que coinciden. **Un cliente sin pedidos desaparece del resultado.**
- `LEFT JOIN` conserva **todas** las filas de la tabla de la izquierda. Si un cliente no tiene pedidos, sus columnas de `pedidos` llegan como `NULL`.

```sql
SELECT c.nombre, COALESCE(SUM(p.total), 0) AS total
FROM clientes c
LEFT JOIN pedidos p ON p.cliente_id = c.id
GROUP BY c.id, c.nombre;
```

`COALESCE(x, 0)` devuelve `0` cuando `x` es `NULL`: así un cliente sin compras aparece con total 0 en lugar de vacío.

:::callout[Agrupa por la clave, no por el nombre]{type="warning"}
Dos clientes distintos pueden llamarse igual. Si agrupas solo por `nombre`, sumarías los pedidos de ambos como si fueran una persona. Agrupa por `c.id` (la clave) y muestra el nombre.
:::

## Un ejemplo con datos

| clientes | | | pedidos | | |
|---|---|---|---|---|---|
| **id** | **nombre** | | **id** | **cliente_id** | **total** |
| 1 | Ana | | 10 | 1 | 120 |
| 2 | Luis | | 11 | 1 | 80 |
| 3 | Marta | | 12 | 2 | 50 |

- Con `JOIN`: Ana aparece **dos veces** (una por pedido), Luis una y **Marta no aparece**.
- Con `LEFT JOIN`: Marta aparece una vez con `total` en `NULL`.
- Agrupando por cliente con `LEFT JOIN` y `COALESCE`: Ana 200, Luis 50, Marta 0.

:::callout[La trampa de las filas multiplicadas]{type="warning"}
Si unes clientes con **pedidos** y además con **devoluciones** (dos tablas de «uno a muchos»), cada pedido se combina con cada devolución del mismo cliente: con 3 pedidos y 2 devoluciones obtienes 6 filas, y `SUM(p.total)` cuenta cada pedido dos veces. Resume cada tabla por separado (con subconsultas o CTE) y une los resúmenes.
:::

## Cómo comprobar tu JOIN

Antes de dar una consulta por buena, hazte tres preguntas: ¿aparece cada cliente exactamente una vez?, ¿aparecen los clientes sin pedidos?, ¿qué pasa con los pedidos de un cliente que no existe? Los datos de prueba de la práctica incluyen esos tres casos.
