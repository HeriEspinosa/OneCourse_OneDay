---
title: ROAS, atribución e incrementalidad
slug: roas-atribucion-e-incrementalidad
objective: Calcular el ROAS de equilibrio a partir del margen y decidir el reparto de presupuesto con pruebas de incrementalidad.
minutes: 45
---

## ROAS: ingresos por cada dólar en anuncios

```text
ROAS = ingresos atribuidos a la campaña ÷ inversión en la campaña
```

Un ROAS de 4 significa 4 USD de ventas por cada dólar invertido. Pero **ventas no es beneficio**: si tu margen bruto es del 25 %, esos 4 USD dejan 1 USD de margen y apenas pagas el anuncio.

## El ROAS de equilibrio

El ROAS mínimo para no perder dinero con la campaña depende del margen:

```text
ROAS de equilibrio = 1 ÷ margen bruto
```

| Margen bruto | ROAS de equilibrio |
|---|---|
| 60 % | 1,67 |
| 40 % | 2,5 |
| 25 % | 4 |

Una tienda con 40 % de margen y ROAS de 3 gana dinero; otra con 25 % de margen y el mismo ROAS pierde con cada venta.

## La atribución no es causalidad

Cuando alguien ve un anuncio en una red social, días después busca la marca en Google y compra, ¿qué canal «trajo» la venta?

- **Último clic:** todo el mérito para la búsqueda de marca. Sobrevalora a los canales del final del embudo (marca, *retargeting*) e infravalora a los que generan demanda.
- **Basada en datos:** reparte el mérito según el comportamiento observado. Es el modelo por defecto en Google Analytics 4, que desde 2023 solo conserva este y el de último clic.
- Cada plataforma de anuncios se atribuye la venta con sus propias reglas: si sumas lo que reporta cada una, suele salir **más** que lo que vendió la tienda. La fuente de verdad son tus ventas reales.

## Incrementalidad: lo que no habría pasado

La pregunta correcta es: **¿cuántas ventas no habrían ocurrido sin este anuncio?** Se responde con experimentos:

- **Grupo de control (*holdout*):** a una parte aleatoria del público no se le muestra el anuncio y se comparan las ventas de ambos grupos.
- **Pruebas geográficas:** se pausa el canal en regiones comparables y se mide la diferencia.

A menudo, la búsqueda de marca y el retargeting tienen un ROAS atribuido altísimo pero poca incrementalidad: mucha de esa gente iba a comprar igual.

:::callout[Optimiza por margen, no por ingresos]{type="tip"}
Las decisiones de presupuesto se toman con el margen de contribución incremental y el CAC de **clientes nuevos**, no con el ROAS que muestra cada plataforma.
:::
