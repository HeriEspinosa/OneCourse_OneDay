---
title: Funciones de ventana
slug: funciones-de-ventana
objective: Calcular rankings por grupo con ROW_NUMBER() OVER (PARTITION BY … ORDER BY …) sin perder el detalle de cada fila.
minutes: 50
---

## GROUP BY resume; las ventanas no

`GROUP BY` convierte muchas filas en una por grupo: sabes cuánto vendió cada vendedor, pero pierdes cada venta. Una **función de ventana** calcula sobre un grupo de filas relacionadas **y conserva todas las filas**. Se reconoce por la palabra `OVER`:

```sql
SELECT id, vendedor, monto,
       SUM(monto) OVER (PARTITION BY vendedor) AS total_vendedor
FROM ventas;
```

Cada venta sigue en el resultado, y al lado aparece el total de su vendedor.

## Las piezas de OVER

- `PARTITION BY vendedor`: divide las filas en grupos (ventanas). Sin él, la ventana es toda la tabla.
- `ORDER BY monto DESC`: ordena las filas **dentro** de cada ventana. Es imprescindible para rankings y acumulados.

```sql
SUM(monto) OVER (PARTITION BY vendedor ORDER BY fecha) AS acumulado
```

Con `ORDER BY`, `SUM` se convierte en un **total acumulado**: cada fila suma las anteriores de su ventana.

## Tres formas de numerar

| Función | Empates en 300, 300, 250 |
|---|---|
| `ROW_NUMBER()` | 1, 2, 3 — siempre números distintos |
| `RANK()` | 1, 1, 3 — empatan y salta un puesto |
| `DENSE_RANK()` | 1, 1, 2 — empatan sin saltar |

Para quedarte con **una sola fila por grupo** (la venta más alta de cada vendedor) usa `ROW_NUMBER()` con un desempate explícito en el `ORDER BY`, y filtra `= 1`.

## Filtrar por la ventana

Las funciones de ventana se calculan **después** del `WHERE`, así que no puedes escribir `WHERE ROW_NUMBER() … = 1`. Calcula el número en una CTE y filtra fuera:

```sql
WITH ranking AS (
  SELECT vendedor, id, monto,
         ROW_NUMBER() OVER (PARTITION BY vendedor ORDER BY monto DESC, id) AS puesto
  FROM ventas
)
SELECT vendedor, id, monto FROM ranking WHERE puesto = 1;
```

:::callout[El desempate es parte del requisito]{type="key"}
Si dos ventas del mismo vendedor tienen el mismo monto, `ROW_NUMBER()` elegirá una al azar salvo que le digas cómo desempatar. Por eso el `ORDER BY` de la ventana termina en `id`.
:::

En la práctica obtendrás la venta más alta de cada vendedor. Los datos de prueba incluyen vendedores con montos empatados.
