---
title: Precios internacionales, cascada de precios y gobierno del precio
slug: precios-internacionales-y-gobierno-del-precio
objective: Diseñar precios por mercado con moneda, impuestos y poder adquisitivo, y controlar la cascada de precios con reglas de aprobación que eviten fugas de margen.
minutes: 50
---

## Situación real

Samuel dirige *revenue operations* en Formaplus, una plataforma de formación en línea para empresas con sede en España que se expande a México, Colombia y Chile. Los precios se publicaron en euros, convertidos al cambio del día y sin impuestos locales: en México el plan parecía un 40 % más caro que el de la competencia local y muchas tarjetas rechazaban el pago internacional. Al mismo tiempo, el equipo comercial español concede descuentos, meses gratis y plazos de pago a 90 días sin control. Cuando Samuel calcula lo que la empresa cobra realmente, el precio medio es un 31 % inferior al de la lista.

## El concepto

**Localizar el precio.** Vender en otro mercado no es convertir moneda:

- **Moneda local** y **métodos de pago locales** (transferencias, pagos en efectivo, carteras digitales); con tarjetas internacionales, el rechazo y las comisiones suben.
- **Impuestos:** en precios para consumidores se muestran con impuestos incluidos (IVA u otros); en B2B, según la costumbre del mercado. Hay que conocer las obligaciones fiscales de vender servicios digitales en cada país.
- **Poder adquisitivo y competencia local:** los precios se ajustan por mercado en **bandas** (por ejemplo, tres niveles de países), no uno a uno.
- **Política de tipo de cambio:** precios redondos en moneda local, revisados cuando la divisa se mueve más de un umbral (por ejemplo, ±10 %), no cada día.

**Arbitraje y clientes multinacionales.** Si un mercado es mucho más barato, aparecen compras desde fuera (por ejemplo, con una VPN). Se limita con la moneda de facturación, el país de la tarjeta o el domicilio fiscal. Para clientes B2B multinacionales se define un **corredor de precios**: la diferencia máxima permitida entre países para el mismo cliente.

**La cascada de precios** (*price waterfall*). Del precio de lista al **precio de bolsillo** —lo que la empresa cobra de verdad— hay muchas fugas:

> precio de lista − descuento en factura − meses gratis − rebajas por volumen − coste de financiar plazos largos − comisiones de pago = precio de bolsillo

Muchas fugas no se ven en la factura (meses gratis, plazos de pago, servicios incluidos sin cobrar). Por eso se calcula la cascada por cliente y por comercial.

**Gobierno del precio.**

- **Matriz de aprobaciones:** cada nivel de descuento o concesión tiene un aprobador (comercial, dirección comercial, finanzas).
- **Mesa de operaciones** (*deal desk*): revisa las operaciones grandes o atípicas con criterios claros.
- **Comité de precios:** dueño de la lista, de las bandas por país y de las reglas; se reúne con una periodicidad fija y documenta las decisiones.
- **Seguimiento:** precio de bolsillo medio, dispersión de descuentos por comercial y excepciones aprobadas.

## Ejemplo trabajado

Samuel reorganiza el precio en dos trimestres:

1. **Bandas.** Tres bandas de países. España en la banda 1; Chile en la 2 (−20 %); México y Colombia en la 3 (−35 %), comparando con la competencia local y el poder adquisitivo.
2. **Moneda y pago.** Precios redondos en pesos mexicanos, colombianos y chilenos, revisados si el cambio se mueve más de un 10 %; pagos locales a través de un proveedor de pagos con presencia en la región.
3. **Cascada.** Analiza 200 operaciones del año: descuento medio en factura del 14 %, meses gratis equivalentes al 8 %, plazos de pago a 90 días con un coste financiero del 3 % y otras concesiones del 6 %. Precio de bolsillo: 69 % de la lista.
4. **Reglas.** Hasta un 10 % de descuento a cambio de pago anual lo aprueba el comercial; hasta un 20 %, la dirección comercial; más, finanzas. Los meses gratis requieren aprobación y cuentan como descuento. Plazo de pago estándar: 30 días.

Al cabo de dos trimestres, el precio de bolsillo sube al 82 % de la lista, las ventas en México se triplican y la dispersión de descuentos entre comerciales se reduce a la mitad.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Convertir el precio al cambio del día | Precios raros e inestables, sin tener en cuenta el mercado | Bandas por mercado y precios redondos en moneda local |
| Ignorar los métodos de pago locales | Rechazos y abandono en el pago | Medios de pago habituales en cada país |
| Mostrar precios sin impuestos a consumidores | Sorpresa al pagar | Impuestos incluidos donde es la norma |
| Mercados muy baratos sin controles | Arbitraje desde otros países | Validar país de pago o fiscal |
| Mirar solo el descuento en factura | Se ocultan meses gratis y plazos | Calcular la cascada completa |
| Descuentos sin matriz de aprobación | Cada comercial fija su propio precio | Reglas, aprobadores y seguimiento |

## Criterio profesional

Quien gestiona precios internacionales con criterio adapta el precio a cada mercado sin perder el control del conjunto. Usa bandas basadas en competencia y poder adquisitivo, moneda y medios de pago locales y una política clara de tipo de cambio. Sabe que el precio de lista es solo el punto de partida: mide la cascada completa hasta el precio de bolsillo y la gestiona con reglas de aprobación, una mesa de operaciones y un comité de precios. Y revisa con datos —precio de bolsillo, dispersión, excepciones— que las reglas se cumplen.

## Checklist

- [ ] Los precios se fijan por bandas de mercado, no por conversión directa.
- [ ] Cada mercado tiene moneda local, precios redondos y medios de pago locales.
- [ ] Los impuestos se muestran según la norma de cada mercado.
- [ ] Hay una política de revisión por tipo de cambio.
- [ ] Hay controles contra el arbitraje y un corredor de precios para multinacionales.
- [ ] Calculo la cascada de precios hasta el precio de bolsillo.
- [ ] Existe una matriz de aprobaciones y un comité de precios.

:::callout[Idea clave]{type="key"}
Fijar precios en varios mercados exige adaptarlos a moneda, impuestos, pagos y poder adquisitivo con bandas claras. Y el precio que importa es el de bolsillo: mide la cascada completa y gobiérnala con reglas de aprobación.
:::
