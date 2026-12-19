---
title: Valor del dinero en el tiempo y WACC
slug: valor-del-dinero-y-wacc
objective: Calcular valor presente, valor futuro, coste de deuda después de impuestos y WACC para descontar flujos futuros con criterio de riesgo.
minutes: 50
---

## Por qué un dólar hoy vale más que mañana

Un dólar recibido hoy siempre vale más que uno prometido dentro de tres años por tres razones acumulativas: **coste de oportunidad** (puedes invertirlo hoy y generar rendimiento), **inflación** (pérdida de poder adquisitivo) y **riesgo** (incertidumbre de cobro). Comparar flujos en fechas distintas sin ajustarlos por el tiempo equivale a sumar monedas diferentes.

Dos operaciones inversas permiten mover dinero sobre la línea temporal a una tasa efectiva periódica `r`:

```text
Valor Futuro (capitalización):  VF = VP · (1 + r)^n
Valor Presente (descuento):     VP = VF / (1 + r)^n
Tasa implícita anual:           r  = (VF / VP)^(1 / n) − 1
```

Con `r = 10 %` anual, invertir `10 000 USD` hoy produce `13 310 USD` en 3 años (`10 000 × 1,10^3`). A la inversa, prometer `13 310 USD` dentro de 3 años al 10 % vale exactamente `10 000 USD` hoy. Cuanto mayor es la tasa de descuento o más lejano el cobro, más se comprime el valor presente:

| Flujo futuro | Plazo | VP al 6 % | VP al 10 % | VP al 15 % |
|---|---|---|---|---|
| 100 000 USD | 3 años | 83 962 USD | 75 131 USD | 65 752 USD |
| 100 000 USD | 7 años | 66 506 USD | 51 316 USD | 37 594 USD |

## Coste de capital y WACC

Para valorar una empresa o un proyecto con riesgo operativo similar al negocio principal, la tasa de descuento relevante es el **WACC** (*Weighted Average Cost of Capital*): el rendimiento mínimo ponderado que exigen conjuntamente acreedores y accionistas.

```text
WACC = (E / V) · Ke + (D / V) · Kd · (1 − t)     donde V = E + D
```

Cada componente tiene una regla precisa:

- **Pesos (`E / V` y `D / V`):** se calculan siempre con **valores de mercado** de patrimonio (`E`) y deuda financiera (`D`), nunca con valores contables en libros.
- **Coste del patrimonio (`Ke`):** suele estimarse con **CAPM**: `Ke = Rf + β · ERP`, combinando la tasa libre de riesgo soberana (`Rf`), la sensibilidad al mercado (`β`) y la prima de riesgo accionaria (`ERP`).
- **Coste de deuda después de impuestos (`Kd · (1 − t)`):** porque los intereses suelen ser fiscalmente deducibles (hasta los límites legales sobre EBITDA vigentes en cada jurisdicción), el fisco absorbe parte del coste financiero mediante el **escudo fiscal**.

Supón una empresa financiada a valor de mercado con **60 % patrimonio** (`Ke = 14 %`) y **40 % deuda** (`Kd = 8 %`) bajo una tasa corporativa `t = 25 %`. Su coste de deuda neto es `8 % × (1 − 0,25) = 6 %`, y su WACC es `0,60 × 14 % + 0,40 × 6 % = 10,8 %`.

## Antipatrones al fijar la tasa de descuento

- **✗ Usar el patrimonio contable del balance para ponderar el WACC.** En empresas rentables, el valor en libros subestima `E`, infla artificialmente el peso de la deuda y produce un WACC demasiado bajo.
- **✓ Ponderar siempre por capitalización o valuación de mercado actual**, y revisar pesos si la operación cambia el apalancamiento.
- **✗ Descontar flujos nominales en moneda local con un WACC calculado en dólares o sin inflación.**
- **✓ Garantizar consistencia exacta de moneda e inflación** entre los flujos proyectados y la tasa de descuento.

:::callout[El riesgo del proyecto manda sobre la fuente de fondos]{type="warning"}
Financiar un proyecto arriesgado con deuda barata no reduce su riesgo económico. La tasa de descuento refleja el riesgo de los flujos donde se invierte el capital, no el coste puntual del préstamo usado para pagarlo.
:::
