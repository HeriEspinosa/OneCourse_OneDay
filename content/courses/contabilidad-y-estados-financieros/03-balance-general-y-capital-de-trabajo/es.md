---
title: Balance general, capital de trabajo y ciclo de efectivo
slug: balance-general-y-capital-de-trabajo
objective: Calcular la razón corriente, el capital de trabajo neto y el ciclo de conversión de efectivo desde el balance.
minutes: 50
---

## Fotografía financiera en una fecha exacta

Mientras el Estado de Resultados graba una película del periodo, el **Balance General** (Estado de Situación Financiera) toma una fotografía de lo que la empresa posee y debe en un instante concreto (por ejemplo, el 31 de diciembre).

Los activos y pasivos se ordenan por horizonte de liquidez o exigibilidad tomando **12 meses** (o el ciclo operativo normal) como frontera:

| Bloque | Definición | Partidas típicas |
|---|---|---|
| **Activo corriente** | Se convierte en efectivo o se consume en ≤ 12 meses | Efectivo, cuentas por cobrar (CxC), inventario, gastos pagados por anticipado |
| **Activo no corriente** | Genera valor más allá de 12 meses | Propiedad, planta y equipo neto (PP&E), software/intangibles, crédito mercantil |
| **Pasivo corriente** | Obligación exigible en ≤ 12 meses | Cuentas por pagar (CxP), ingresos diferidos cortos, porción corriente de deuda, impuestos por pagar |
| **Pasivo no corriente** | Obligación exigible después de 12 meses | Préstamos bancarios de largo plazo, bonos, pasivos por arrendamiento (NIIF 16 / ASC 842) |

## Razón corriente y capital de trabajo neto

Dos indicadores inmediatos evalúan el colchón financiero de corto plazo:

> Razón corriente = Activo corriente ÷ Pasivo corriente

> Capital de trabajo neto (CTN) = Activo corriente − Pasivo corriente

Si una empresa tiene 300 000 USD de activo corriente (40 000 USD efectivo, 110 000 USD CxC, 150 000 USD inventario) y 200 000 USD de pasivo corriente, su **razón corriente es 1,50x** y su **CTN es 100 000 USD**.

Un error habitual consiste en quedarse solo con la razón corriente. Si gran parte del activo corriente es inventario lento u obsoleto, conviene calcular la **prueba ácida** (quick ratio): **(Efectivo + Inversiones líquidas + CxC) ÷ Pasivo corriente**. En el ejemplo anterior, la prueba ácida cae a **0,75x** (150 000 ÷ 200 000), alertando que la empresa depende de vender rápido su inventario para pagar obligaciones próximas.

Para analizar la operación pura se separa el **capital de trabajo operativo** (CxC + Inventario − CxP), excluyendo efectivo y deuda financiera.

## Ciclo de conversión de efectivo (CCE)

El **ciclo de conversión de efectivo** mide cuántos días permanece inmovilizado el capital propio entre el pago a proveedores y el cobro a clientes:

> CCE = DIO + DSO − DPO

- **DIO** (días de inventario) = (Inventario ÷ COGS) × 365
- **DSO** (días de cobro) = (Cuentas por cobrar ÷ Ventas a crédito) × 365
- **DPO** (días de pago a proveedores) = (Cuentas por pagar ÷ COGS) × 365

Con DIO = 50 días, DSO = 60 días y DPO = 35 días, el CCE es **75 días**: necesitas financiar dos meses y medio de operación antes de recuperar el efectivo. Algunos negocios (supermercados, SaaS con cobro anual anticipado) logran un **CCE negativo**: cobran antes de pagar a sus proveedores, haciendo que el crecimiento genere caja en lugar de consumirla.

### Antipatrones frecuentes

- ✗ **Asumir que una razón corriente de 3,5x siempre es buena:** puede ocultar inventario estancado, cobranza vencida o efectivo ocioso sin retorno. ✓ Cruzar siempre razón corriente con prueba ácida, antigüedad de cartera y rotación de inventario.
- ✗ **Confundir un CCE negativo con insolvencia automática:** en modelos con cobro inmediato y pago a proveedores a 60 días, una razón corriente debajo de 1,0x puede ser estructural y saludable si los márgenes y flujos operativos son estables.

:::callout[Regla práctica de diagnóstico]{type="tip"}
Cada vez que el **DSO** o el **DIO** suben más rápido que las ventas, el Balance General te está avisando de un futuro problema de caja antes de que aparezca en el Estado de Resultados.
:::

En la práctica calcularás razón corriente, capital de trabajo neto, DSO y ciclo de conversión de efectivo con datos dinámicos de balance.
