---
title: Investigar la caída de una métrica clave
slug: investigar-una-caida-de-retencion
objective: Diagnosticar la caída de una métrica clave separando errores de datos, efecto mezcla y efectos reales del producto antes de recomendar acciones.
minutes: 50
---

## Situación real

Elena es analista sénior en MesaLista, un SaaS de reservas para restaurantes. El lunes, la directora general reenvía un gráfico con una línea: «La retención W4 ha caído del 38 % al 32 % en un mes. ¿Qué ha roto producto?». En el canal de producto ya circulan tres teorías: el nuevo diseño del calendario, la subida de precio y «la competencia». El equipo quiere revertir el rediseño esa misma tarde. Elena tiene que encontrar la causa real antes de que la empresa deshaga trabajo que quizá no tiene la culpa.

## El concepto

Investigar una caída es un proceso ordenado que va de lo más barato de descartar a lo más caro de demostrar.

**1. ¿Es real la caída?** Primero se descartan problemas de datos: cambios en la instrumentación, eventos que dejaron de llegar, una nueva versión de la app sin el SDK actualizado o un cambio en la definición de la métrica. Se compara con una fuente independiente (facturación, base de datos operativa).

**2. ¿Es estacionalidad o calendario?** Festivos, fin de mes, vacaciones o un mes con menos días laborables. Se compara con el mismo periodo del año anterior y con la lectura diagonal de la matriz de cohortes.

**3. ¿Cambió la mezcla o cambió el comportamiento?** Una métrica global es una media ponderada de segmentos:

```text
retención global = Σ (peso del segmento × retención del segmento)
```

Si llegan más usuarios de un segmento que retiene menos, la media cae aunque **ningún segmento haya empeorado**. Es el efecto mezcla, relacionado con la paradoja de Simpson. Se descompone la variación en efecto mezcla y efecto tasa antes de culpar al producto.

**4. Segmentar y fechar.** Se corta por plataforma, versión de la app, canal, país, plan y tamaño de cliente, y se superpone la línea temporal de lanzamientos, incidencias, campañas y cambios de precio. Una causa real suele concentrarse en un segmento y empezar en una fecha concreta.

**5. Hipótesis y evidencia.** Cada hipótesis se formula de forma que pueda refutarse, se contrasta con datos cuantitativos y cualitativos (entrevistas, grabaciones, tickets de soporte) y, cuando es posible, se confirma con un experimento o un despliegue gradual.

**6. Comunicar con nivel de confianza.** Se presenta qué se sabe, qué se descarta, qué falta por confirmar y qué decisión se recomienda.

## Ejemplo trabajado

Elena sigue el proceso en dos días:

1. **Datos.** El evento `reservation_created` tiene un volumen coherente con la base de datos operativa. La definición de W4 no ha cambiado. La caída es real.
2. **Estacionalidad.** El año pasado, la misma época bajó solo un punto. No lo explica.
3. **Mezcla.** Marketing lanzó una campaña para bares de tapas. Elena descompone:

| Segmento | Peso antes | Retención antes | Peso después | Retención después |
|---|---|---|---|---|
| Restaurantes | 60 % | 50 % | 40 % | 50 % |
| Bares | 40 % | 20 % | 60 % | 20 % |
| **Global** | | **38 %** | | **32 %** |

La retención de cada segmento no ha cambiado: 0,6 × 50 + 0,4 × 20 = 38; 0,4 × 50 + 0,6 × 20 = 32. Toda la caída es **efecto mezcla**.

4. **Comprobación del rediseño.** En restaurantes, la retención W4 antes y después del nuevo calendario es la misma (50 % frente a 49,6 %, dentro del ruido). El rediseño no es la causa.
5. **Causa de fondo.** Las entrevistas con cinco bares muestran que no aceptan reservas: usan MesaLista solo para la lista de espera, que es una función secundaria.

Recomendación: no revertir el rediseño; reportar la retención por segmento en el tablero; revisar con marketing si los bares son un público objetivo y, si lo son, crear un plan de activación específico para la lista de espera.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Buscar culpables antes de verificar los datos | Se reacciona a un error de instrumentación | Comprobar la fuente y la definición primero |
| Revertir el último lanzamiento por coincidencia temporal | Correlación no implica causalidad | Comparar el segmento afectado antes y después |
| Ignorar el efecto mezcla | La media cae sin que nada empeore | Descomponer en efecto mezcla y efecto tasa |
| Segmentar sin hipótesis | Con muchos cortes, alguno parecerá significativo por azar | Formular hipótesis antes de segmentar |
| Usar solo datos cuantitativos | Se sabe qué pasa, pero no por qué | Añadir entrevistas, grabaciones y tickets |
| Presentar certezas que no se tienen | Se toman decisiones irreversibles con dudas | Comunicar el nivel de confianza |

## Criterio profesional

Una analista con criterio resiste la presión de dar una respuesta rápida y ofrece una respuesta ordenada. Descarta primero lo barato (datos, calendario) y después separa la mezcla del comportamiento, porque la mayoría de las caídas «misteriosas» de una media son cambios en quién llega. Formula hipótesis que se puedan refutar y combina números con conversaciones reales con clientes. Cuando presenta, distingue lo demostrado de lo probable, propone acciones reversibles mientras confirma y deja el análisis documentado para la próxima vez. Su valor no está en encontrar un culpable, sino en evitar que la empresa tome la decisión equivocada.

## Checklist

- [ ] He confirmado que la caída es real con una fuente independiente.
- [ ] He descartado estacionalidad y efectos de calendario.
- [ ] He descompuesto la variación en efecto mezcla y efecto tasa.
- [ ] He segmentado con hipótesis previas y superpuesto la línea temporal de cambios.
- [ ] He contrastado los datos con evidencia cualitativa.
- [ ] Comunico qué está demostrado, qué es probable y qué falta.
- [ ] Recomiendo acciones reversibles mientras se confirma la causa.

:::callout[Idea clave]{type="key"}
Ante una caída, verifica los datos, descarta el calendario y separa el efecto mezcla del cambio real de comportamiento antes de culpar al producto. Comunica la causa con su nivel de confianza y prefiere acciones reversibles mientras la confirmas.
:::
