---
title: Referencias y funciones condicionales
slug: referencias-y-funciones-condicionales
objective: Escribir fórmulas con referencias relativas, absolutas y mixtas, y sumar o contar con varias condiciones.
minutes: 40
---

## Una fórmula pensada para copiarse

La potencia de Excel está en escribir **una** fórmula y arrastrarla a cientos de filas. Al copiarla, las referencias cambian según su tipo:

| Referencia | Al copiar hacia abajo | Al copiar a la derecha | Uso típico |
|---|---|---|---|
| `B2` relativa | `B3`, `B4`… | `C2`, `D2`… | El dato de cada fila |
| `$B$2` absoluta | No cambia | No cambia | Una tasa o un tipo de cambio fijo |
| `$B2` mixta | `$B3` | `$B2` | Columna fija, fila variable |
| `B$2` mixta | `B$2` | `C$2` | Fila fija, columna variable |

Pulsando **F4** sobre una referencia alternas entre los cuatro tipos. Ejemplo: el IVA de cada venta es `=C2*$F$1`; al copiar, `C2` avanza y la tasa en `F1` se mantiene.

## Contar y sumar con condiciones

| Español | Inglés | Qué hace |
|---|---|---|
| `SUMAR.SI.CONJUNTO` | `SUMIFS` | Suma un rango si se cumplen **todas** las condiciones |
| `CONTAR.SI.CONJUNTO` | `COUNTIFS` | Cuenta filas que cumplen todas las condiciones |
| `PROMEDIO.SI.CONJUNTO` | `AVERAGEIFS` | Promedio con condiciones |

El primer argumento de `SUMAR.SI.CONJUNTO` es el **rango a sumar**, seguido de pares *rango de criterio, criterio*:

```text
=SUMAR.SI.CONJUNTO(Ventas[Importe]; Ventas[Región]; "Norte"; Ventas[Fecha]; ">="&H1)
```

Esta fórmula suma los importes de la región Norte desde la fecha que hay en `H1`. Los operadores van entre comillas y se concatenan con `&` cuando el valor está en una celda.

## Tablas de Excel y separadores

- Convierte tus datos en **Tabla** (`Ctrl+T`): las fórmulas usan nombres legibles (`Ventas[Importe]`) y el rango crece solo al añadir filas.
- El separador de argumentos depende de la configuración regional: con coma decimal (España, gran parte de Latinoamérica) se usa **punto y coma** `;`; en inglés, coma `,`.

:::callout[No mezcles datos y resultados]{type="tip"}
Deja los datos crudos en una hoja y los cálculos en otra. Un número tecleado encima de una fórmula es uno de los errores más caros y difíciles de encontrar en una hoja de cálculo.
:::
