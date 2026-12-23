---
title: Estructura de capital, dilución y rondas de inversión
slug: estructura-de-capital-y-dilucion
objective: Evaluar deuda frente a equity y negociar valoración pre-money, dilución y preferencias de liquidación en una ronda.
minutes: 50
---

## Situación real

Pablo es cofundador de Rutalab, un software de planificación de rutas con 2 M€ de ingresos recurrentes. Necesita 3 M€ para crecer y tiene dos ofertas. La primera valora la empresa en 16 M€ antes de la inversión, pero incluye una preferencia de liquidación participativa y obliga a crear una bolsa de opciones del 18 % antes de la ronda. La segunda la valora en 12,5 M€, con una preferencia estándar y una bolsa del 10 %. El equipo quiere la primera «porque vale más». Además, un banco ofrece 3 M€ de deuda sin dilución, con condiciones estrictas. Pablo necesita comparar lo que cada opción deja realmente a los fundadores.

## El concepto

**Deuda o capital.** La **deuda** es más barata: el acreedor asume menos riesgo, los intereses suelen ser deducibles y no diluye la propiedad. Pero exige pagos fijos y cláusulas (*covenants*) de caja mínima o endeudamiento máximo: si un trimestre va mal, la deuda puede hundir una empresa viable. El **capital** (*equity*) no exige pagos y absorbe la volatilidad, pero es la fuente más cara a largo plazo porque cede para siempre una parte del valor futuro.

Regla práctica: deuda moderada para activos y flujos predecibles; capital para el riesgo de producto, la expansión comercial o la I+D sin garantías.

**Pre-money, post-money y porcentaje.**

```text
Post-money = pre-money + inversión
% del inversor = inversión ÷ post-money
% de cada socio tras la ronda = % previo × (1 − % del inversor)
```

Con 3 M€ a 12 M€ pre-money, el post-money es 15 M€ y el inversor obtiene un 20 %.

**La trampa de la bolsa de opciones.** Si el contrato exige crear la bolsa de opciones para empleados **dentro del pre-money**, su dilución recae solo en los socios actuales. Con un post-money de 15 M€ y una bolsa del 10 % (1,5 M€), la valoración efectiva baja de 12 a 10,5 M€ y los fundadores pasan del 80 % al **70 %**. Algo parecido ocurre con los **SAFE post-money**: fijan el porcentaje del inversor al convertir, y la dilución recae en los fundadores.

**Preferencias de liquidación.** Deciden quién cobra primero en una venta. Con una inversión de 3 M€ por el 20 % y una venta por 10 M€:

| Cláusula | Cómo cobra el inversor | Inversor | Fundadores |
|---|---|---|---|
| **1x no participativa** (estándar) | Lo mayor entre recuperar 3 M€ o convertir al 20 % (2 M€) | 3,0 M€ | **7,0 M€** |
| **1x participativa** | Recupera 3 M€ **y además** el 20 % de los 7 M€ restantes | 4,4 M€ | 5,6 M€ |
| **2x no participativa** | Lo mayor entre 6 M€ o el 20 % (2 M€) | 6,0 M€ | 4,0 M€ |

En una venta de 30 M€, con la cláusula estándar el inversor convierte y cobra el 20 % (6 M€); con la participativa sigue cobrando 3 M€ + 20 % de 27 M€ = 8,4 M€.

**Modelar el reparto.** Antes de firmar se calcula el reparto (*waterfall*) en varios escenarios de venta: por ejemplo, 1, 3 y 10 veces el post-money.

## Ejemplo trabajado

Pablo modela las tres opciones con una venta de 30 M€ dentro de unos años:

1. **Oferta A (16 M€ pre-money, 1x participativa, bolsa del 18 % en el pre-money).** Post-money: 19 M€; inversor: 3 ÷ 19 = 15,8 %; bolsa: 18 %. Los fundadores se quedan con el 66,2 %. En la venta, el inversor cobra 3 M€ + 15,8 % de 27 M€ ≈ 7,3 M€. Los fundadores reciben el 66,2 % de esos 27 M€: unos **17,9 M€**.
2. **Oferta B (12,5 M€ pre-money, 1x no participativa, bolsa del 10 %).** Post-money: 15,5 M€; inversor: 19,4 %; bolsa: 10 %; fundadores: 70,6 %. El inversor convierte y cobra el 19,4 %. Los fundadores reciben el 70,6 % de 30 M€ ≈ **21,2 M€**.
3. **Deuda (3 M€ al 13 %).** Sin dilución, pero con cuotas de unos 100 000 € al mes y un compromiso de crecimiento del ARR que, si no se cumple, permite al banco exigir el pago.

La oferta B deja más dinero a los fundadores aunque su valoración sea menor. Pablo negocia con el fondo B ajustar la bolsa al plan real de contrataciones (8 %) y descarta la deuda, porque el riesgo de incumplir la cláusula de crecimiento es alto.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Elegir por la valoración más alta | Las cláusulas cambian el reparto | Modelar el *waterfall* en varios escenarios |
| Aceptar preferencias participativas o 2x | El inversor cobra dos veces | Negociar 1x no participativa |
| Bolsa de opciones inflada en el pre-money | Dilución oculta para los fundadores | Dimensionarla con el plan de contratación |
| Deuda para riesgo de producto | Los pagos fijos ahogan en un mal trimestre | Deuda solo con flujos predecibles |
| Ignorar las cláusulas de la deuda | Un incumplimiento permite exigir el pago | Leer y simular los *covenants* |
| No calcular el post-money | Se malinterpreta el porcentaje | Post = pre + inversión |

## Criterio profesional

Quien negocia una ronda con criterio no se queda en la valoración titular: calcula el post-money, la dilución real con la bolsa de opciones y el reparto en distintos escenarios de venta. Prefiere condiciones limpias a una cifra alta con cláusulas que le quitan valor. Usa la deuda cuando los flujos permiten pagarla con seguridad y lee sus cláusulas con la misma atención que el contrato de inversión. Y dimensiona la bolsa de opciones con un plan real, porque cada punto de más sale del bolsillo de los socios actuales.

## Checklist

- [ ] Se calculó el post-money y el porcentaje del inversor.
- [ ] La bolsa de opciones está dimensionada con el plan de contratación.
- [ ] Se sabe si la bolsa entra en el pre-money o en el post-money.
- [ ] Se modeló el reparto en al menos tres escenarios de venta.
- [ ] Se entiende el tipo de preferencia de liquidación.
- [ ] Se comparó la deuda con el capital según el riesgo.
- [ ] Las cláusulas de la deuda están simuladas.
- [ ] La decisión se basa en lo que reciben los socios, no en la cifra titular.

:::callout[Idea clave]{type="key"}
Una valoración más alta puede dejar menos dinero a los fundadores. Calcula el post-money, la dilución con la bolsa de opciones y el reparto en varios escenarios antes de firmar.
:::
