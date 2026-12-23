---
title: Cruzar tablas con BUSCARX
slug: cruzar-tablas-con-buscarx
objective: Combinar datos de dos tablas con BUSCARX, controlar los valores no encontrados y elegir el tipo de coincidencia correcto.
minutes: 50
---

## Situación real

Joaquín tiene los pedidos del trimestre en una tabla, con el código de cliente, y los datos de los clientes en otra: código, nombre y segmento. Su directora quiere las ventas por segmento. Joaquín usó `BUSCARV` sin el cuarto argumento y el informe mostró que el segmento «Pymes» había crecido un 40 %. Era falso: la búsqueda aproximada había asignado a muchos pedidos el segmento de otro cliente, sin avisar. Además, 120 pedidos devolvían `#N/D` porque algunos códigos tenían un espacio al final. Un cruce de tablas mal hecho produce números que parecen correctos y no lo son.

## El concepto

Traer un dato de otra tabla a partir de una clave común es una **búsqueda**. `BUSCARX` (`XLOOKUP` en inglés), disponible en Microsoft 365 y en Excel 2021 y posteriores, es la forma recomendada:

```text
=BUSCARX(valor_buscado; matriz_buscada; matriz_devuelta; [si_no_se_encuentra]; [modo_coincidencia]; [modo_búsqueda])
```

| Argumento | Qué es |
|---|---|
| `valor_buscado` | Lo que buscas (el código del pedido) |
| `matriz_buscada` | Dónde lo buscas (columna de códigos de Clientes) |
| `matriz_devuelta` | Qué columna devuelves (Segmento) |
| `si_no_se_encuentra` | Valor si no aparece, en lugar de `#N/D` |
| `modo_coincidencia` | `0` exacta (por defecto), `-1` exacta o siguiente menor, `1` exacta o siguiente mayor, `2` comodines |
| `modo_búsqueda` | `1` desde el primero (por defecto), `-1` desde el último |

**Por qué es mejor que `BUSCARV`:**

1. **Coincidencia exacta por defecto.** `BUSCARV` usa coincidencia aproximada si omites el cuarto argumento y puede devolver un dato equivocado sin avisar.
2. **Busca a la izquierda:** la columna devuelta puede estar antes que la buscada.
3. **No se rompe al insertar columnas**, porque no usa un número de columna fijo.
4. **Gestiona el «no encontrado»** sin envolver todo en `SI.ERROR`.

**Coincidencia aproximada para tramos.** Para asignar una comisión según tramos de venta (0, 1 000, 5 000, 10 000), se busca el tramo inmediatamente inferior con `modo_coincidencia` igual a `-1`.

**La clave debe ser única y limpia.** Si un código aparece dos veces en la tabla de clientes, `BUSCARX` devuelve el primero y oculta el duplicado. Y `"C-001"` no es igual que `"C-001 "` ni que el número `1001` guardado como texto.

## Ejemplo trabajado

Joaquín rehace el cruce paso a paso:

1. **Limpia las claves** en una columna auxiliar: `=ESPACIOS([@Cliente])`, y convierte en número los códigos guardados como texto.
2. **Comprueba duplicados** en Clientes: `=CONTAR.SI(Clientes[Código]; [@Código])` debe dar 1 en todas las filas. Encuentra dos clientes repetidos y avisa al equipo de datos maestros.
3. **Cruza** con coincidencia exacta y un valor explícito para los no encontrados:

```text
=BUSCARX([@ClienteLimpio]; Clientes[Código]; Clientes[Segmento]; "Sin cliente")
```

4. **Cuenta los no encontrados:** `=CONTAR.SI(Pedidos[Segmento]; "Sin cliente")` da 3. Los revisa uno a uno: son clientes nuevos que aún no están en la tabla maestra.
5. **Valida:** la suma de ventas por segmento coincide con el total de pedidos.

Para las comisiones por tramos usa `=BUSCARX([@Importe]; Tramos[Desde]; Tramos[Comisión]; ; -1)`: con una venta de 7 200 devuelve la comisión del tramo que empieza en 5 000. El crecimiento real de «Pymes» resulta ser del 6 %.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| `BUSCARV` sin el cuarto argumento | Usa coincidencia aproximada y devuelve datos equivocados | Usar `BUSCARX` o poner `FALSO` como cuarto argumento |
| Ocultar todos los errores con `SI.ERROR` | Se esconden claves mal escritas que deberían revisarse | Usar un texto explícito como «Sin cliente» y contarlos |
| Claves con espacios o números guardados como texto | La búsqueda no encuentra coincidencias que «se ven igual» | Limpiar con `ESPACIOS` y convertir tipos antes de cruzar |
| Claves duplicadas en la tabla de búsqueda | Se devuelve el primer valor sin avisar | Comprobar que cada clave aparece una sola vez |
| Buscar por nombre en lugar de por código | Los nombres cambian y se escriben de muchas formas | Usar identificadores únicos |
| No validar el resultado del cruce | Los errores pasan al informe | Comprobar que los totales cuadran antes y después |

## Criterio profesional

Un analista con criterio trata cada cruce de tablas como una operación de riesgo. Antes de buscar, comprueba que la clave es única y limpia; durante la búsqueda, usa coincidencia exacta y un valor visible para los no encontrados; después, cuenta los casos sin coincidencia y valida que los totales cuadran. No esconde los errores: los investiga, porque suelen revelar problemas en los datos maestros. Cuando los cruces se repiten cada semana con datos de varias fuentes, considera combinarlos con Power Query, que deja documentados los pasos y se actualiza con un clic.

## Checklist

- [ ] La clave de búsqueda es un código único, no un nombre.
- [ ] Limpié espacios y tipos de datos en ambas tablas.
- [ ] Comprobé que no hay claves duplicadas en la tabla de búsqueda.
- [ ] Uso coincidencia exacta salvo en búsquedas por tramos.
- [ ] Los no encontrados muestran un valor explícito y los he contado.
- [ ] Investigué cada caso sin coincidencia.
- [ ] Los totales cuadran antes y después del cruce.

:::callout[Idea clave]{type="key"}
Un cruce de tablas solo es fiable si la clave es única y limpia, la coincidencia es exacta y los no encontrados se cuentan e investigan. Usa BUSCARX y valida que los totales cuadran antes de presentar el resultado.
:::
