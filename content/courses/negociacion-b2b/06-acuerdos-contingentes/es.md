---
title: Acuerdos contingentes y cláusulas sostenibles
slug: acuerdos-contingentes
objective: Estructurar acuerdos contingentes con disparadores verificables, bandas de volumen y cláusulas de ajuste para alinear expectativas.
minutes: 50
---

## Situación real

Diriges una agencia de comercio electrónico que negocia el rediseño de la tienda de un fabricante de equipamiento deportivo. Tú confías en que el nuevo checkout elevará las ventas digitales al menos un 25 % en seis meses y por eso cotizas 90 000 USD. El cliente, escéptico tras una mala experiencia con otra agencia, cree que el alza apenas llegará al 8 % y no quiere pagar más de 65 000 USD fijos. Ninguno puede demostrar hoy quién tiene razón sobre el futuro. Si siguen discutiendo sus pronósticos, la negociación muere por ZOPA negativa aparente. Un **acuerdo contingente** transforma esa discrepancia sobre el futuro en el motor mismo del cierre: «pagas 65 000 USD fijos y, si la conversión verificada en Google Analytics supera +20 % en seis meses, cobramos un bono de 35 000 USD».

## El concepto

Max Bazerman y James Gillespie (*Betting on the Future: The Virtues of Contingent Contracts*, Harvard Business Review, 1999) mostraron que, cuando dos partes sostienen **expectativas honestamente distintas sobre un evento futuro incierto** (demanda, rendimiento, costes de insumos, tiempos de entrega), discutir quién acierta bloquea el trato, pero **apostar de forma estructurada sobre el resultado real** abre una ZOPA donde antes no existía.

En B2B, los acuerdos contingentes y cláusulas sostenibles adoptan cuatro formatos habituales:

1. **Bonos o penalizaciones por desempeño (*bonus/malus* o *earn-out*):** una tarifa base moderada más pagos condicionados a un KPI verificable (tiempo de entrega, tasa de conversión, disponibilidad SLA).
2. **Bandas o tramos de volumen (*volume tiers*):** descuentos marginales que solo se activan cuando el cliente supera realmente un umbral comprado (en lugar de regalar hoy el descuento por un volumen prometido que quizá nunca llegue).
3. **Cláusulas de indexación con techo y suelo (*cap & floor*):** en contratos plurianuales, el precio se ajusta anualmente según un índice público (IPC, salario mínimo, índice de materia prima) acotado por un techo (por ejemplo, máximo 5 %) para proteger la previsibilidad del comprador y el margen del proveedor.
4. **Gobernanza de cambios (*change-order clause*):** define cómo se aprueban y cotizan desviaciones de alcance después de firmar, evitando que un buen acuerdo negociado se destruya durante la ejecución.

Para que una cláusula contingente funcione en la práctica —y no genere demandas seis meses después— debe superar **cuatro pruebas de diseño**: (1) **métrica objetiva y auditable**, (2) **ausencia de riesgo moral** (ninguna parte debe poder sabotear ni manipular la métrica para ganar), (3) **límites claros (techo y suelo)** y (4) **plazo y fuente de datos acordados por escrito** antes de pasar a redacción legal.

## Ejemplo trabajado

Comparemos la negociación de la agencia deportiva (tu estimación optimista: 80 % de probabilidad de superar +20 % de conversión; estimación escéptica del cliente: solo 25 % de probabilidad).

- **Propuesta de precio fijo:** tú pides 90 000 USD (reserva 80 000 USD); el cliente ofrece máximo 65 000 USD. No hay ZOPA (`65 000 < 80 000`).
- **Propuesta contingente:** tarifa base de **60 000 USD** + bono contingente de **40 000 USD** si la conversión neta verificada en pagos completados sube ≥ 20 % en 6 meses (con presupuesto publicitario mantenido en el rango histórico acordado).

Mira cómo evalúa **cada parte** el valor esperado del mismo contrato con sus propias creencias:

```text
Tu valor esperado (crees 80 % de éxito):
  60 000 + (0,80 × 40 000) = 60 000 + 32 000 = 92 000 USD  (supera tu reserva de 80 000 USD)

Coste esperado del cliente (cree 25 % de éxito):
  60 000 + (0,25 × 40 000) = 60 000 + 10 000 = 70 000 USD  (si el resultado ocurre, paga feliz con ingresos nuevos)
```

Ambos perciben una mejora enorme sin haber tenido que convencer al otro de cambiar de opinión. Además, si el cliente estuviera exagerando su escepticismo o si un proveedor estuviera exagerando sus promesas («entregamos en 30 días garantizado»), ofrecer un acuerdo contingente actúa como **detector de faroles**: quien confía de verdad en lo que afirma acepta respaldarlo con una cláusula objetiva; quien estaba exagerando retrocede de inmediato.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Usar disparadores subjetivos («si el cliente queda satisfecho») | Al llegar la fecha de pago surgen disputas porque «satisfecho» significa algo distinto para cada lado | Define una métrica cuantitativa auditable y su sistema fuente exacto (ERP, pasarela de pago, log SLA) |
| Diseñar incentivos con **riesgo moral** (*moral hazard*) | Una parte puede pausar campañas, retrasar aprobaciones o inflar devoluciones para no disparar el bono | Vincula el disparador a métricas limpias (ingresos netos tras devoluciones) e incluye obligaciones mutuas verificables |
| Prometer descuentos de volumen por adelantado sin cláusula de cumplimiento (*clawback* o tramo) | El cliente promete comprar 10 000 unidades, recibe el descuento desde la unidad 1 y solo compra 3 000 | Aplica descuentos marginales por banda alcanzada o reembolso retrospectivo (*rebate*) al superar el umbral real |
| Firmar cláusulas de indexación sin techo ni fuente oficial | Un repunte inesperado de inflación dispara una disputa contractual o un incumplimiento | Especifica el índice oficial exacto, la fecha de corte y un techo/suelo razonable (por ejemplo, 2 %–5 %) |
| Confiar en el apretón de manos verbal y saltar el *term sheet* escrito | El borrador de abogados llega semanas después con exclusiones cambiadas y reabre la negociación | Envía siempre un resumen escrito de 1 página con cláusulas, disparadores y exclusiones el mismo día del acuerdo |

## Criterio profesional

No todo desacuerdo merece una cláusula contingente. Úsalas cuando **ambas partes mantendrán una relación verificable** después de firmar y el resultado pueda medirse con bajo coste de auditoría. Evítalas cuando medir el indicador cuesta más que el dinero en juego, cuando una de las partes controla en secreto la contabilidad del indicador (riesgo moral alto) o cuando una empresa tiene aversión extrema al riesgo y necesita certeza presupuestaria total.

Fíjate también en la diferencia crucial entre un **descuento por tramo marginal** y un **descuento retroactivo al umbral** (*cliff rebate*): en el tramo marginal, el cliente paga 40 USD por las primeras 1 000 unidades y 34 USD solo por las unidades de la 1 001 en adelante, evitando incentivos perversos o saltos bruscos de factura al cruzar 1 000 unidades.

Por último, el mejor acuerdo en la mesa fracasa si no es **sostenible en la ejecución**: confirma antes de firmar quién mide el KPI, qué día del mes se revisa y cómo se tramitan los cambios de alcance (*change orders*) cuando cambie el negocio.

## Checklist

- [ ] Verifiqué si el bloqueo nace de expectativas distintas sobre un evento futuro medible (candidato ideal a cláusula contingente).
- [ ] Definí cada disparador con una métrica cuantitativa auditable, fecha de corte y fuente oficial de datos.
- [ ] Revisé la cláusula contra **riesgo moral** para asegurar que ninguna parte pueda manipular el resultado a su favor.
- [ ] Estructuré bandas de volumen marginales o cláusulas de indexación con techo (*cap*) y suelo (*floor*) claros.
- [ ] Documenté el acuerdo en un resumen escrito (*term sheet*) con proceso de *change orders* antes de pasarlo a redacción legal.

:::callout[Idea clave]{type="key"}
Cuando dos partes discrepan honestamente sobre el futuro, no discutas quién tiene razón: diseña una cláusula contingente objetiva, auditable y libre de riesgo moral que convierta la incertidumbre en acuerdo.
:::
