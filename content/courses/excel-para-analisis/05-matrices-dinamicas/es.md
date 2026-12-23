---
title: Matrices dinámicas y LET
slug: matrices-dinamicas-y-let
objective: Construir informes que se actualizan solos con FILTRAR, UNICOS, ORDENAR y LET, y resolver errores de desbordamiento.
minutes: 50
---

## Situación real

Natalia, analista de marketing, mantiene un informe semanal con los diez productos más vendidos de cada región. Cada lunes copia los datos, aplica un filtro, ordena, copia el resultado a otra hoja y le da formato. Si alguien añade ventas tarde, tiene que repetir todo. La semana pasada copió el filtro de la región equivocada y el equipo de Sur trabajó tres días con la lista del Norte. Natalia quiere un informe en el que cambiar la región en una celda actualice todo al instante, sin copiar ni pegar.

## El concepto

En Microsoft 365 y Excel 2021 y posteriores, una fórmula puede devolver **varios valores** que se **desbordan** (*spill*) en las celdas vecinas. Son las **matrices dinámicas**:

| Español | Inglés | Qué hace |
|---|---|---|
| `FILTRAR` | `FILTER` | Devuelve las filas que cumplen una condición |
| `UNICOS` | `UNIQUE` | Devuelve los valores distintos de una lista |
| `ORDENAR` | `SORT` | Ordena un rango por una de sus columnas |
| `ORDENARPOR` | `SORTBY` | Ordena un rango según otro rango |
| `TOMAR` | `TAKE` | Se queda con las primeras o últimas filas |
| `SECUENCIA` | `SEQUENCE` | Genera una lista de números |

**Cómo se comportan:**

- Escribes la fórmula en **una celda** y el resultado ocupa las que necesite. Si cambian los datos, el tamaño del resultado cambia solo.
- Si alguna celda del área de desbordamiento no está vacía, aparece el error **`#¡DESBORDAMIENTO!`** (`#SPILL!`): hay que despejar el espacio.
- Para referirte al resultado completo se usa el **operador `#`**: si la lista empieza en `F2`, `F2#` es todo el rango desbordado, crezca o no.
- Las condiciones se combinan multiplicando (Y) o sumando (O): `(Ventas[Región]="Sur")*(Ventas[Canal]="Web")`.

**LET** da nombre a resultados intermedios dentro de una fórmula, para no repetir cálculos y hacerla legible:

```text
=LET(datos; FILTRAR(Ventas; Ventas[Región]=B1); ORDENAR(datos; 4; -1))
```

`AGRUPARPOR` y `PIVOTARPOR` (`GROUPBY` y `PIVOTBY`) llevan esta lógica a las agregaciones: resúmenes por grupo que se recalculan solos.

## Ejemplo trabajado

Natalia construye su informe en una hoja nueva. En `B1` pone una lista desplegable de regiones creada con validación de datos a partir de `=UNICOS(Ventas[Región])`.

En `A4` escribe una sola fórmula:

```text
=LET(
  region; B1;
  filas; Ventas[Región]=region;
  resumen; AGRUPARPOR(FILTRAR(Ventas[Producto]; filas); FILTRAR(Ventas[Importe]; filas); SUMA; 0; 0);
  TOMAR(ORDENAR(resumen; 2; -1); 10)
)
```

Paso a paso: `filas` marca las ventas de la región elegida; `resumen` suma el importe por producto solo con esas filas, sin encabezados ni totales; por último, la fórmula ordena por la segunda columna, el importe, de mayor a menor y se queda con las diez primeras. Cada nombre de LET se puede comprobar por separado escribiéndolo como resultado final.

Para el total del top 10 usa `=SUMA(INDICE(A4#;;2))`, que suma la segunda columna del rango desbordado. Al cambiar `B1` de Norte a Sur, todo se actualiza. Comprueba el resultado contra una tabla dinámica filtrada por Sur: coinciden.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Copiar y pegar resultados filtrados cada semana | Se desactualizan y se cometen errores manuales | Usar FILTRAR y ORDENAR sobre la Tabla de origen |
| Dejar datos debajo de una fórmula desbordada | Aparece `#¡DESBORDAMIENTO!` | Reservar espacio libre para el resultado |
| Referenciar el resultado con un rango fijo | Al crecer, las filas nuevas quedan fuera | Usar el operador `#` |
| Repetir el mismo cálculo varias veces en una fórmula | Es lenta y difícil de leer | Nombrar los pasos con LET |
| No contemplar el caso sin resultados | FILTRAR devuelve un error si no hay coincidencias | Usar su tercer argumento, como «Sin ventas» |
| Compartir el archivo con versiones antiguas de Excel | Las fórmulas no funcionan | Comprobar la versión de quien recibe el archivo |

## Criterio profesional

Una analista con criterio sustituye los procesos de copiar y pegar por fórmulas que se actualizan solas, porque cada paso manual es una oportunidad de error. Reserva espacio para los resultados desbordados, se refiere a ellos con `#` y usa LET para que cualquier persona pueda leer la fórmula paso a paso. Contempla el caso sin datos y valida el resultado contra una tabla dinámica o un total conocido. Antes de compartir, comprueba que quienes reciben el archivo usan una versión compatible. Y si un asistente de inteligencia artificial le propone una fórmula de matriz compleja, la descompone con LET hasta entender cada paso. Por último, coloca los datos de entrada, como la región elegida, en una celda bien señalada al principio de la hoja, para que quien use el informe sepa exactamente qué cambiar y qué se actualizará.

## Checklist

- [ ] Sustituí los filtros y copias manuales por FILTRAR, ORDENAR y TOMAR.
- [ ] Hay espacio libre para cada resultado desbordado.
- [ ] Me refiero a los resultados con el operador `#`.
- [ ] Las fórmulas largas usan LET con nombres claros.
- [ ] FILTRAR tiene un valor para el caso sin resultados.
- [ ] Validé el resultado contra una tabla dinámica o un total conocido.
- [ ] Comprobé que quienes reciben el archivo tienen una versión compatible.

:::callout[Idea clave]{type="key"}
Las matrices dinámicas convierten un proceso manual de filtrar, ordenar y copiar en una sola fórmula que se actualiza sola. Reserva espacio para el desbordamiento, usa `#` para referirte al resultado y LET para que la fórmula se pueda leer.
:::
