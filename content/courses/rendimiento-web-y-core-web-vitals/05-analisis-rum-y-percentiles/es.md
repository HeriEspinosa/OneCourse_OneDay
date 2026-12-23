---
title: Análisis de RUM y percentiles
slug: analisis-rum-y-percentiles
objective: Analizar datos de campo propios con percentiles, muestras mínimas y segmentación para decidir qué rutas y dispositivos suspenden Core Web Vitals.
minutes: 50
---

## Situación real

Rafael es ingeniero de rendimiento en Plato, una aplicación web de reparto de comida. El equipo instaló la librería `web-vitals` hace meses y recibe 80 000 mediciones al día, pero el panel mostraba una sola cifra: «LCP medio 1,9 s». Todos daban el problema por resuelto mientras el servicio de atención recibía quejas de que el menú «tardaba una eternidad» en algunos teléfonos.

Cuando Rafael recalculó los datos por ruta y dispositivo, la imagen cambió. El p75 móvil del menú de restaurante estaba en 3,4 s, y el de la página de seguimiento del pedido apenas tenía datos porque la medición se enviaba en el evento `unload`, que muchos móviles nunca disparan. Tener datos de campo no bastaba: había que recogerlos bien y leerlos con el estadístico correcto.

## El concepto

### Recoger bien antes de analizar

Una medición de campo útil lleva la métrica, el valor, la ruta normalizada (`/restaurante/:id`, no la URL con identificadores), el tipo de dispositivo, la versión desplegada y la atribución. Nunca debe llevar datos personales: ni correos, ni identificadores de usuario, ni parámetros de búsqueda con información privada.

El envío también importa. LCP y CLS se completan cuando la página pasa a segundo plano, así que la librería `web-vitals` informa en el cambio de visibilidad. Usa `navigator.sendBeacon` o `fetch` con `keepalive`, y no el evento `unload`, que no se dispara de forma fiable en móviles y además impide la caché atrás/adelante.

Con mucho tráfico puedes **muestrear**, por ejemplo un 10 % de las visitas, siempre de forma aleatoria por visita y no por ruta, para no sesgar el resultado.

### Percentiles, no medias

El p75 responde a la pregunta «¿qué experiencia tienen tres de cada cuatro visitas o mejor?». Hay varias formas de calcularlo. El método del **rango más cercano** ordena los valores y toma el de la posición `ceil(0,75 × n)`; siempre devuelve un valor que de verdad ocurrió. Las herramientas que interpolan dan cifras ligeramente distintas. Lo importante es usar siempre el mismo método para poder comparar.

Un percentil con pocas muestras es ruido. Con cinco mediciones, una sola visita lenta cambia el veredicto. Por eso se fija un **mínimo de muestras** por grupo y, por debajo de él, se declara «datos insuficientes» en lugar de aprobar o suspender.

### Segmentar para ver el problema

El p75 global mezcla experiencias que no se parecen. La segmentación mínima es por **ruta** (o plantilla) y **dispositivo**, y se evalúa como CrUX: una combinación aprueba solo si sus tres métricas están en «Bueno». Después conviene cortar por versión, país o tipo de conexión para encontrar la causa.

Tu RUM y CrUX no coincidirán exactamente. CrUX solo incluye usuarios de Chrome que comparten estadísticas y agrega 28 días; tu RUM incluye Safari (LCP e INP desde la versión 26.2) y Firefox, y lo agregas como quieras. Usa tu RUM para decidir rápido y CrUX como referencia externa.

## Ejemplo trabajado

Rafael cambió primero la recogida: ruta normalizada, envío con `sendBeacon` al pasar a segundo plano, versión y atribución en cada medición. Después definió el resumen que implementarás en la práctica:

| Ruta | Dispositivo | LCP p75 | INP p75 | CLS p75 | Veredicto |
|---|---|---|---|---|---|
| `/` | mobile | 2,1 s | 160 ms | 0,03 | pass |
| `/restaurante/:id` | mobile | 3,4 s | 230 ms | 0,02 | fail |
| `/restaurante/:id` | desktop | 1,6 s | 90 ms | 0,01 | pass |
| `/pedido/:id` | mobile | (42 muestras) | — | — | insufficient_data |

Con un mínimo de 200 muestras por grupo, el seguimiento de pedidos quedó como «datos insuficientes», lo que reveló el fallo de recogida en lugar de esconderlo. El menú en móvil suspendía por LCP e INP. La atribución mostraba la foto del restaurante cargada con `loading="lazy"` y un filtro de alérgenos que hacía una tarea de 280 ms. Dos cambios pequeños llevaron la combinación a «pass» en una semana.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Mostrar la media global | Los usuarios lentos desaparecen del panel | p75 por ruta y dispositivo |
| Enviar en `unload` | Se pierden mediciones móviles y se bloquea la caché atrás/adelante | `sendBeacon` al pasar a segundo plano |
| URLs con identificadores como ruta | Miles de grupos con una muestra | Rutas normalizadas por plantilla |
| Veredictos con cinco muestras | Decisiones basadas en ruido | Mínimo de muestras y estado «datos insuficientes» |
| Datos personales en las mediciones | Riesgo legal y de privacidad | Solo métricas, ruta, dispositivo, versión y atribución |

## Criterio profesional

Desconfía de un panel que nunca dice «no lo sé». Un estado de «datos insuficientes» es información valiosa: suele señalar un fallo de instrumentación o una ruta poco visitada en la que no compensa invertir todavía.

Decide qué combinaciones importan antes de mirar los datos: las rutas de conversión en móvil suelen ir primero. Y mantén estable el método de cálculo; cambiarlo a mitad de trimestre puede hacer que «mejores» sin haber tocado nada.

## Checklist

- [ ] Cada medición lleva ruta normalizada, dispositivo, versión y atribución.
- [ ] Ninguna medición contiene datos personales.
- [ ] Envío con `sendBeacon` o `keepalive` al pasar a segundo plano, nunca en `unload`.
- [ ] Calculo el p75 siempre con el mismo método.
- [ ] Hay un mínimo de muestras por grupo y un estado de datos insuficientes.
- [ ] Una combinación aprueba solo si sus tres métricas están en «Bueno».

:::callout[Idea clave]{type="key"}
Los datos de campo solo sirven si se recogen bien y se leen por segmentos: p75 por ruta y dispositivo, un mínimo de muestras y un veredicto que se atreva a decir «datos insuficientes».
:::
