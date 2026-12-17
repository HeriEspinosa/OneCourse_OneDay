---
title: Tablas dinámicas
slug: tablas-dinamicas
objective: Resumir miles de filas con una tabla dinámica y calcular a mano la misma agregación para validar el resultado.
minutes: 45
---

## Responder preguntas en segundos

«¿Cuánto vendimos por región y mes?» Con 20 000 filas, escribir fórmulas para cada combinación es lento y frágil. Una **tabla dinámica** (Insertar → Tabla dinámica) resume los datos arrastrando campos a cuatro zonas:

| Zona | Qué hace | Ejemplo |
|---|---|---|
| **Filas** | Un grupo por cada valor distinto | Región |
| **Columnas** | Abre cada grupo en columnas | Mes |
| **Valores** | Lo que se agrega: suma, recuento, promedio… | Suma de Importe |
| **Filtros** | Limita los datos de toda la tabla | Canal = Web |

Por dentro hace lo mismo que un `GROUP BY` en SQL: agrupa por los valores de las filas y columnas y aplica una función de agregación a cada grupo.

## Buenas prácticas

- **El origen debe ser una Tabla** (`Ctrl+T`). Así, al añadir filas nuevas, basta con actualizar.
- **Actualiza.** Una tabla dinámica **no** se recalcula sola cuando cambian los datos: clic derecho → *Actualizar*, o *Datos → Actualizar todo*.
- **Revisa la función de valores.** Si la columna tiene celdas vacías o texto, Excel propone **Cuenta** en lugar de **Suma**; un informe con recuentos en vez de importes es un error clásico.
- **Agrupa fechas** por mes, trimestre o año desde el propio campo de fecha.
- **Mostrar valores como** «% del total general» o «% del total de fila» responde a preguntas de peso relativo sin fórmulas extra.
- En Microsoft 365, las funciones `GROUPBY` y `PIVOTBY` hacen agregaciones similares mediante fórmulas que se recalculan solas.

## Validar antes de presentar

Un buen analista comprueba que el total general coincide con `=SUMA(Ventas[Importe])` y verifica a mano una celda concreta con `SUMAR.SI.CONJUNTO`. Si no cuadra, lo habitual es un dato mal escrito («Norte» y «norte ») o filas fuera del rango de origen.

En la práctica programarás la agregación que hace una tabla dinámica, para entender exactamente qué calcula.

:::callout[Datos limpios, resumen fiable]{type="tip"}
Una tabla dinámica agrupa por el valor **exacto**: «Norte», «norte» y «Norte » serán tres filas distintas. Normaliza los textos antes de resumir.
:::
