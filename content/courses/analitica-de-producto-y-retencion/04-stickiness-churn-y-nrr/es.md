---
title: Stickiness (DAU/MAU), churn, GRR y NRR en SaaS
slug: stickiness-churn-y-nrr
objective: Calcular e interpretar stickiness (DAU/MAU), churn de logos frente a ingresos, GRR y NRR para evaluar la salud de un producto SaaS.
minutes: 50
---

## Situación real

Rubén es responsable de analítica en Atenda, un SaaS de atención al cliente con 1 200 cuentas. Prepara la reunión con inversores y tiene tres cifras que parecen contradecirse: el churn de clientes es solo del 1,2 % mensual, el NRR es del 112 % y, sin embargo, el MRR de la base instalada ha bajado en el trimestre. Además, el consejo compara el DAU/MAU de Atenda (24 %) con el de una app de mensajería (60 %) y concluye que «a nadie le engancha el producto». Rubén necesita explicar qué mide cada métrica antes de que alguien tome una decisión con la cifra equivocada.

## El concepto

**Stickiness (DAU/MAU).** Mide con qué intensidad vuelven los usuarios mensuales: `DAU / MAU × 100`, donde DAU es la media de usuarios activos diarios del mes y MAU los usuarios activos únicos de ese mes. Un 20 % equivale a unos 6 días de uso al mes; un 50 %, a unos 15. Dos condiciones para que sirva: «activo» debe definirse con una acción de valor (responder un ticket, editar un documento), nunca con aperturas automáticas; y la cifra se compara con la **frecuencia natural** del producto. En mensajería es habitual un 50 % o más; en SaaS B2B de uso frecuente, un 20–30 % es sólido; en una herramienta de impuestos anual, un 4 % es normal y conviene usar WAU/MAU o la renovación anual.

**Churn de logos frente a churn de ingresos.**

- **Churn de logos** = clientes que cancelan ÷ clientes al inicio del periodo × 100. Los clientes nuevos del periodo no cuentan.
- **Churn bruto de ingresos** = (MRR perdido por cancelaciones + MRR perdido por contracciones) ÷ MRR inicial × 100.

Compararlos revela asimetrías: mucho churn de logos con poco churn de ingresos indica fuga de cuentas pequeñas; poco churn de logos con mucho churn de ingresos indica que se van o reducen cuentas grandes. El churn se compone: un 5 % mensual elimina casi el 46 % de la base en un año, porque `1 − (1 − 0,05)^12 ≈ 0,46`.

**GRR y NRR.** Ambas siguen solo a la **cohorte que ya pagaba al inicio** del periodo; el MRR de clientes nuevos nunca entra.

| Métrica | Fórmula | Techo | Qué diagnostica | Referencia SaaS B2B |
|---|---|---|---|---|
| GRR | (MRR inicial − contracción − cancelación) ÷ MRR inicial × 100 | 100 % | Durabilidad del ingreso sin ventas adicionales | 85–95 % o más |
| NRR | (MRR inicial + expansión − contracción − cancelación) ÷ MRR inicial × 100 | Sin techo | Crecimiento neto de la base instalada | 100–120 % o más |

Un NRR superior al 100 % significa que la expansión compensa con creces bajas y reducciones: el negocio crece aunque no venda a nadie nuevo. Pero un NRR alto nunca justifica ignorar un GRR en caída: unas pocas cuentas grandes que crecen pueden ocultar la fuga del resto.

## Ejemplo trabajado

Rubén revisa el trimestre con la base inicial de 1 200 cuentas y 600 000 € de MRR:

1. **Churn de logos.** Cancelaron 43 cuentas en tres meses: un 3,6 % trimestral, unos 1,2 puntos al mes. Parece sano.
2. **Churn de ingresos.** Pero esas 43 cuentas sumaban 54 000 € de MRR, y otras 60 cuentas redujeron licencias por 30 000 €. Churn bruto de ingresos: (54 000 + 30 000) ÷ 600 000 = **14 % trimestral**. Se van pocas cuentas, pero grandes.
3. **GRR** = (600 000 − 30 000 − 54 000) ÷ 600 000 = **86 %**.
4. **NRR.** La expansión fue de 156 000 €, casi toda de tres clientes enterprise que duplicaron agentes. NRR = (600 000 + 156 000 − 84 000) ÷ 600 000 = **112 %**.
5. **Contradicción resuelta.** El «MRR de la base instalada» que bajaba en el informe de finanzas excluía a esas tres cuentas porque habían renegociado contrato. Empezaron con 60 000 € y aportaron 150 000 € de expansión. Sin ellas, el NRR del resto es (540 000 + 6 000 − 84 000) ÷ 540 000 ≈ **86 %**: la base media se está vaciando.
6. **Stickiness.** El 24 % de Atenda equivale a unos 7 días al mes por agente. Rubén lo compara con productos de soporte, no con mensajería: los agentes a tiempo parcial trabajan dos o tres días por semana. Propone seguir también el porcentaje de agentes activos al menos 3 días por semana.

En la reunión, Rubén presenta el NRR junto al GRR y a la concentración de la expansión, y recomienda un plan de retención para cuentas medianas.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Incluir clientes nuevos en GRR o NRR | Convierte la retención en crecimiento total | Usar solo la cohorte inicial |
| Mirar solo el churn de logos | Oculta la pérdida de cuentas grandes | Medir también el churn de ingresos |
| Celebrar un NRR alto con GRR en caída | La expansión de pocos tapa la fuga de muchos | Presentar NRR y GRR juntos y la concentración |
| Comparar DAU/MAU entre categorías | La frecuencia natural es distinta | Compararlo con productos de uso similar |
| Inflar el DAU con eventos pasivos | Destruye la señal de hábito | Definir «activo» con la acción de valor |
| Multiplicar el churn mensual por 12 | Ignora el efecto compuesto | Usar `1 − (1 − churn)^12` |

## Criterio profesional

Un buen analista nunca presenta una métrica de retención sola. Muestra el churn de logos junto al de ingresos, el NRR junto al GRR y la concentración de la expansión, porque cada cifra responde a una pregunta distinta. Comprueba siempre que la cohorte excluye a los clientes nuevos y que la definición de usuario activo refleja valor real. Interpreta el DAU/MAU según la frecuencia natural del producto y, si no encaja, elige otra métrica de hábito. Y cuando las cifras parecen contradecirse, busca el problema de definición antes de buscar culpables: casi siempre hay un denominador distinto o un grupo de clientes excluido.

## Checklist

- [ ] «Usuario activo» se define con una acción de valor.
- [ ] El DAU/MAU se compara con productos de frecuencia similar.
- [ ] El churn de logos excluye a los clientes nuevos del periodo.
- [ ] Se mide el churn de ingresos además del de logos.
- [ ] GRR y NRR usan solo la cohorte que pagaba al inicio.
- [ ] El NRR se presenta junto al GRR y la concentración de la expansión.
- [ ] El churn anual se calcula con interés compuesto.

:::callout[Idea clave]{type="key"}
Cada métrica de retención responde a una pregunta distinta. Presenta siempre el churn de logos con el de ingresos y el NRR con el GRR, calculados solo sobre la cohorte inicial, para que ninguna cifra oculte a las demás.
:::
