---
title: groupby, merge y pivot_table
slug: groupby-merge-y-pivot-table
objective: Resumir y combinar tablas con groupby, agregaciones con nombre, merge validado y pivot_table.
minutes: 50
---

## Situación real

Clara, analista de una distribuidora de bebidas, prepara el informe de ventas por segmento de cliente. Une la tabla de pedidos con la de clientes, agrupa por segmento y obtiene un total de 4,9 millones de euros. El total real de pedidos es de 3,2 millones. Tras revisar, descubre que la tabla de clientes tenía 140 clientes repetidos porque el CRM guarda una fila por cada cambio de dirección. El `merge` multiplicó en silencio los pedidos de esos clientes y el informe exageraba en un 50 % el peso del segmento de hostelería. La dirección ya había empezado a reasignar comerciales con esa cifra.

## El concepto

**Dividir, aplicar, combinar.** `groupby` hace en pandas lo que `GROUP BY` en SQL o una tabla dinámica en Excel: **divide** las filas en grupos, **aplica** una función a cada grupo y **combina** los resultados.

```python
resumen = (
    ventas
    .groupby("region", as_index=False)
    .agg(
        pedidos=("order_id", "count"),
        clientes=("cliente_id", "nunique"),
        total=("importe", "sum"),
        ticket_medio=("importe", "mean"),
    )
    .sort_values("total", ascending=False)
)
```

Las **agregaciones con nombre** (`nueva_columna=("columna", "función")`) dejan columnas claras, listas para un informe. Funciones habituales: `sum`, `mean`, `median`, `count` (cuenta valores no nulos), `size` (cuenta filas), `nunique` (valores distintos), `min` y `max`. Para añadir a cada fila un dato de su grupo sin reducir la tabla, se usa `transform`: `ventas["peso_en_region"] = ventas["importe"] / ventas.groupby("region")["importe"].transform("sum")`.

**Combinar tablas con merge:**

```python
enriquecido = ventas.merge(clientes, on="cliente_id", how="left", validate="many_to_one")
```

| `how` | Resultado |
|---|---|
| `inner` | Solo las filas con coincidencia en ambas tablas |
| `left` | Todas las filas de la izquierda; sin coincidencia, columnas nuevas en `NaN` |
| `outer` | Todas las filas de ambas |
| `left_anti` (pandas 3) | Filas de la izquierda **sin** coincidencia en la derecha |

`validate="many_to_one"` comprueba que cada `cliente_id` aparece **una sola vez** en `clientes` y lanza un error si no es así. Con `indicator=True`, pandas añade la columna `_merge`, que indica si cada fila vino de ambas tablas o solo de una.

**Tipos de relación.** Antes de unir, pregúntate cuántas filas de cada tabla corresponden a una fila de la otra. En una relación **uno a uno** (`one_to_one`), cada clave aparece una vez en ambos lados. En **muchos a uno** (`many_to_one`), la tabla de hechos, como los pedidos, repite la clave y la tabla de búsqueda, como los clientes, no. En **muchos a muchos**, ambas tablas repiten la clave y el resultado multiplica filas: casi siempre indica que falta una agregación previa o que se ha elegido mal la clave. Declarar la relación con `validate` convierte esa pregunta en una comprobación automática.

**pivot_table, la tabla dinámica en código:**

```python
ventas.pivot_table(index="region", columns="mes", values="importe",
                   aggfunc="sum", fill_value=0, margins=True)
```

Filas, columnas, valores y función: las mismas zonas de la tabla dinámica de Excel, pero reproducible y versionable. Con `margins=True` añade totales por fila y columna.

**Novedad de pandas 3:** al agrupar por una columna categórica, `observed=True` es ahora el valor por defecto, así que solo aparecen las categorías que tienen datos.

## Ejemplo trabajado

Clara rehace el informe protegiendo cada paso:

```python
total_origen = pedidos["importe"].sum()             # 3 214 560.00

clientes["cliente_id"].duplicated().sum()           # 140 clientes repetidos
clientes_unicos = (clientes.sort_values("fecha_alta")
                   .drop_duplicates("cliente_id", keep="last"))

enriquecido = pedidos.merge(clientes_unicos, on="cliente_id",
                            how="left", validate="many_to_one", indicator=True)
assert len(enriquecido) == len(pedidos)             # el left no añade filas
print(enriquecido["_merge"].value_counts())         # 62 pedidos sin cliente en el CRM

por_segmento = (enriquecido
                .fillna({"segmento": "Sin segmento"})
                .groupby("segmento", as_index=False)
                .agg(total=("importe", "sum"), pedidos=("order_id", "count")))
assert round(por_segmento["total"].sum(), 2) == round(total_origen, 2)
```

Las dos comprobaciones con `assert` detienen el script si el `merge` duplica filas o si el total no cuadra. Clara conserva la versión más reciente de cada cliente, informa de los 62 pedidos sin cliente en lugar de esconderlos y el peso de hostelería baja del 41 % al 27 %. La dirección aplaza la reasignación de comerciales hasta revisar las cifras corregidas.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| `merge` sin `validate` con claves duplicadas | Filas multiplicadas y totales inflados | `validate="many_to_one"` y deduplicar antes |
| Usar `inner` sin pensarlo | Desaparecen pedidos sin cliente en el CRM | `left` con `indicator=True` y revisar `_merge` |
| Confundir `count` con `size` | Recuentos distintos cuando hay nulos | `size` para filas, `count` para valores no nulos |
| Media de medias por grupos | Un resultado ponderado de forma incorrecta | Recalcular desde los datos de detalle |
| Claves con tipos distintos (`"0012"` frente a `12`) | El `merge` no encuentra coincidencias | Unificar el tipo de la clave antes de unir |
| No comparar el total final con el de origen | Errores invisibles hasta que alguien decide con ellos | `assert` sobre el total después de cada paso |

## Criterio profesional

Cada `merge` es una hipótesis sobre la relación entre dos tablas: «cada pedido tiene un solo cliente». Un profesional la **declara** con `validate` en lugar de suponerla. Después de cada unión o agregación **compara totales y número de filas** con los datos de origen, y deja esas comprobaciones en el código para que se ejecuten también el mes siguiente. Las filas que no encuentran pareja son información: unos pedidos sin cliente pueden revelar un problema en el CRM más importante que el propio informe. Y cuando un resumen se repite cada mes, `to_csv` o `to_excel` lo entregan al equipo de negocio, y el mismo script lo regenera con datos nuevos en segundos. Cuando un resumen alimenta otros informes, documenta también qué tabla es la fuente de verdad de cada columna, para que nadie vuelva a unir los mismos datos dos veces por error.

## Checklist

- [ ] Usé agregaciones con nombre para obtener columnas claras.
- [ ] Comprobé que la clave de la tabla de búsqueda no tiene duplicados.
- [ ] Declaré la relación esperada con `validate` en cada `merge`.
- [ ] Revisé las filas sin coincidencia con `indicator=True`.
- [ ] Comparé el número de filas y el total con los datos de origen.
- [ ] Unifiqué el tipo de las claves antes de unir.

:::callout[Idea clave]{type="key"}
Cada merge es una hipótesis sobre los datos: decláralo con `validate`, revisa lo que no encuentra pareja y comprueba que el total final cuadra con el de origen.
:::
