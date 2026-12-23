---
title: Referencias y funciones condicionales
slug: referencias-y-funciones-condicionales
objective: Escribir fórmulas con referencias relativas, absolutas y mixtas, y sumar o contar con varias condiciones.
minutes: 50
---

## Situación real

Carla, analista de ventas, preparó una hoja con el IVA de cada venta: escribió `=C2*F1` en la primera fila y la arrastró hasta la fila 3 000. Desde la segunda fila, todos los resultados salieron en cero, porque la fórmula buscaba la tasa en `F2`, `F3`, `F4`… celdas vacías. Para colmo, alguien había tecleado un número encima de una de las fórmulas y el total no cuadraba con el sistema contable. Su jefa le pide ahora las ventas de la región Norte desde el 1 de marzo para el comité de mañana. Carla necesita fórmulas que se puedan copiar sin romperse y que respondan preguntas con varias condiciones.

## El concepto

La potencia de Excel está en escribir **una** fórmula y copiarla a cientos de filas. Al copiarla, las referencias cambian según su tipo:

| Referencia | Al copiar hacia abajo | Al copiar a la derecha | Uso típico |
|---|---|---|---|
| `B2` relativa | `B3`, `B4`… | `C2`, `D2`… | El dato de cada fila |
| `$B$2` absoluta | No cambia | No cambia | Una tasa o un tipo de cambio fijo |
| `$B2` mixta | `$B3` | `$B2` | Columna fija, fila variable |
| `B$2` mixta | `B$2` | `C$2` | Fila fija, columna variable |

Pulsando **F4** sobre una referencia alternas entre los cuatro tipos. El IVA de cada venta es `=C2*$F$1`: al copiar, `C2` avanza y la tasa en `F1` se mantiene. Una alternativa más legible es dar un **nombre** a la celda (por ejemplo, `TasaIVA`) y escribir `=C2*TasaIVA`.

**Funciones condicionales.** Responden preguntas con varias condiciones sin filtrar a mano:

| Español | Inglés | Qué hace |
|---|---|---|
| `SUMAR.SI.CONJUNTO` | `SUMIFS` | Suma un rango si se cumplen **todas** las condiciones |
| `CONTAR.SI.CONJUNTO` | `COUNTIFS` | Cuenta las filas que cumplen todas las condiciones |
| `PROMEDIO.SI.CONJUNTO` | `AVERAGEIFS` | Promedio con condiciones |

El primer argumento de `SUMAR.SI.CONJUNTO` es el **rango a sumar**, seguido de pares *rango de criterio, criterio*. Los operadores van entre comillas y se unen con `&` cuando el valor está en una celda.

**Tablas de Excel.** Convierte los datos en **Tabla** (`Ctrl+T`): las fórmulas usan nombres legibles como `Ventas[Importe]` y el rango crece solo al añadir filas. El separador de argumentos depende de la configuración regional: con coma decimal (España y gran parte de Latinoamérica) se usa **punto y coma**; en inglés, coma.

## Ejemplo trabajado

Carla convierte los datos en una Tabla llamada `Ventas` y corrige el IVA con `=[@Importe]*TasaIVA`. Después responde a su jefa en una celda aparte, con la fecha de inicio en `H1`:

```text
=SUMAR.SI.CONJUNTO(Ventas[Importe]; Ventas[Región]; "Norte"; Ventas[Fecha]; ">="&H1)
```

Para saber cuántas ventas superan los 1 000 USD en esa región:

```text
=CONTAR.SI.CONJUNTO(Ventas[Región]; "Norte"; Ventas[Importe]; ">1000")
```

Por último, construye una tabla de comisiones con regiones en filas y meses en columnas usando referencias mixtas: `=SUMAR.SI.CONJUNTO(Ventas[Importe]; Ventas[Región]; $A2; Ventas[Mes]; B$1)`. Una sola fórmula, copiada en toda la cuadrícula, rellena las 48 celdas. Para comprobar, el total de la cuadrícula coincide con `=SUMA(Ventas[Importe])`.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Copiar una fórmula con la tasa sin fijar | La referencia se desplaza a celdas vacías | Usar `$F$1` o un nombre definido |
| Teclear un número encima de una fórmula | El error queda oculto y rompe los totales | Separar datos de cálculos y proteger las fórmulas |
| Escribir el criterio dentro de la fórmula | Hay que editar fórmulas para cambiar la pregunta | Poner los criterios en celdas y referenciarlos |
| Olvidar las comillas en `">=1000"` | Excel no reconoce el operador | Escribir el operador entre comillas y unirlo con `&` |
| Rangos de distinto tamaño en las condiciones | La función devuelve un error | Usar columnas de una Tabla, que siempre coinciden |
| Usar coma o punto y coma sin mirar la región | La fórmula no se acepta | Usar el separador de la configuración regional |

## Criterio profesional

Una analista con criterio diseña cada fórmula pensando en que se va a copiar y a reutilizar. Usa Tablas y nombres para que las fórmulas se lean como frases, pone los supuestos (tasas, fechas, umbrales) en celdas visibles y separadas, y nunca mezcla datos crudos con resultados. Antes de entregar, contrasta cada resultado con un total conocido. Y si usa un asistente de inteligencia artificial para escribir fórmulas, como Copilot en Excel, revisa la fórmula propuesta y la prueba con un caso que pueda calcular a mano: la responsabilidad del número sigue siendo suya. Por último, deja el libro listo para la siguiente persona: hojas con nombres claros, una nota breve que explica de dónde sale cada dato de entrada y fórmulas que cualquiera del equipo puede seguir sin preguntar.

## Checklist

- [ ] Mis datos están en una Tabla con nombre.
- [ ] Las tasas y supuestos están en celdas con nombre o con referencia absoluta.
- [ ] Probé que la fórmula funciona al copiarla hacia abajo y hacia la derecha.
- [ ] Los criterios de las funciones condicionales están en celdas, no escritos en la fórmula.
- [ ] Separé los datos crudos de los cálculos.
- [ ] Contrasté los totales con una suma conocida.
- [ ] Revisé cualquier fórmula sugerida por un asistente con un caso calculado a mano.

:::callout[Idea clave]{type="key"}
Una buena fórmula se escribe una vez y se copia sin romperse: fija con `$` lo que no debe moverse, usa Tablas y nombres, pon los criterios en celdas y contrasta siempre el resultado con un total conocido.
:::
