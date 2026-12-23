---
title: Margen bruto, contribución y markup
slug: margenes
objective: Calcular el margen bruto, el margen de contribución unitario y el precio de venta a partir de un margen objetivo.
minutes: 50
---

## Situación real

Valeria tiene una tienda online de cerámica artesanal. El año pasado facturó 180 000 USD, el doble que el anterior, y aun así terminó el año con menos dinero en el banco. Fijaba sus precios sumando un 40 % al costo de cada taza, hacía descuentos del 15 % en campañas y pagaba envíos gratis a partir de 30 USD. Nunca había calculado cuánto le quedaba realmente de cada venta. Cuando por fin lo hizo, descubrió que en los pedidos con descuento y envío gratis perdía dinero: cuanto más vendía en campaña, peor le iba.

## El concepto

Vender mucho no es ganar mucho. Antes de mirar las ventas, mira **cuánto te queda** de cada venta.

**Margen bruto.** Compara lo que vendiste con lo que te costó producir o comprar lo vendido (costo de ventas):

> margen bruto = (ventas − costo de ventas) ÷ ventas

Si vendes 100 000 USD y lo vendido te costó 60 000 USD, la utilidad bruta es 40 000 USD y el margen bruto es del **40 %**. Con ese 40 % pagas todo lo demás: alquiler, sueldos, marketing y software. Compararlo con tu sector dice mucho de tu modelo: el software suele tener márgenes brutos altos y la distribución, bajos.

**Costos fijos y variables.** Los **variables** cambian con cada unidad vendida: materia prima, embalaje, envío, comisión de la pasarela de pago. Los **fijos** se pagan aunque no vendas nada este mes: alquiler, sueldos base, suscripciones.

**Margen de contribución.** Es lo que cada unidad aporta para pagar los costos fijos y, después, generar utilidad:

> contribución unitaria = precio − costo variable unitario

Una taza que vendes a 12 USD con 4,80 USD de costos variables contribuye **7,20 USD**. En porcentaje, la **razón de contribución** es 7,20 ÷ 12 = **60 %**.

**Margen no es markup.** El **markup** es lo que añades sobre el costo; el **margen** es lo que queda sobre el precio:

| Costo | Precio | Markup (sobre costo) | Margen (sobre precio) |
|---|---|---|---|
| 60 | 100 | 66,7 % | 40 % |
| 50 | 100 | 100 % | 50 % |

Para fijar un precio a partir de un margen objetivo:

> precio = costo ÷ (1 − margen objetivo)

Con un costo de 60 y un margen objetivo del 40 %: 60 ÷ 0,60 = **100**. Si sumas un 40 % al costo (60 × 1,40 = 84), tu margen real es solo del 28,6 %.

## Ejemplo trabajado

Valeria analiza su taza más vendida:

- **Precio:** 24 USD. **Costo de producción:** 10 USD. **Embalaje:** 1,50 USD. **Comisión de pago (3 %):** 0,72 USD.
- **Costo variable unitario:** 10 + 1,50 + 0,72 = 12,22 USD.
- **Contribución:** 24 − 12,22 = **11,78 USD** (razón de contribución del 49 %).

Ahora, un pedido de campaña: una taza con 15 % de descuento y envío gratis, que le cuesta 7 USD.

- **Precio con descuento:** 24 × 0,85 = 20,40 USD. La comisión baja a 0,61 USD.
- **Costo variable:** 10 + 1,50 + 0,61 + 7 = 19,11 USD.
- **Contribución:** 20,40 − 19,11 = **1,29 USD**.

Cada taza de campaña aporta 1,29 USD en lugar de 11,78: necesita vender **nueve veces más** unidades para contribuir lo mismo. Valeria decide subir el mínimo para envío gratis a 60 USD, para que cada pedido incluya varias piezas, y limitar los descuentos a productos con razón de contribución superior al 50 %.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Fijar el precio sumando un porcentaje al costo | El margen real queda por debajo del objetivo | Usar precio = costo ÷ (1 − margen objetivo) |
| Olvidar costos variables «pequeños» | Comisiones, envíos y embalaje se comen la contribución | Listar todos los costos que cambian con cada venta |
| Decidir descuentos sin calcular su efecto | Con un margen del 40 %, un 10 % de descuento reduce la utilidad bruta un 25 % | Calcular la contribución con el precio rebajado |
| Mirar solo la facturación | Crecer en ventas con contribución baja empeora el resultado | Seguir el margen bruto y la contribución por producto |
| Tratar todos los productos igual | Algunos sostienen el negocio y otros lo restan | Ordenar los productos por contribución |
| Mezclar costos fijos en el costo unitario | La contribución parece menor y se toman malas decisiones | Separar fijos y variables antes de calcular |

## Criterio profesional

Un emprendedor con criterio conoce la contribución de cada producto y de cada canal antes de decidir precios, descuentos o promociones. Fija precios por margen objetivo y comprueba el resultado con todos los costos variables, incluidos los que cobra la plataforma de pago o el marketplace. Trata cada descuento como una inversión que debe recuperarse con más volumen o con clientes que vuelven, y calcula cuánto volumen extra hace falta. Revisa sus márgenes cuando suben los costos de insumos o de envío, porque una subida pequeña en un producto de contribución baja puede convertirlo en pérdida. Y no confunde un año de récord en ventas con un buen año.

## Checklist

- [ ] Conozco mi margen bruto y lo comparo con el de mi sector.
- [ ] Separé mis costos en fijos y variables.
- [ ] Calculé la contribución unitaria de mis productos principales.
- [ ] Fijo precios con la fórmula del margen objetivo, no con markup.
- [ ] Incluyo comisiones, embalaje y envío en el costo variable.
- [ ] Calculo el efecto de cada descuento antes de lanzarlo.
- [ ] Reviso los márgenes cuando cambian mis costos.

:::callout[Idea clave]{type="key"}
Lo que importa no es cuánto vendes, sino cuánto te queda de cada venta. Calcula la contribución de cada producto con todos sus costos variables, fija precios por margen y no por markup, y haz la cuenta antes de cada descuento.
:::
