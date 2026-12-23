---
title: ROAS, atribución e incrementalidad
slug: roas-atribucion-e-incrementalidad
objective: Calcular el ROAS de equilibrio a partir del margen y decidir el reparto de presupuesto con pruebas de incrementalidad.
minutes: 50
---

## Situación real

Irene gestiona los anuncios de una tienda online de muebles con un margen bruto del 30 %. Su panel muestra dos campañas estrella: la de búsqueda de marca, con un ROAS de 12, y la de *retargeting*, con un ROAS de 8. La campaña de video en redes sociales tiene un ROAS de 1,8 y su director propone apagarla. Pero cuando Irene suma las ventas que se atribuye cada plataforma, el total supera en un 40 % las ventas reales de la tienda. Alguien está contando dos veces, y la campaña que parece peor podría ser la que genera la demanda que las otras recogen.

## El concepto

**ROAS** (*return on ad spend*): ingresos por cada dólar invertido en anuncios.

```text
ROAS = ingresos atribuidos a la campaña ÷ inversión en la campaña
```

Un ROAS de 4 significa 4 USD de ventas por cada dólar invertido. Pero **ventas no es beneficio**: con un margen bruto del 25 %, esos 4 USD dejan 1 USD de margen y apenas pagan el anuncio.

**ROAS de equilibrio.** El mínimo para no perder dinero con la campaña depende del margen:

```text
ROAS de equilibrio = 1 ÷ margen bruto
```

| Margen bruto | ROAS de equilibrio |
|---|---|
| 60 % | 1,67 |
| 40 % | 2,5 |
| 25 % | 4 |

**La atribución no es causalidad.** Si alguien ve un video en redes, días después busca la marca y compra, ¿qué canal «trajo» la venta?

- **Último clic:** todo el mérito para la búsqueda de marca. Sobrevalora los canales del final del embudo (marca, *retargeting*) e infravalora los que generan demanda.
- **Basada en datos:** reparte el mérito según el comportamiento observado. Es el modelo por defecto de Google Analytics 4, que desde 2023 solo ofrece este y el de último clic.
- **Cada plataforma se atribuye la venta** con sus propias reglas: si sumas lo que reporta cada una, suele salir más de lo que vendió la tienda. La fuente de verdad son tus ventas reales.

**Incrementalidad.** La pregunta correcta es: ¿cuántas ventas **no habrían ocurrido** sin este anuncio? Se responde con experimentos:

- **Grupo de control** (*holdout*): a una parte aleatoria del público no se le muestra el anuncio y se comparan las ventas de ambos grupos.
- **Pruebas geográficas:** se pausa el canal en regiones comparables y se mide la diferencia.

A menudo, la búsqueda de marca y el retargeting tienen un ROAS atribuido altísimo pero poca incrementalidad: mucha de esa gente iba a comprar igual.

## Ejemplo trabajado

El ROAS de equilibrio de Irene es 1 ÷ 0,30 = **3,33**. Con los datos de las plataformas, la campaña de video (1,8) pierde dinero. Antes de apagarla, Irene diseña una prueba geográfica de cuatro semanas: apaga el video en seis provincias y lo mantiene en otras seis de tamaño y ventas parecidas.

Resultados:

- En las provincias sin video, las búsquedas de marca caen un 18 % y las ventas totales un 9 %.
- Por cada dólar de video, las ventas incrementales son de 4,10 USD: un **ROAS incremental de 4,1**, por encima del equilibrio.
- Una segunda prueba con un grupo de control en retargeting muestra que solo el 25 % de sus ventas atribuidas son incrementales: su ROAS incremental es 8 × 0,25 = **2**, por debajo del equilibrio.

Irene mantiene el video, reduce el retargeting a la mitad y deja de reportar a dirección la suma de ROAS de cada plataforma: ahora presenta las ventas reales y el costo por cliente nuevo.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Juzgar campañas por ROAS sin mirar el margen | Un ROAS «bueno» puede perder dinero | Compararlo con el ROAS de equilibrio |
| Sumar las conversiones de cada plataforma | Se cuenta varias veces la misma venta | Usar las ventas reales como fuente de verdad |
| Apagar canales de la parte alta por su ROAS atribuido | Generan demanda que otros canales recogen | Medir su incrementalidad antes de decidir |
| Premiar al retargeting y a la búsqueda de marca | Mucha de esa gente iba a comprar igual | Probar con grupos de control |
| Hacer pruebas sin grupo de control comparable | El resultado refleja otras diferencias | Aleatorizar o elegir regiones parecidas |
| Optimizar por ingresos | Se priorizan ventas de bajo margen | Optimizar por margen de contribución incremental |

## Criterio profesional

Una profesional del marketing con criterio traduce cada ROAS a margen y lo compara con el de equilibrio antes de opinar sobre una campaña. Desconfía de la atribución de cada plataforma y usa las ventas reales como referencia. Cuando una decisión de presupuesto es importante, la prueba con un experimento de incrementalidad en lugar de discutir modelos de atribución. Sabe que los canales que generan demanda parecen peores con el último clic y protege su medición. Y reporta a dirección pocas cifras confiables: ventas reales, margen y costo por cliente nuevo.

## Checklist

- [ ] Calculé el ROAS de equilibrio con mi margen bruto.
- [ ] Comparé el ROAS de cada campaña con ese equilibrio.
- [ ] Contrasté la suma de ventas atribuidas con las ventas reales.
- [ ] Conozco qué modelo de atribución usa cada informe.
- [ ] Probé la incrementalidad de los canales con más gasto.
- [ ] Diseñé las pruebas con grupos de control comparables.
- [ ] Reporto ventas reales, margen y costo por cliente nuevo.

:::callout[Idea clave]{type="key"}
Un ROAS solo es bueno si supera el equilibrio que marca tu margen, y una venta atribuida no es una venta causada. Mide la incrementalidad con grupos de control antes de mover presupuesto y usa tus ventas reales como fuente de verdad.
:::
