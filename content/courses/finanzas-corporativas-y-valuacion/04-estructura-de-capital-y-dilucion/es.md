---
title: Estructura de capital, dilución y rondas de inversión
slug: estructura-de-capital-y-dilucion
objective: Evaluar deuda frente a equity y negociar valoración pre-money, dilución y preferencias de liquidación en una ronda.
minutes: 45
---

## Deuda frente a patrimonio: el equilibrio real

Cada dólar que entra a una compañía exige elegir entre **deuda** y **patrimonio (*equity*)**. La deuda resulta más barata —el acreedor asume menos riesgo y los intereses generan escudo fiscal— y **no diluye** tu porcentaje de propiedad. Sin embargo, impone cuotas fijas de capital e intereses más cláusulas financieras (*covenants*) de caja mínima o apalancamiento: si un trimestre se frena, la deuda puede quebrar una empresa viable.

El *equity* absorbe volatilidad sin pagos obligatorios, pero es la fuente más costosa a largo plazo porque cede permanentemente una fracción del valor futuro. Regla de decisión: financia con deuda moderada (o *venture debt* acotado) activos predecibles y flujos recurrentes estables; financia con *equity* riesgo de producto, expansión comercial o I+D sin colateral.

## Pre-money, post-money y la trampa del *option pool*

En una ronda de capital, tres ecuaciones definen la tabla de capitalización (*cap table*):

```text
Post-money = Pre-money + Capital invertido
% Inversor = Capital invertido / Post-money
% Fundador tras ronda = % previo · (1 − % Inversor)
```

Si levantas `3 M USD` a `12 M USD` pre-money, el post-money es `15 M USD` y el inversor recibe `3 / 15 = 20 %`. Pero cuidado con el ***option pool shuffle***: cuando el *term sheet* exige crear o ampliar una bolsa de opciones del `10 %` **en el pre-money**, esa dilución recae íntegra sobre los fundadores existentes. Sobre `15 M` post-money, un pool del `10 %` vale `1,5 M`: tu valoración económica efectiva baja de `12 M` a `10,5 M` y tu participación cae al `70 %` en vez del `80 %`. Algo parecido ocurre con los **SAFE post-money** (estándar YC): fijan el porcentaje del inversor al convertir, acumulando su dilución solo sobre los fundadores antes de la Serie A.

## Preferencias de liquidación y distribución (*waterfall*)

Las preferencias de liquidación determinan quién cobra primero en una venta. Supón una ronda de `3 M USD` por el `20 %` y una venta posterior por `10 M USD`:

| Cláusula de liquidación | Cómo cobra el inversor | Cobro inversor | Cobro fundadores |
|---|---|---|---|
| **1x no participativa** (estándar limpio) | Elige lo mayor: `1×` invertido (`3 M`) o convertir a `20 %` (`2 M`) | 3,0 M USD | **7,0 M USD** |
| **1x participativa** (*double dipping*) | Cobra `3 M` primero **y además** `20 %` de los `7 M` restantes | 4,4 M USD | 5,6 M USD |
| **2x no participativa** | Elige lo mayor: `2×` invertido (`6 M`) o convertir a `20 %` (`2 M`) | 6,0 M USD | 4,0 M USD |

En una salida grande de `30 M USD`, la cláusula `1x no participativa` convierte al `20 %` (`6 M`) y alinea incentivos; la `1x participativa` sigue extrayendo `3 M + 20 % × 27 M = 8,4 M`.

## Antipatrones al negociar una ronda

- **✗ Optimizar solo la valoración titular aceptando preferencia 2× o participativa.**
- **✓ Modelar el *waterfall* de salida en tres escenarios (1×, 3× y 10× post-money)** antes de firmar el *term sheet*.
- **✗ Aceptar un *option pool* inflado del 18 %–20 % en pre-money sin justificación.**
- **✓ Dimensionar el *option pool* con un plan real de contrataciones de 12–18 meses.**

:::callout[Una valoración más alta puede dejarte menos dinero]{type="warning"}
Una oferta de `16 M` pre-money con preferencia `1x participativa` y *option pool* del `18 %` pre-money suele rendir **menos efectivo a los fundadores** en salidas intermedias que una oferta limpia de `12,5 M` pre-money con preferencia `1x no participativa` y pool ajustado al plan de contratación.
:::
