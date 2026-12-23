---
title: Limpieza de datos y Power Query
slug: limpieza-de-datos-y-power-query
objective: Detectar y corregir datos sucios en Excel con funciones de texto, validación y Power Query, dejando pasos repetibles y documentados.
minutes: 50
---

## Situación real

Cada lunes, Héctor, coordinador de compras, recibe tres archivos: las compras de la sede central exportadas del ERP, las de dos almacenes enviadas por correo y una lista de proveedores que mantiene otra área. Dedica toda la mañana a limpiarlos a mano: quita filas de subtotales, separa la columna «Proveedor - Ciudad», convierte fechas que Excel trata como texto y borra duplicados. El lunes pasado se le olvidó un paso y el informe de compras duplicó un pedido de 48 000 USD. Héctor no necesita trabajar más rápido; necesita un proceso que haga lo mismo cada semana sin depender de su memoria.

## El concepto

Los análisis fallan más por **datos sucios** que por fórmulas mal escritas. Antes de analizar, los datos deben estar **ordenados** (*tidy*):

- **Una fila por observación** (una venta, un pedido) y **una columna por variable**.
- **Sin celdas combinadas, subtotales ni filas en blanco** dentro de los datos.
- **Un tipo por columna:** fechas como fechas y números como números, no como texto.
- **Valores consistentes:** «Norte» siempre igual, sin espacios ni variantes.

**Problemas típicos y cómo se detectan:**

| Problema | Señal | Corrección en Excel |
|---|---|---|
| Espacios sobrantes | Búsquedas que fallan con datos que «se ven igual» | `ESPACIOS` (`TRIM`) |
| Caracteres invisibles | Texto copiado de la web o de un PDF | `LIMPIAR` (`CLEAN`) |
| Números como texto | Alineados a la izquierda, `SUMA` da 0 | `VALOR` o multiplicar por 1 |
| Fechas como texto | No se pueden agrupar por mes | Texto en columnas o `FECHANUMERO` |
| Varias variables en una columna | «Proveedor - Ciudad» | Texto en columnas o `DIVIDIRTEXTO` |
| Duplicados | Totales inflados | Contar con `CONTAR.SI` antes de quitar |

**Power Query** (Datos → Obtener datos) es la herramienta de Excel para **limpiar y combinar datos de forma repetible**. Cada transformación (quitar filas, dividir columnas, cambiar tipos, combinar archivos de una carpeta, cruzar tablas) queda guardada como un **paso aplicado**. La semana siguiente, con los archivos nuevos en la misma carpeta, basta con pulsar *Actualizar todo*. Los pasos quedan documentados y cualquier persona puede revisarlos.

**Validación de datos** (Datos → Validación de datos) evita que el problema vuelva a entrar: listas desplegables para la región, fechas dentro de un rango, números positivos.

## Ejemplo trabajado

Héctor monta su proceso en Power Query una sola vez:

1. **Origen:** una carpeta donde guarda cada semana los archivos de los almacenes. Power Query los combina en una sola tabla.
2. **Quitar filas** de subtotales filtrando las que contienen «Total» en la columna Pedido.
3. **Dividir columna** «Proveedor - Ciudad» por el delimitador « - ».
4. **Recortar y limpiar** los textos de proveedor; poner la región en mayúscula inicial.
5. **Cambiar tipo:** Fecha como fecha (con configuración regional de origen), Importe como número decimal.
6. **Anexar** las compras de la sede central y **combinar** con la lista de proveedores por código.
7. **Comprobar duplicados** por número de pedido: encuentra 4 y descubre que un almacén reenvía pedidos ya enviados. Decide quitar duplicados por número de pedido y avisar al almacén.
8. **Cargar** el resultado en una Tabla que alimenta su tabla dinámica.

El lunes siguiente, Héctor copia los archivos en la carpeta y pulsa *Actualizar todo*: el informe está listo en dos minutos. Para comprobar, el total de pedidos coincide con la suma de los tres archivos de origen menos los duplicados detectados.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Limpiar a mano cada semana | Los pasos se olvidan y los errores varían | Automatizar con Power Query |
| Quitar duplicados sin mirarlos | Se borran filas legítimas, como dos compras iguales el mismo día | Contar e inspeccionar antes de quitar |
| Celdas combinadas en los datos | Rompen filtros, ordenaciones y tablas dinámicas | Repetir el valor en cada fila |
| Subtotales dentro de los datos | Se suman dos veces | Calcular totales fuera de los datos |
| Corregir el dato limpio y no el origen | El error vuelve la semana siguiente | Avisar al área de origen y añadir validación |
| Cambiar tipos sin revisar la región | Las fechas 03/04 se leen como 4 de marzo o 3 de abril | Indicar la configuración regional del origen |

## Criterio profesional

Un analista con criterio dedica tiempo a la limpieza porque sabe que decide la calidad del resultado. Si una limpieza se repite, la automatiza con Power Query para que sea idéntica cada vez y quede documentada. Nunca borra datos sin entender por qué están ahí: cuenta, inspecciona y decide. Corrige en el origen siempre que puede, con validación de datos o avisando a quien genera el archivo. Y deja un control de totales al final del proceso para detectar si algo se perdió o se duplicó por el camino.

## Checklist

- [ ] Mis datos tienen una fila por observación y una columna por variable.
- [ ] No hay celdas combinadas, subtotales ni filas en blanco dentro de los datos.
- [ ] Cada columna tiene un único tipo de dato correcto.
- [ ] Limpié espacios, caracteres invisibles y variantes de texto.
- [ ] Revisé los duplicados antes de quitarlos.
- [ ] Las limpiezas repetitivas están automatizadas en Power Query.
- [ ] Tengo un control de totales entre el origen y el resultado.

:::callout[Idea clave]{type="key"}
Los análisis fallan más por datos sucios que por fórmulas. Ordena los datos (una fila por observación, una columna por variable, un tipo por columna), revisa antes de borrar y automatiza con Power Query cualquier limpieza que se repita.
:::
