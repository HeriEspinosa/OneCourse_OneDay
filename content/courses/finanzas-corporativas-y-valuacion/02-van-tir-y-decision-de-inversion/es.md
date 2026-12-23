---
title: VAN, TIR y decisiones de inversión
slug: van-tir-y-decision-de-inversion
objective: Calcular el VAN y el payback de proyectos y decidir entre inversiones mutuamente excluyentes sin caer en las trampas de la TIR.
minutes: 50
---

## Situación real

Álvaro es controller en Envasados Ribera, una empresa de envases para alimentación. Hay presupuesto para una sola de dos inversiones: una mejora pequeña de una línea existente o una línea nueva de envases reciclables. El director de planta defiende la mejora pequeña porque tiene una TIR del 31 % y se recupera antes. Además, el modelo de la línea nueva incluye los 50 000 € del estudio de mercado ya pagado y no tiene en cuenta que parte de sus ventas sustituirá a productos actuales. Álvaro tiene que ordenar el análisis antes del comité.

## El concepto

**VAN: el criterio principal.** El **valor actual neto** mide cuánta riqueza, en euros de hoy, añade un proyecto por encima de su coste de oportunidad *r* (normalmente el WACC ajustado al riesgo):

```text
VAN = −I₀ + FC₁ ÷ (1 + r) + FC₂ ÷ (1 + r)² + … + FCₙ ÷ (1 + r)ⁿ
```

Se acepta un proyecto independiente si el VAN es mayor que 0 y se rechaza si es menor.

**Qué flujos entran.** Solo los **flujos incrementales después de impuestos**: lo que cambia si se aprueba el proyecto. Incluyen la inversión en capital circulante (y su recuperación al final) y la **canibalización** de productos existentes. Los **costes hundidos**, ya pagados, quedan fuera porque no cambian con la decisión.

**Otros indicadores:**

| Indicador | Qué mide | Regla | Limitación |
|---|---|---|---|
| **VAN** | Riqueza creada en euros de hoy | Aceptar si > 0 | Necesita una tasa de descuento |
| **TIR** | Tasa con la que el VAN es 0 | Aceptar si TIR > WACC (flujos convencionales) | Falla con escala, reinversión y cambios de signo |
| **Payback** | Años para recuperar la inversión | Menor que el plazo máximo aceptado | Ignora el valor del dinero y los flujos posteriores |
| **Índice de rentabilidad** | VP de los flujos ÷ inversión | Aceptar si > 1 | Útil con presupuesto limitado; ignora la escala |

El **payback descontado** corrige el valor del dinero, pero sigue sin ver lo que pasa después del punto de recuperación.

**Por qué el VAN manda en proyectos excluyentes.** Si solo se puede hacer uno, la TIR engaña por tres motivos:

1. **Escala:** un proyecto pequeño puede tener una TIR enorme y crear poca riqueza.
2. **Reinversión:** la TIR supone que los flujos intermedios se reinvierten a la propia TIR; el VAN, al coste de capital, que es más realista.
3. **Flujos no convencionales:** si el signo cambia más de una vez (por ejemplo, costes de desmantelamiento al final), puede haber varias TIR o ninguna.

**Cuidado con la hoja de cálculo.** La función VNA (NPV) de Excel descuenta el primer valor como si ocurriera al final del año 1. La inversión inicial se suma fuera: `=VNA(tasa; flujos) + inversión`. Para fechas irregulares se usa VNA.NO.PER (XNPV).

## Ejemplo trabajado

Álvaro limpia los flujos de la línea nueva: elimina los 50 000 € del estudio ya pagado y resta cada año el margen de los productos actuales que dejarán de venderse. Con un WACC del 10 %, compara los dos proyectos excluyentes:

| Proyecto | Inversión | Flujo anual (3 años) | TIR | VAN al 10 % |
|---|---|---|---|---|
| **A: mejora de la línea** | 100 000 € | 56 000 € | **31,2 %** | 39 264 € |
| **B: línea reciclable** | 400 000 € | 195 000 € | 21,7 % | **84 936 €** |

Cálculo del VAN de B: el factor de descuento de una renta de 3 años al 10 % es 2,4869, así que 195 000 × 2,4869 − 400 000 = 84 936 €.

Elegir A por su TIR sacrificaría 45 672 € de valor. El payback de A es 1,8 años y el de B, 2,1: ambos están por debajo del máximo de tres años que fija la empresa, así que el payback no cambia la decisión.

Álvaro presenta el VAN como criterio principal, la TIR y el payback como información complementaria, y un análisis de sensibilidad: B sigue siendo mejor mientras sus flujos no caigan más de un 9 %.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Elegir entre excluyentes por TIR | Premia proyectos pequeños | Ordenar por VAN |
| Elegir por el payback más corto | Ignora los flujos posteriores | Usarlo solo como dato de liquidez |
| Incluir costes hundidos | No cambian con la decisión | Solo flujos incrementales |
| Olvidar la canibalización | Sobreestima el proyecto | Restar las ventas perdidas |
| Olvidar el capital circulante | Infla el VAN | Incluir la inversión y su recuperación |
| Incluir la inversión dentro de VNA() | Descuenta un año de más | Sumar la inversión fuera |

## Criterio profesional

Quien evalúa inversiones con criterio usa el VAN como criterio principal y explica la TIR y el payback como información complementaria. Construye los flujos con disciplina: solo lo incremental, después de impuestos, con capital circulante y canibalización, y sin costes hundidos. Elige entre proyectos excluyentes por el valor que crean, no por su porcentaje. Revisa la mecánica de la hoja de cálculo. Y acompaña la decisión de un análisis de sensibilidad que muestre cuánto pueden fallar los supuestos antes de que cambie la conclusión.

## Checklist

- [ ] Los flujos son incrementales y después de impuestos.
- [ ] Los costes hundidos están excluidos.
- [ ] La canibalización está incluida.
- [ ] El capital circulante está incluido.
- [ ] La tasa de descuento refleja el riesgo del proyecto.
- [ ] Los proyectos excluyentes se ordenan por VAN.
- [ ] La fórmula de la hoja de cálculo está revisada.
- [ ] Hay un análisis de sensibilidad.

:::callout[Idea clave]{type="key"}
El VAN mide la riqueza que crea un proyecto en euros de hoy. Entre proyectos excluyentes, gana el de mayor VAN, aunque otro tenga una TIR más alta o se recupere antes.
:::
