---
title: Múltiplos de mercado y flujo de caja descontado (DCF)
slug: multiplos-y-flujo-descontado
objective: Calcular el Valor Empresa mediante múltiplos EV/EBITDA y EV/ARR y estimar el valor intrínseco con DCF y valor terminal.
minutes: 50
---

## Situación real

Sara es analista en una boutique de fusiones y adquisiciones. Un cliente quiere vender Distribuciones Norte, una empresa de logística con 8 M€ de EBITDA, 12 M€ de deuda y 4 M€ de caja. El borrador de valoración que recibe tiene tres problemas: aplica un múltiplo de EV/EBITDA y presenta el resultado como el precio de las acciones, sin restar la deuda; el modelo DCF usa un crecimiento perpetuo del 6 %; y el valor terminal se suma sin descontarlo a hoy. El cliente está encantado con la cifra. Sara sabe que el comprador no lo estará.

## El concepto

**Valor empresa frente a valor del patrimonio.** El **valor empresa** (*Enterprise Value*, EV) es el valor del negocio operativo para todos los que lo financian, accionistas y acreedores. El **valor del patrimonio** (*Equity Value*) es lo que corresponde solo a los accionistas:

```text
EV = valor del patrimonio + deuda − caja
Valor del patrimonio = EV − deuda neta
```

Si hay acciones preferentes o socios minoritarios, también se suman al EV.

**Coherencia de los múltiplos.** El numerador y el denominador deben corresponder al mismo grupo de financiadores:

| Múltiplo | Numerador | Denominador | Uso |
|---|---|---|---|
| **EV/EBITDA** | Valor empresa | Resultado operativo antes de amortizaciones | Empresas maduras y rentables |
| **EV/ventas o EV/ARR** | Valor empresa | Ingresos o ingreso recurrente anual | SaaS en crecimiento con EBITDA aún bajo |
| **PER (P/E)** | Valor del patrimonio | Beneficio neto | Negocios estables con endeudamiento parecido |

En SaaS, el múltiplo de ingresos se valora junto a la **regla del 40**: crecimiento del ARR más margen de flujo de caja libre igual o superior al 40 %.

**Múltiplos comparables.** Se eligen empresas o transacciones parecidas en sector, tamaño, crecimiento y rentabilidad. Los múltiplos de transacciones suelen incluir una prima de control.

**Normalizar antes de aplicar un múltiplo.** El EBITDA suele incluir partidas puntuales: un litigio, una reestructuración, un contrato excepcional. Antes de multiplicar, se eliminan esas partidas y se usa una cifra recurrente. También se comprueba que la empresa y sus comparables contabilizan igual los arrendamientos y los costes capitalizados, porque las diferencias de criterio contable pueden mover el EBITDA varios puntos.

**El DCF.** La valoración intrínseca descuenta al WACC el **flujo de caja libre de la empresa** (FCFF), el efectivo que queda para accionistas y acreedores tras reinvertir:

```text
FCFF = EBIT × (1 − t) + amortizaciones − inversión (CapEx) − Δ capital circulante
Valor terminal (Gordon) = FCFF_N × (1 + g) ÷ (WACC − g)      con g < WACC
EV = Σ FCFF_t ÷ (1 + WACC)^t + valor terminal ÷ (1 + WACC)^N
```

- El horizonte explícito suele ser de 5 a 10 años.
- El **crecimiento perpetuo g** no puede superar a largo plazo el crecimiento nominal de la economía: lo habitual es entre el 2 % y el 3 %.
- El valor terminal está en euros del año N y **se descuenta a hoy**.
- También se puede estimar con un **múltiplo de salida** (EBITDA_N × múltiplo).

**Triangular.** Una valoración profesional compara el DCF con los múltiplos y presenta un rango, no una cifra.

## Ejemplo trabajado

**Por múltiplos.** Las transacciones comparables cotizan a 7,5 veces EBITDA. EV = 8 × 7,5 = **60 M€**. Con una deuda neta de 12 − 4 = 8 M€, el valor del patrimonio es **52 M€**, no 60.

**Por DCF.** Sara proyecta un FCFF de 4,0; 4,4; 4,8; 5,2 y 5,6 M€ en los cinco próximos años, con un WACC del 10 % y un crecimiento perpetuo del 2,5 % en lugar del 6 %:

1. Valor presente de los cinco flujos: **17,9 M€**.
2. Valor terminal en el año 5: 5,6 × 1,025 ÷ (0,10 − 0,025) = **76,5 M€**.
3. Descontado a hoy: 76,5 ÷ 1,10⁵ = **47,5 M€**.
4. EV = 17,9 + 47,5 = **65,4 M€**. Valor del patrimonio: 65,4 − 8 = **57,4 M€**.

El valor terminal representa el 73 % del EV, un nivel habitual pero que obliga a revisar bien g y el WACC. Con g del 6 %, el valor terminal se habría disparado a unos 148 M€ y la valoración no habría tenido sentido.

Sara presenta un rango de 52 a 57 M€ para el patrimonio, con una tabla de sensibilidad del DCF a WACC y g.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Presentar el EV como precio de las acciones | Ignora la deuda neta | Restar la deuda neta |
| Mezclar EV con beneficio neto | Numerador y denominador incoherentes | EV con métricas antes de deuda |
| Crecimiento perpetuo del 6 % | Supera a la economía para siempre | g entre el 2 % y el 3 % |
| No descontar el valor terminal | Lo sobrevalora mucho | Dividir por (1 + WACC)^N |
| Comparables poco parecidos | El múltiplo no es aplicable | Sector, tamaño, crecimiento y margen similares |
| Dar una sola cifra | Oculta la incertidumbre | Rango y tabla de sensibilidad |

## Criterio profesional

Quien valora empresas con criterio distingue siempre entre el valor empresa y el del patrimonio, y empareja cada múltiplo con la métrica correcta. Elige comparables de verdad parecidos y explica sus diferencias. En el DCF, ancla el crecimiento perpetuo a la economía, descuenta el valor terminal y vigila qué parte del valor depende de él. Triangula métodos y presenta un rango con sus supuestos, porque una valoración es un argumento razonado, no un número exacto.

## Checklist

- [ ] Se distingue entre valor empresa y valor del patrimonio.
- [ ] La deuda neta está calculada y restada.
- [ ] Cada múltiplo usa numerador y denominador coherentes.
- [ ] Los comparables son de verdad comparables.
- [ ] El FCFF incluye inversión y capital circulante.
- [ ] El crecimiento perpetuo está entre el 2 % y el 3 %.
- [ ] El valor terminal está descontado a hoy.
- [ ] Se presenta un rango con tabla de sensibilidad.

:::callout[Idea clave]{type="key"}
El valor empresa no es el precio de las acciones: resta la deuda neta. En un DCF, usa un crecimiento perpetuo prudente, descuenta el valor terminal y contrasta el resultado con múltiplos comparables.
:::
