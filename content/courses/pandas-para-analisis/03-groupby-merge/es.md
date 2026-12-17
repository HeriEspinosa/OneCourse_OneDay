---
title: groupby, merge y pivot_table
slug: groupby-merge-y-pivot-table
objective: Resumir y combinar tablas con groupby, agregaciones con nombre, merge validado y pivot_table.
minutes: 45
---

## Dividir, aplicar, combinar

`groupby` hace en pandas lo que `GROUP BY` en SQL o una tabla dinámica en Excel: **divide** las filas en grupos, **aplica** una función a cada grupo y **combina** los resultados.

```python
resumen = (
    ventas
    .groupby("region", as_index=False)
    .agg(
        pedidos=("order_id", "count"),
        total=("importe", "sum"),
        ticket_medio=("importe", "mean"),
    )
    .sort_values("total", ascending=False)
)
```

Las **agregaciones con nombre** (`nueva_columna=("columna", "función")`) dejan columnas claras, listas para un informe. Funciones habituales: `sum`, `mean`, `median`, `count` (cuenta valores no nulos), `size` (cuenta filas), `nunique` (valores distintos), `min` y `max`.

## Combinar tablas: merge

```python
enriquecido = ventas.merge(
    clientes, on="cliente_id", how="left", validate="many_to_one"
)
```

| `how` | Resultado |
|---|---|
| `inner` | Solo las filas con coincidencia en ambas tablas |
| `left` | Todas las filas de la izquierda; sin coincidencia, columnas nuevas en `NaN` |
| `outer` | Todas las filas de ambas |

`validate="many_to_one"` comprueba que cada `cliente_id` aparece **una sola vez** en `clientes`. Si hay clientes duplicados, un merge sin validar **multiplica filas** en silencio y los totales salen inflados, uno de los errores más frecuentes en análisis. Después de un `left` válido, el número de filas debe ser el mismo que el de la tabla izquierda.

## pivot_table: la tabla dinámica en código

```python
ventas.pivot_table(index="region", columns="mes", values="importe",
                   aggfunc="sum", fill_value=0)
```

Filas, columnas, valores y función: exactamente las zonas de la tabla dinámica de Excel, pero reproducible y versionable. Con `margins=True` añade totales por fila y columna; las combinaciones sin datos aparecen como `NaN` salvo que indiques `fill_value`.

Cuando el resumen está listo, `to_csv` o `to_excel` lo entregan al equipo de negocio, y el mismo script lo regenera el próximo trimestre con datos nuevos en segundos.

:::callout[Comprueba los totales]{type="tip"}
Después de cada `merge` o `groupby`, compara el total con el de los datos de origen (`ventas["importe"].sum()`). Si no cuadra, algo se duplicó o se perdió por el camino.
:::
