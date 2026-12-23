---
title: Valor del dinero en el tiempo y WACC
slug: valor-del-dinero-y-wacc
objective: Calcular valor presente, valor futuro, coste de deuda después de impuestos y WACC para descontar flujos futuros con criterio de riesgo.
minutes: 50
---

## Situación real

Ignacio es director financiero de Cerámicas Levante, un fabricante de baldosas con 300 empleados. El comité debe decidir si invierte en una nueva línea de hornos. El equipo técnico presentó un plan que suma los ahorros de los próximos diez años como si todos llegaran hoy, y lo comparó con el coste de la inversión. Para descontar, alguien usó el tipo de interés del préstamo que ofrece el banco, un 6 %, porque «es lo que nos cuesta el dinero». Con esos supuestos, cualquier proyecto parece rentable. Ignacio necesita una tasa de descuento que refleje el riesgo real.

## El concepto

**Por qué un euro hoy vale más que mañana.** Por tres razones que se suman: el **coste de oportunidad** (hoy se puede invertir), la **inflación** (pérdida de poder adquisitivo) y el **riesgo** (puede que no se cobre). Sumar flujos de fechas distintas sin ajustarlos es como sumar monedas diferentes.

Con una tasa periódica *r*:

```text
Valor futuro:    VF = VP × (1 + r)^n
Valor presente:  VP = VF ÷ (1 + r)^n
Tasa implícita:  r  = (VF ÷ VP)^(1/n) − 1
```

Al 10 % anual, 10 000 € hoy se convierten en 13 310 € en tres años (10 000 × 1,10³), y 13 310 € dentro de tres años valen 10 000 € hoy. Cuanto mayor es la tasa o más lejano el cobro, menor es el valor presente:

| Flujo futuro | Plazo | VP al 6 % | VP al 10 % | VP al 15 % |
|---|---|---|---|---|
| 100 000 € | 3 años | 83 962 € | 75 131 € | 65 752 € |
| 100 000 € | 7 años | 66 506 € | 51 316 € | 37 594 € |

**El coste de capital (WACC).** Para un proyecto con un riesgo parecido al del negocio, la tasa de descuento es el **WACC** (*Weighted Average Cost of Capital*): la rentabilidad mínima que exigen, en conjunto, acreedores y accionistas.

```text
WACC = (E ÷ V) × Ke + (D ÷ V) × Kd × (1 − t)      con V = E + D
```

- **Pesos.** Se calculan con **valores de mercado** del patrimonio (E) y de la deuda financiera (D), no con valores contables.
- **Coste del patrimonio (Ke).** Se estima a menudo con el **CAPM**: Ke = Rf + β × prima de riesgo del mercado. Rf es la rentabilidad de la deuda pública a largo plazo y β, la sensibilidad de la acción al mercado.
- **Coste de la deuda después de impuestos.** Como los intereses suelen ser deducibles (con los límites que fije cada país), el coste neto es Kd × (1 − t): el **escudo fiscal**.

**La tasa depende del riesgo del proyecto, no de cómo se financia.** Pagar un proyecto arriesgado con un préstamo barato no lo hace menos arriesgado. Un proyecto mucho más arriesgado que el negocio habitual necesita una tasa mayor que el WACC.

**Coherencia.** Flujos nominales con tasa nominal, flujos reales con tasa real, y la misma moneda en ambos.

## Ejemplo trabajado

Ignacio calcula el WACC de Cerámicas Levante:

1. **Coste del patrimonio.** Rf = 3,5 %, β = 1,2 y prima de mercado del 5,5 %: Ke = 3,5 % + 1,2 × 5,5 % = **10,1 %**.
2. **Coste de la deuda.** El banco cobra un 6 % y el tipo impositivo es del 25 %: 6 % × 0,75 = **4,5 %**.
3. **Pesos de mercado.** Patrimonio valorado en 180 M€ y deuda de 120 M€: V = 300 M€, 60 % patrimonio y 40 % deuda.
4. **WACC:** 0,60 × 10,1 % + 0,40 × 4,5 % = **7,86 %**.

Si hubiera usado el patrimonio contable, 60 M€, los pesos serían un 33 % y un 67 %, y el WACC bajaría al 6,4 %. Esa tasa demasiado baja haría parecer rentables proyectos que no lo son.

Con el 7,86 %, Ignacio vuelve a descontar los ahorros de los hornos año a año. El valor presente de los ahorros es casi un tercio menor que la suma simple que había presentado el equipo técnico, y el proyecto, aunque sigue creando valor, pasa a competir con otras alternativas en igualdad de condiciones.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Sumar flujos de años distintos sin descontar | Ignora el valor del dinero en el tiempo | Descontar cada flujo a hoy |
| Usar el tipo del préstamo como tasa de descuento | Ignora el coste del patrimonio y el riesgo | Usar el WACC ajustado al riesgo |
| Ponderar con valores contables | Suele bajar el WACC artificialmente | Pesos a valor de mercado |
| Olvidar el escudo fiscal | Sobreestima el coste de la deuda | Kd × (1 − t) |
| Mezclar monedas o inflación | Valor distorsionado | Coherencia entre flujos y tasa |
| Mismo WACC para todo proyecto | Proyectos arriesgados parecen mejores | Ajustar la tasa al riesgo del proyecto |

## Criterio profesional

Quien trabaja con criterio financiero nunca suma dinero de fechas distintas sin descontarlo. Calcula el WACC con valores de mercado, explica de dónde sale cada componente y comprueba que la moneda y la inflación de los flujos coinciden con las de la tasa. Distingue entre el riesgo del proyecto y la fuente de financiación. Y presenta la tasa con sus supuestos, porque pequeñas variaciones cambian mucho el valor de flujos lejanos.

## Checklist

- [ ] Todos los flujos se descuentan a la misma fecha.
- [ ] Ke está estimado con supuestos explícitos.
- [ ] El coste de la deuda es después de impuestos.
- [ ] Los pesos son a valor de mercado.
- [ ] La tasa refleja el riesgo del proyecto.
- [ ] La moneda y la inflación son coherentes.
- [ ] Los supuestos de la tasa están documentados.
- [ ] Se ha comprobado cuánto cambia el resultado con la tasa.

:::callout[Idea clave]{type="key"}
Un euro de mañana vale menos que uno de hoy. Para comparar, descuenta cada flujo con el WACC calculado a valores de mercado y ajustado al riesgo del proyecto, no con el tipo del préstamo.
:::
