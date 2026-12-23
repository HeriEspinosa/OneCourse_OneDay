---
title: Construir un modelo DCF fiable, sensibilidad y escenarios
slug: modelo-dcf-y-sensibilidad
objective: Construir un modelo DCF coherente, calcular su sensibilidad y escenarios, y detectar valoraciones que dependen demasiado del valor terminal.
minutes: 50
---

## Situación real

Marcos es analista en un *family office* que estudia comprar Distribuciones Norte, una empresa de logística con 10 millones de acciones. El vendedor ha enviado un DCF que da 5,74 € por acción. Marcos lo revisa y encuentra una hoja de cálculo con cientos de fórmulas enlazadas, supuestos escritos a mano dentro de las celdas y un único resultado. No hay forma de saber cuánto cambiaría el valor si el WACC fuera un punto más alto o si el crecimiento se frenara. El comité quiere saber no solo cuánto vale la empresa, sino cuánto podría equivocarse esa cifra.

## El concepto

**Un modelo ordenado.** Un DCF fiable separa tres bloques:

1. **Supuestos**, en un único lugar y con su fuente: crecimiento de ventas, margen operativo, inversión, capital circulante, tipo impositivo, WACC y crecimiento perpetuo.
2. **Cálculos**, sin números escritos a mano: del EBIT al flujo de caja libre (FCFF) de cada año.
3. **Resultados**: valor presente de los flujos, valor terminal, valor empresa, valor del patrimonio y valor por acción.

**Coherencia de los supuestos.** El crecimiento necesita inversión. Una forma de comprobarlo es la relación entre crecimiento, rentabilidad y reinversión: **g ≈ tasa de reinversión × rentabilidad sobre el capital invertido (ROIC)**. Si un modelo crece un 5 % para siempre sin reinvertir, algo falla.

**Peso del valor terminal.** Si el valor presente del valor terminal supera el 75–80 % del valor empresa, la valoración depende casi por completo de lo que ocurra después del horizonte explícito. Conviene alargar el horizonte o revisar sus supuestos.

**Múltiplo implícito.** Se divide el valor terminal entre el EBITDA del último año. Si el múltiplo resultante es muy distinto del de empresas comparables, el crecimiento perpetuo o el WACC no son coherentes con el mercado.

**Tabla de sensibilidad.** Muestra el valor por acción con distintas combinaciones de WACC y crecimiento perpetuo. Si g es igual o mayor que el WACC, la fórmula de Gordon no tiene sentido: esas celdas se dejan vacías.

**Escenarios.** A diferencia de la sensibilidad, que mueve una o dos variables, un escenario cambia varios supuestos a la vez de forma coherente (por ejemplo, una recesión baja las ventas y los márgenes). Se suelen preparar un escenario pesimista, uno base y uno optimista, con probabilidades explícitas.

**DCF inverso.** En lugar de calcular el valor, se parte del precio que se pide y se busca qué crecimiento o margen hace falta para justificarlo. Ayuda a ver si el precio es razonable.

**Convención de mitad de año.** Algunos modelos descuentan los flujos a mitad de cada año, porque el efectivo llega a lo largo del año y no el último día. Hay que saber qué convención usa cada modelo antes de compararlos.

## Ejemplo trabajado

Marcos reconstruye el modelo con FCFF de 4,0; 4,4; 4,8; 5,2 y 5,6 M€, un WACC del 10 %, un crecimiento perpetuo del 2,5 % y una deuda neta de 8 M€:

- Valor presente de los flujos: 17,91 M€. Valor terminal: 76,53 M€, que hoy valen 47,52 M€.
- Valor empresa: 65,43 M€. Patrimonio: 57,43 M€. **Valor por acción: 5,74 €**.
- El valor terminal pesa un **72,6 %**: alto, pero por debajo del umbral de alerta.
- Múltiplo implícito: con un EBITDA de 9 M€ en el año 5, 76,53 ÷ 9 ≈ 8,5 veces, algo por encima de las 7,5 veces de las transacciones comparables.

**Tabla de sensibilidad (€ por acción):**

| WACC \ g | 2,0 % | 2,5 % | 3,0 % |
|---|---|---|---|
| 9 % | 6,34 | 6,78 | 7,29 |
| 10 % | 5,42 | **5,74** | 6,11 |
| 11 % | 4,71 | 4,95 | 5,22 |

**Escenarios.** Pesimista (flujos más bajos): 4,44 €; base: 5,74 €; optimista: 7,05 €. Con probabilidades del 25 %, el 50 % y el 25 %, el valor esperado es de unos 5,74 €.

Marcos recomienda ofrecer como máximo 5,40 € por acción: en la parte baja de la tabla, porque el múltiplo implícito está por encima del mercado.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Supuestos escritos dentro de las fórmulas | Nadie puede revisarlos | Una hoja de supuestos con fuentes |
| Crecer sin reinvertir | Supuestos incoherentes | Comprobar g ≈ reinversión × ROIC |
| Dar un único valor | Oculta la incertidumbre | Tabla de sensibilidad y escenarios |
| Calcular con g ≥ WACC | La fórmula de Gordon no vale | Dejar esas combinaciones fuera |
| Ignorar el peso del valor terminal | La valoración depende de supuestos lejanos | Vigilar el porcentaje y alargar el horizonte |
| Comparar modelos con convenciones distintas | Diferencias que no son reales | Aclarar la convención de descuento |

## Criterio profesional

Quien construye un DCF con criterio separa supuestos, cálculos y resultados, y documenta de dónde sale cada supuesto. Comprueba que el crecimiento es coherente con la reinversión y la rentabilidad. Vigila el peso del valor terminal y contrasta el múltiplo implícito con el mercado. Presenta una tabla de sensibilidad y varios escenarios, y usa el DCF inverso para poner a prueba el precio. Y entiende que el valor de un modelo está en hacer explícitos los supuestos, no en la precisión de la cifra final.

## Checklist

- [ ] Los supuestos están en un único lugar y con fuente.
- [ ] Los cálculos no tienen números escritos a mano.
- [ ] El crecimiento es coherente con la reinversión.
- [ ] Se calculó el peso del valor terminal.
- [ ] Se comparó el múltiplo implícito con el mercado.
- [ ] Hay una tabla de sensibilidad de WACC y g.
- [ ] Hay escenarios con probabilidades explícitas.
- [ ] La convención de descuento está indicada.

:::callout[Idea clave]{type="key"}
Un DCF vale por sus supuestos explícitos: sepáralos de los cálculos, comprueba su coherencia y muestra cómo cambia el valor con la tabla de sensibilidad y los escenarios.
:::
