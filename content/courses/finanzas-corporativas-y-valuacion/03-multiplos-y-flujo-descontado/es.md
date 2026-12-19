---
title: Múltiplos de mercado y flujo de caja descontado (DCF)
slug: multiplos-y-flujo-descontado
objective: Calcular el Valor Empresa mediante múltiplos EV/EBITDA y EV/ARR y estimar el valor intrínseco con DCF y valor terminal.
minutes: 45
---

## Valor Empresa (EV) frente a Valor del Patrimonio (Equity Value)

Antes de valorar una compañía conviene separar dos cifras que a menudo se confunden. El **Equity Value** (capitalización) es lo que pertenece exclusivamente a los accionistas. El **Enterprise Value (EV)** es el valor operativo total del negocio para todos los proveedores de capital (acreedores y accionistas), neto de la caja disponible:

```text
EV = Equity Value + Deuda total − Caja y equivalentes
Equity Value = EV − Deuda total + Caja y equivalentes
```

La deuda neta (`Deuda − Caja`) actúa como puente. Si existen acciones preferentes o participaciones minoritarias, también se suman al EV. La regla inquebrantable de valuación es la **consistencia de tenedores**: numerador y denominador deben pertenecer al mismo grupo de aportantes de capital.

## Valuación relativa: EV/EBITDA y EV/ARR

Los múltiplos comparan la empresa con transacciones o compañías cotizadas comparables:

| Múltiplo | Numerador | Denominador | Uso habitual |
|---|---|---|---|
| **EV / EBITDA** | Valor operativo total | Flujo operativo antes de deuda e impuestos | Empresas maduras o rentables operativamente |
| **EV / ARR** | Valor operativo total | Ingreso anual recurrente | SaaS B2B en crecimiento (evaluado junto a la Regla del 40) |
| **P / E** | Equity Value | Utilidad neta (tras intereses e impuestos) | Negocios estables con apalancamiento comparable |

Ejemplo práctico: una compañía con `8 M USD` de EBITDA valorada a `7,5x EV/EBITDA` tiene un EV de `60 M USD`. Si arrastra `12 M USD` de deuda y `4 M USD` de caja (deuda neta de `8 M USD`), su **Equity Value** es `60 − 8 = 52 M USD`. En SaaS B2B, `EV / ARR` captura el crecimiento recurrente cuando el EBITDA aún está comprimido por adquisición comercial e I+D, ponderando eficiencia con la **Regla del 40** (`% crecimiento ARR + % margen FCF ≥ 40 %`).

## Flujo de caja libre descontado (DCF) y valor terminal

La valuación intrínseca descuenta al WACC el **Flujo de Caja Libre de la Firma (FCFF)** —el efectivo disponible para deuda y patrimonio tras reinvertir en el negocio— durante un horizonte explícito (5–7 años) más un **Valor Terminal (TV)** al final del año `N`:

```text
FCFF = EBIT · (1 − t) + D&A − CapEx − ΔCapital de Trabajo
TV_N (Gordon Growth) = FCFF_N · (1 + g) / (WACC − g)    con g < WACC
EV   = Σ [ FCFF_t / (1 + WACC)^t ] + TV_N / (1 + WACC)^N
```

Alternativamente, `TV_N` puede estimarse con un **múltiplo de salida** (`EBITDA_N × Múltiplo`). En ambos casos, `TV_N` está expresado en dólares del año `N` y **debe descontarse a hoy** dividiendo por `(1 + WACC)^N`.

## Antipatrones de valuación

- **✗ Mezclar EV con Utilidad Neta o Equity Value con EBITDA.**
- **✓ Emparejar siempre métricas antes de deuda (Ventas, ARR, EBITDA, FCFF) con EV**, y métricas después de deuda (Utilidad Neta, FCFE) con Equity Value.
- **✗ Usar una tasa perpetua `g` del 6 %–8 % u olvidar descontar el valor terminal a `t = 0`.**
- **✓ Anclar `g` al crecimiento nominal de largo plazo (2 %–3 %)**, descontar `TV_N` por `(1 + WACC)^N` y reportar una **tabla de sensibilidad** cruzando WACC y `g`.

:::callout[Triangula siempre DCF y múltiplos]{type="key"}
Ningún analista senior entrega un número aislado. El DCF obliga a explicitar márgenes, reinversión y WACC, mientras los múltiplos comprueban qué está pagando hoy el mercado. Si el valor presente del valor terminal supera el 75 %–80 % del EV total, extiende el horizonte explícito o revisa `g`.
:::
