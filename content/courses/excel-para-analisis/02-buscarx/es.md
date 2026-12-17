---
title: Cruzar tablas con BUSCARX
slug: cruzar-tablas-con-buscarx
objective: Combinar datos de dos tablas con BUSCARX, controlar los valores no encontrados y elegir el tipo de coincidencia correcto.
minutes: 40
---

## El problema de cada día

Tienes los pedidos en una tabla (con el código de cliente) y los datos de los clientes en otra (código, nombre, segmento). Para analizar las ventas por segmento necesitas **traer** el segmento a cada pedido. Eso es una búsqueda.

## BUSCARX (XLOOKUP)

Disponible en Microsoft 365 y en Excel 2021 y posteriores, sustituye con ventaja a `BUSCARV`:

```text
=BUSCARX(valor_buscado; matriz_buscada; matriz_devuelta; [si_no_se_encuentra]; [modo_coincidencia]; [modo_búsqueda])
```

```text
=BUSCARX([@Cliente]; Clientes[Código]; Clientes[Segmento]; "Sin cliente")
```

| Argumento | Qué es |
|---|---|
| `valor_buscado` | Lo que buscas (el código del pedido) |
| `matriz_buscada` | Dónde lo buscas (columna de códigos de la tabla Clientes) |
| `matriz_devuelta` | Qué columna devuelves (Segmento) |
| `si_no_se_encuentra` | Texto o valor si no aparece, en lugar de `#N/D` |
| `modo_coincidencia` | `0` exacta (**por defecto**), `-1` exacta o la siguiente menor, `1` exacta o la siguiente mayor, `2` comodines |
| `modo_búsqueda` | `1` desde el primero (por defecto), `-1` desde el último |

## Por qué es mejor que BUSCARV

1. **Coincidencia exacta por defecto.** `BUSCARV` usa coincidencia **aproximada** si omites el cuarto argumento y puede devolver un dato equivocado sin avisar.
2. **Busca a la izquierda.** La columna devuelta puede estar antes que la buscada.
3. **No se rompe al insertar columnas**, porque no usa un número de columna fijo.
4. **Gestiona el «no encontrado»** sin envolver todo en `SI.ERROR`.

## Coincidencia aproximada: tramos

Para asignar una comisión según tramos de venta (0, 1 000, 5 000, 10 000…), se busca el **tramo inmediatamente inferior**:

```text
=BUSCARX(C2; Tramos[Desde]; Tramos[Comisión]; ; -1)
```

Con 7 200 de venta devuelve la comisión del tramo de 5 000.

:::callout[Los espacios invisibles rompen búsquedas]{type="warning"}
`"C-001"` y `"C-001 "` no son iguales. Si una búsqueda falla con datos que «se ven igual», limpia la columna con `ESPACIOS` (`TRIM`) y comprueba que los códigos numéricos no estén guardados como texto.
:::
