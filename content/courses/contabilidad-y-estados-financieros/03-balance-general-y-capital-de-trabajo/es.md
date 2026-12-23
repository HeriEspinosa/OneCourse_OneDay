---
title: Balance general, capital de trabajo y ciclo de efectivo
slug: balance-general-y-capital-de-trabajo
objective: Calcular la razón corriente, el capital de trabajo neto y el ciclo de conversión de efectivo desde el balance.
minutes: 50
---

## Situación real

Pilar es controller en Suministros Alba, un distribuidor de material eléctrico. El banco renueva cada año su póliza de crédito mirando una sola cifra: la razón corriente, que este año es de 1,5. «Por encima de 1, sin problema», dice el gestor. Pero Pilar ve otra cosa: el inventario ha crecido un 45 % mientras las ventas solo un 10 %, y los clientes pagan a 77 días cuando hace un año pagaban a 55. La empresa tiene que pedir dinero cada final de mes para pagar a proveedores. El balance parece fuerte; la tesorería, no.

## El concepto

**El balance es una foto.** El estado de resultados es la película de un periodo; el **balance** (estado de situación financiera) es una foto de lo que la empresa tiene y debe en una fecha concreta. Activos y pasivos se ordenan por plazo, con 12 meses (o el ciclo operativo normal) como frontera:

| Bloque | Definición | Partidas típicas |
|---|---|---|
| Activo corriente | Se convierte en efectivo o se consume en 12 meses o menos | Efectivo, cuentas por cobrar, inventario, gastos anticipados |
| Activo no corriente | Genera valor más allá de 12 meses | Inmovilizado material, software e intangibles, fondo de comercio |
| Pasivo corriente | Se debe pagar en 12 meses o menos | Proveedores, parte corriente de la deuda, impuestos, ingresos diferidos a corto plazo |
| Pasivo no corriente | Se debe pagar después de 12 meses | Préstamos a largo plazo, bonos, pasivos por arrendamiento |

**Liquidez a corto plazo.**

> Razón corriente = Activo corriente ÷ Pasivo corriente
>
> Capital de trabajo neto = Activo corriente − Pasivo corriente
>
> Prueba ácida = (Efectivo + Inversiones líquidas + Cuentas por cobrar) ÷ Pasivo corriente

La prueba ácida excluye el inventario, que puede tardar en venderse o estar obsoleto. Para analizar solo la operación se usa el **capital de trabajo operativo**: cuentas por cobrar + inventario − proveedores.

**Ciclo de conversión de efectivo (CCE).** Días que el dinero está inmovilizado entre que se paga a proveedores y se cobra a clientes:

> CCE = DIO + DSO − DPO

- **DIO** (días de inventario) = Inventario ÷ Coste de ventas × 365
- **DSO** (días de cobro) = Cuentas por cobrar ÷ Ventas a crédito × 365
- **DPO** (días de pago) = Proveedores ÷ Coste de ventas × 365

Algunos negocios tienen un **CCE negativo**: cobran antes de pagar (supermercados, SaaS con cobro anual por adelantado), así que crecer les genera caja en lugar de consumirla.

## Ejemplo trabajado

Pilar prepara el análisis con el balance de cierre (en euros):

- Activo corriente: efectivo 40 000, cuentas por cobrar 110 000, inventario 150 000 → **300 000**.
- Pasivo corriente: **200 000**, de los que 70 000 son proveedores.
- Ventas anuales a crédito: 520 000. Coste de ventas: 730 000.

Cálculos:

1. **Razón corriente** = 300 000 ÷ 200 000 = **1,50**. **Capital de trabajo neto** = **100 000 €**.
2. **Prueba ácida** = (40 000 + 110 000) ÷ 200 000 = **0,75**: sin vender inventario, la empresa no cubre sus deudas a corto plazo.
3. **DIO** = 150 000 ÷ 730 000 × 365 = **75 días**. **DSO** = 110 000 ÷ 520 000 × 365 ≈ **77 días**. **DPO** = 70 000 ÷ 730 000 × 365 = **35 días**.
4. **CCE** = 75 + 77 − 35 = **117 días**: la empresa financia casi cuatro meses de operación antes de recuperar el dinero.

Con estos datos, Pilar propone al comité tres medidas: liquidar el inventario de baja rotación, revisar las condiciones de los diez clientes con más retraso y negociar con los proveedores principales pasar de 35 a 50 días. Calcula que bajar el CCE a 90 días liberaría unos 54 000 € de caja (27 días × 730 000 ÷ 365).

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Juzgar la liquidez solo con la razón corriente | Puede ocultar inventario lento o clientes morosos | Combinarla con la prueba ácida y la rotación |
| Pensar que una razón corriente alta siempre es buena | Puede indicar caja ociosa o activos que no rotan | Analizar la composición del activo corriente |
| Ver un CCE negativo como insolvencia | En algunos modelos es estructural y sano | Evaluarlo junto a márgenes y flujos estables |
| Calcular el DSO con ventas totales si hay mucho contado | Infravalora los días de cobro | Usar las ventas a crédito |
| Mirar el balance de una sola fecha | Un cierre puede estar maquillado | Comparar varios cierres y promedios |
| Ignorar que el DSO o el DIO crecen más que las ventas | Es el aviso de un problema de caja | Vigilar la tendencia mensual |

## Criterio profesional

Quien lee un balance con criterio no se queda con una ratio aislada. Mira de qué está hecho el activo corriente, compara la razón corriente con la prueba ácida y traduce los saldos en días: cuántos tarda en vender, en cobrar y en pagar. Vigila la tendencia, porque un DSO o un DIO que crecen más rápido que las ventas anuncian un problema de caja antes de que aparezca en los resultados. Interpreta las cifras según el modelo de negocio: un supermercado con razón corriente inferior a 1 puede estar sano. Y convierte cada mejora de días en euros liberados, que es el lenguaje que entiende la dirección.

## Checklist

- [ ] Clasifico activos y pasivos en corrientes y no corrientes.
- [ ] Calculo la razón corriente, el capital de trabajo neto y la prueba ácida.
- [ ] Calculo DIO, DSO y DPO con las bases correctas.
- [ ] Obtengo el ciclo de conversión de efectivo y su tendencia.
- [ ] Reviso la composición del inventario y la antigüedad de los cobros.
- [ ] Interpreto las ratios según el modelo de negocio.
- [ ] Traduzco la reducción de días en caja liberada.

:::callout[Idea clave]{type="key"}
El balance muestra cuánto dinero está atrapado en la operación. Combina la razón corriente con la prueba ácida y convierte inventario, cobros y pagos en días: si el ciclo de efectivo se alarga más rápido que las ventas, se acerca un problema de caja.
:::
