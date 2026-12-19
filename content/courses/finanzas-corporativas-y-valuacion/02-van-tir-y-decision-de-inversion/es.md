---
title: VAN, TIR y decisiones de inversión
slug: van-tir-y-decision-de-inversion
objective: Calcular el VAN y el payback de proyectos y decidir entre inversiones mutuamente excluyentes sin caer en las trampas de la TIR.
minutes: 50
---

## VAN: el criterio rector de creación de valor

El **Valor Actual Neto (VAN o NPV)** mide exactamente cuánta riqueza en dólares de hoy añade un proyecto por encima de su coste de oportunidad (`r`, normalmente el WACC ajustado al riesgo):

```text
VAN = −I0 + FC1 / (1 + r)^1 + FC2 / (1 + r)^2 + ... + FCn / (1 + r)^n
```

La regla de decisión es directa: **acepta todo proyecto independiente con `VAN > 0`** (crea valor por encima del rendimiento mínimo exigido), **rechaza si `VAN < 0`** (destruye valor) y resulta indiferente en `VAN = 0`. Solo entran **flujos incrementales después de impuestos**, incluyendo variación de capital de trabajo y cualquier canibalización sobre productos existentes; los costes hundidos ya pagados quedan siempre fuera.

## TIR, payback e índice de rentabilidad

Otros tres indicadores complementan el análisis, pero ninguno sustituye al VAN:

| Métrica | Qué mide | Regla en proyectos independientes | Limitación principal |
|---|---|---|---|
| **VAN (NPV)** | Riqueza neta creada en USD de hoy | Aceptar si `VAN > 0` | Requiere estimar la tasa de descuento `r` |
| **TIR (IRR)** | Tasa `r*` donde `VAN = 0` | Aceptar si `TIR > WACC` (flujos convencionales) | Falla en escala, reinversión y cambios de signo |
| **Payback simple** | Años para recuperar `I0` sin descontar | Menor al plazo máximo de liquidez | Ignora el valor del dinero y flujos posteriores |
| **Índice de rentabilidad (PI)** | `VP de flujos ÷ I0` | Aceptar si `PI > 1` | Útil bajo restricción dura de capital; ignora escala |

El **payback simple** (`I0 ÷ FC` si el flujo anual es constante) mide exposición de liquidez, pero descarta cualquier cobro posterior al punto de corte. El **payback descontado** corrige el valor temporal, aunque sigue ciego a los flujos posteriores.

## Por qué el VAN domina sobre la TIR en proyectos excluyentes

Cuando dos proyectos son **mutuamente excluyentes** (solo puedes ejecutar uno), la TIR induce errores sistemáticos por tres motivos:

1. **Efecto escala:** una inversión pequeña puede ofrecer una TIR espectacular con poca creación absoluta de riqueza.
2. **Supuesto de reinversión:** la TIR asume implícitamente que cada flujo intermedio se reinvierte a la propia TIR (a menudo irreal), mientras el VAN asume reinversión al coste de capital (`WACC`).
3. **Flujos no convencionales:** si el signo de los flujos cambia más de una vez (por ejemplo, costes fuertes de desmantelamiento al cierre), existen múltiples TIR o ninguna.

Observa este conflicto entre dos proyectos excluyentes con `WACC = 10 %`:

| Proyecto | Inversión (`I0`) | Flujo anual (3 años) | TIR | VAN al 10 % |
|---|---|---|---|---|
| **A (pequeño)** | 100 000 USD | 56 000 USD | **31,2 %** | 39 264 USD |
| **B (escala)** | 400 000 USD | 195 000 USD | 21,7 % | **84 936 USD** |

Elegir A por su TIR del 31,2 % sacrifica **45 672 USD** de valor real frente a B.

## Antipatrones en evaluación de proyectos

- **✗ Priorizar por TIR o payback más corto entre alternativas mutuamente excluyentes.**
- **✓ Ordenar alternativas excluyentes por VAN absoluto**; recurrir al Índice de Rentabilidad (`PI`) únicamente cuando exista un tope estricto de presupuesto de capital para combinar varios proyectos independientes.
- **✗ Cargar en el modelo estudios de mercado ya pagados (costes hundidos).**
- **✓ Evaluar exclusivamente los flujos futuros diferenciales** que cambian al aprobar o rechazar el proyecto.

:::callout[La trampa clásica de VNA() / NPV() en Excel]{type="warning"}
En Excel, `=VNA(tasa; rango)` o `=NPV(rate, range)` descuenta el primer valor del rango como si ocurriera al final del año 1. Nunca incluyas la inversión inicial `I0` dentro del paréntesis: súmala negativa por fuera (`=NPV(B1, C2:C5) + C1`). Si los cobros ocurren en fechas irregulares, utiliza `XNPV` (`VNA.NO.PER`).
:::
