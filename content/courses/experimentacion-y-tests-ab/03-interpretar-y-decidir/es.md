---
title: Interpretar resultados y decidir bajo presión
slug: interpretar-y-decidir
objective: Auditar resultados contradictorios de tests A/B y justificar decisiones de lanzamiento, iteración o descarte ante presión comercial.
minutes: 50
---

## Situación real

Silvia es directora de producto en Abonea, una plataforma de suscripciones de revistas digitales. El equipo comercial quiere cerrar el trimestre con un nuevo botón de «Suscríbete ahora» que, según el panel, ha subido los clics un 4 %. El director comercial pide lanzarlo hoy. Silvia revisa el experimento y encuentra tres cosas: hay SRM porque faltan unos 2 800 usuarios de Android en la variante, las cancelaciones en el primer mes han subido un 18 % y la métrica principal —suscripciones activas a 30 días— no se ha movido. Tiene que decidir y explicarlo sin que parezca que bloquea por bloquear.

## El concepto

**Auditar en cuatro compuertas.** Antes de celebrar un resultado, se revisa en orden. Si falla una compuerta, las siguientes no valen:

1. **Integridad de asignación y medición.** SRM (p < 0,001), eventos coherentes por dispositivo y navegador, sin experimentos que se pisen. Si hay SRM, se para la lectura.
2. **Métricas barrera.** Cancelaciones, reembolsos, latencia, errores, contactos con soporte. Si una empeora de verdad, veta el lanzamiento aunque suba otra métrica.
3. **Métrica principal e intervalo de confianza.** Se mira el tamaño del efecto con su intervalo del 95 %, no solo si p < 0,05. ¿El rango plausible justifica el coste del cambio?
4. **Estabilidad en el tiempo y segmentos.** Semanas completas, evolución de nuevos y recurrentes, y ningún hallazgo aislado fruto de comparaciones múltiples.

**Significación no es relevancia.** Con mucho tráfico, un efecto minúsculo puede ser estadísticamente significativo y no compensar el coste. Y un resultado no significativo no demuestra que no haya efecto: si el intervalo es muy ancho, el test no tenía potencia suficiente.

**Matriz de decisión:**

| Diagnóstico | Decisión | Siguiente paso |
|---|---|---|
| SRM o medición rota | **Invalidar** | Encontrar la causa, test A/A y relanzar |
| OEC ≥ MDE y barreras bien | **Lanzar** | Despliegue gradual, vigilar barreras y mantener un grupo de control (*holdout*) si el riesgo es alto |
| Sube una métrica de diagnóstico, OEC plana o barrera peor | **No lanzar o iterar** | Revisar el incentivo engañoso y rediseñar la hipótesis |
| OEC neutra (el intervalo incluye el 0 y descarta el MDE) | **Descartar** | Documentar lo aprendido y pasar a otra hipótesis |
| OEC positiva con intervalo muy ancho | **Sin conclusión** | No declarar ganador; rediseñar o aceptar el coste de oportunidad |

**Comunicar la decisión.** Ante la presión comercial, la jerga no convence. Un buen mensaje combina tres elementos: el **riesgo en dinero o clientes**, una **explicación sencilla del fallo** y un **plan con fecha** para volver a probar.

**La mayoría de las ideas no gana.** En organizaciones con mucha experiencia en experimentación, la mayor parte de los cambios probados no supera al control. Evitar un mal lanzamiento también crea valor.

## Ejemplo trabajado

Silvia aplica las compuertas:

1. **Integridad:** SRM claro. Faltan unos 2 800 usuarios de Android en la variante por un error en el nuevo botón. **Compuerta fallida:** el +4 % no es fiable.
2. **Barreras** (como información, aunque el test ya no sea válido): las cancelaciones en el primer mes suben un 18 %. Parece que el botón lleva a suscribirse a personas que no han entendido el precio.
3. **Métrica principal:** suscripciones activas a 30 días, sin cambio.

Decisión: **invalidar y no lanzar**. Su mensaje al director comercial:

> «El +4 % en clics no es real: perdimos 2 800 usuarios de Android por un error en la variante. Además, las cancelaciones del primer mes suben un 18 %, lo que nos costaría unos 9 000 € al mes en ingresos recurrentes. Corregimos el error y aclaramos el precio en el botón en cinco días, y repetimos el test limpio durante dos semanas».

El director comercial acepta porque ve el riesgo en dinero y una fecha concreta. El test repetido muestra +3 % en suscripciones activas sin aumento de cancelaciones, y se lanza de forma gradual.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Mirar primero el efecto | Se ignoran los fallos de validez | Auditar en orden: integridad, barreras, OEC, estabilidad |
| Decidir solo por p < 0,05 | Significación no es relevancia | Mirar el intervalo y el MDE |
| Leer «no significativo» como «no hay efecto» | Puede faltar potencia | Revisar la anchura del intervalo |
| Lanzar por una métrica de diagnóstico | Clics no son valor | Decidir por la OEC |
| Responder con jerga | No convence a negocio | Riesgo en dinero, explicación y plan con fecha |
| Lanzar todo de golpe | Un error llega a todos | Despliegue gradual y *holdout* |

## Criterio profesional

Quien interpreta experimentos con criterio audita antes de celebrar y sigue siempre el mismo orden: integridad, barreras, métrica principal y estabilidad. Distingue la significación de la relevancia práctica y no confunde un resultado neutro con un efecto nulo. Decide con la matriz acordada, no con la presión del momento. Explica sus decisiones en el lenguaje del negocio, con el riesgo cuantificado y un plan concreto. Y documenta cada experimento, gane o pierda, porque lo que se aprende de los descartes también tiene valor.

## Checklist

- [ ] Se comprobó la integridad (SRM, eventos, solapamientos).
- [ ] Se revisaron todas las métricas barrera.
- [ ] La OEC se evaluó con su intervalo de confianza.
- [ ] Se comparó el efecto con el MDE.
- [ ] Se revisó la estabilidad en el tiempo y entre nuevos y recurrentes.
- [ ] La decisión sigue la matriz acordada.
- [ ] El mensaje incluye riesgo, explicación y plan con fecha.
- [ ] El experimento quedó documentado.

:::callout[Idea clave]{type="key"}
Audita antes de decidir: integridad, barreras, métrica principal con su intervalo y estabilidad. Bloquear un lanzamiento engañoso, explicando el riesgo y con un plan para repetir, también crea valor.
:::
