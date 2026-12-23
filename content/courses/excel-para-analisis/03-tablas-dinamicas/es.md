---
title: Tablas dinámicas
slug: tablas-dinamicas
objective: Resumir miles de filas con una tabla dinámica y calcular a mano la misma agregación para validar el resultado.
minutes: 50
---

## Situación real

Lorena, responsable de operaciones de una cadena de tiendas, tiene 20 000 filas de ventas del año y una reunión en una hora. Le preguntarán cuánto vendió cada región por mes y qué canal pesa más. Intentó escribir una fórmula para cada combinación y se perdió a las pocas columnas. Un compañero le pasó una tabla dinámica hecha la semana anterior, pero los números no coincidían con el sistema: nadie la había actualizado, la región «Norte» aparecía dos veces porque algunas filas decían «norte » y la columna de importes mostraba recuentos en lugar de sumas.

## El concepto

Una **tabla dinámica** (Insertar → Tabla dinámica) resume datos arrastrando campos a cuatro zonas:

| Zona | Qué hace | Ejemplo |
|---|---|---|
| **Filas** | Un grupo por cada valor distinto | Región |
| **Columnas** | Abre cada grupo en columnas | Mes |
| **Valores** | Lo que se agrega: suma, recuento, promedio… | Suma de Importe |
| **Filtros** | Limita los datos de toda la tabla | Canal = Web |

Por dentro hace lo mismo que un `GROUP BY` en SQL: agrupa por los valores **exactos** de filas y columnas y aplica una función de agregación a cada grupo. Las combinaciones sin datos aparecen vacías, no con cero.

**Buenas prácticas:**

- **El origen debe ser una Tabla** (`Ctrl+T`), para que las filas nuevas entren al actualizar.
- **Actualiza.** La tabla dinámica no se recalcula sola: clic derecho → *Actualizar* o *Datos → Actualizar todo*.
- **Revisa la función de valores.** Si la columna tiene celdas vacías o texto, Excel propone **Cuenta** en lugar de **Suma**.
- **Agrupa fechas** por mes, trimestre o año desde el propio campo de fecha.
- **Mostrar valores como** «% del total general» o «% del total de fila» responde a preguntas de peso relativo sin fórmulas extra.
- **Segmentaciones de datos** (*slicers*) permiten filtrar con botones, útiles en informes para otras personas.

En Microsoft 365, las funciones `AGRUPARPOR` y `PIVOTARPOR` (`GROUPBY` y `PIVOTBY`), disponibles para todos desde finales de 2024, hacen agregaciones parecidas con fórmulas que se recalculan solas.

## Ejemplo trabajado

Lorena empieza de cero en 15 minutos:

1. **Normaliza** la región en la Tabla de origen con una columna `=NOMPROPIO(ESPACIOS([@Región]))`, de modo que «norte » y «Norte» se agrupan juntas.
2. **Crea** la tabla dinámica desde la Tabla `Ventas`: Región en Filas, Fecha agrupada por mes en Columnas y Suma de Importe en Valores.
3. **Comprueba** que el campo de valores dice «Suma de Importe» y no «Cuenta de Importe».
4. **Añade** una segunda tabla con Canal en Filas y «% del total general» para ver el peso de cada canal.
5. **Valida** antes de presentar: el total general coincide con `=SUMA(Ventas[Importe])`, y la celda Norte-Marzo coincide con `=SUMAR.SI.CONJUNTO(Ventas[Importe]; Ventas[Región]; "Norte"; Ventas[Mes]; "Mar")`.

En la reunión le preguntan por el canal Web de la región Sur: lo resuelve en segundos arrastrando Canal a Filtros.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| No actualizar tras cambiar los datos | Se presentan números antiguos | Actualizar siempre antes de presentar |
| Origen como rango fijo en lugar de Tabla | Las filas nuevas quedan fuera | Crear la tabla dinámica desde una Tabla |
| Textos sin normalizar («Norte» y «norte ») | Un mismo grupo aparece varias veces | Limpiar y normalizar los textos en el origen |
| Recuento en lugar de suma | El informe muestra número de filas, no importes | Revisar la función de cada campo de valores |
| Escribir encima de la tabla dinámica | Se pierde al actualizar y rompe la confianza | Hacer cálculos adicionales fuera de la tabla |
| Presentar sin validar | Un error de datos llega a dirección | Contrastar el total y una celda con fórmulas |

## Criterio profesional

Un analista con criterio entiende qué calcula una tabla dinámica, no solo cómo se arrastra un campo. Sabe que agrupa por valores exactos y por eso limpia los textos antes; sabe que no se actualiza sola y por eso actualiza antes de cada presentación; y sabe que la función por defecto puede ser un recuento. Valida siempre el total y al menos una celda con una fórmula independiente. Elige la tabla dinámica para exploración rápida e informes interactivos, y las funciones `AGRUPARPOR` y `PIVOTARPOR` cuando necesita resultados que se recalculen solos dentro de un modelo. Cuando el informe es para otras personas, añade segmentaciones para los filtros importantes, cambia «Suma de Importe» por un nombre claro en cada campo de valores y anota la fecha de corte de los datos junto a la tabla.

## Checklist

- [ ] El origen es una Tabla con textos normalizados.
- [ ] Comprobé que los campos de valores usan la función correcta.
- [ ] Agrupé las fechas por el periodo que necesito.
- [ ] Actualicé la tabla dinámica antes de presentar.
- [ ] El total general coincide con la suma de la columna de origen.
- [ ] Validé al menos una celda con `SUMAR.SI.CONJUNTO`.
- [ ] Los cálculos adicionales están fuera de la tabla dinámica.

:::callout[Idea clave]{type="key"}
Una tabla dinámica agrupa por valores exactos y aplica una agregación a cada grupo, como un GROUP BY. Normaliza los datos antes, actualiza antes de presentar, revisa que sume y no cuente, y valida el total con una fórmula independiente.
:::
