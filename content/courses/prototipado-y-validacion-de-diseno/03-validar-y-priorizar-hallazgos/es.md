---
title: Validación con usuarios, priorización y traducción a backlog
slug: validar-y-priorizar-hallazgos
objective: Priorizar hallazgos de validación por impacto y esfuerzo y negociar iteraciones accionables en el backlog con producto e ingeniería.
minutes: 50
---

## Situación real

Inés acaba de probar el nuevo proceso de compra de Cestia con seis clientes reales. Tiene 23 páginas de notas, 40 citas y la sensación de que «todo está mal». El lanzamiento es en diez días. El product manager pregunta qué hay que cambiar sí o sí, y la ingeniera de referencia teme que diseño pida rehacerlo todo. La última vez, el informe de hallazgos fue un documento de 30 páginas que nadie leyó, y diseño perdió credibilidad al etiquetar todo como «crítico». Inés quiere convertir las pruebas en decisiones.

## El concepto

**De las notas a la evidencia.** Las notas en bruto solo sirven si se convierten en hallazgos comparables. En cada hallazgo se separan tres capas:

- **Observación:** qué hizo la persona, dónde dudó, se equivocó o abandonó.
- **Causa de diseño:** qué elemento provocó el problema.
- **Gravedad:** impacto en la tarea × frecuencia × persistencia (si el usuario tropieza una vez o cada vez).

**Señal fuerte frente a señal débil.** Si cinco de seis participantes abandonan al ver el coste de envío en el último paso, es un bloqueo claro. Si una persona sugiere «añadir pago por transferencia» sin relación con la tarea, es una señal débil: se registra, pero no se prioriza.

**Matriz de impacto y esfuerzo.** No todos los hallazgos justifican retrasar un lanzamiento. Se clasifican con ingeniería, que estima el esfuerzo, y con producto, que pondera el riesgo de negocio:

| Cuadrante | Ejemplos | Decisión |
|---|---|---|
| Alto impacto, esfuerzo bajo o medio | Bloqueos de la compra, cobros duplicados, errores sin guía, fallos graves de accesibilidad | **Corregir antes de lanzar** |
| Alto impacto, esfuerzo alto | Cambios de arquitectura o integraciones nuevas | **Mitigar en el lanzamiento** y planificar una épica medible |
| Bajo impacto, esfuerzo bajo | Ajustes de textos, espaciado o foco | **Agrupar** si no desplazan a los bloqueos |
| Bajo impacto, esfuerzo alto | Pulido estético o peticiones aisladas | **Descartar o aparcar** en el registro de decisiones |

**Negociar con evidencia y opciones.** Tres errores destruyen la credibilidad de diseño: un informe largo sin vídeos ni tasas de error, llegar con rediseños cerrados sin consultar el esfuerzo y etiquetar cada detalle como máxima prioridad. La alternativa es presentar el hallazgo con datos y varias opciones de distinto coste.

- Negociación defensiva: «Los usuarios odiaron el proceso de compra; hay que retrasar el lanzamiento dos semanas».
- Negociación con evidencia: «Cinco de seis dudaron más de 40 segundos al ver el envío en el paso 3. Mostrar un envío estimado en el carrito lleva un día de frontend y cubre el riesgo inmediato; el cálculo exacto por código postal puede ir en el siguiente sprint».

**Del hallazgo a la historia de backlog.** Cada hallazgo priorizado entra con cuatro piezas:

1. **Evidencia enlazada:** un vídeo breve o la tasa de fallo.
2. **Hipótesis de mejora.**
3. **Criterios de aceptación verificables,** incluidos los casos borde.
4. **Métrica de control tras el lanzamiento.**

**Volver a validar.** Cuando se corrige un bloqueo, una revalidación rápida con tres a cinco usuarios confirma que el cambio elimina la fricción sin crear otra nueva. Cuesta menos que revertir en producción.

## Ejemplo trabajado

Inés convierte las notas en decisiones en una tarde.

1. **Síntesis.** De 40 citas salen 9 hallazgos. Cada uno tiene observación, causa y gravedad, y un vídeo de 30 segundos.
2. **Bloqueo principal.** Cinco de seis dudan más de 40 segundos al ver el coste de envío por primera vez en el paso 3, y dos abandonan. Gravedad alta.
3. **Matriz con el trío.**
   - *Corregir antes de lanzar:* el envío estimado en el carrito (un día de trabajo) y el botón «Pagar», que pierde el foco con teclado (medio día).
   - *Mitigar y planificar:* el cálculo exacto por código postal, que requiere integrar el servicio logístico. Se lanza con el estimado y se crea una épica.
   - *Agrupar:* dos ajustes de textos.
   - *Aparcar:* el pago por transferencia, que pidió una sola persona.
4. **Historias.** La del envío estimado incluye el vídeo, la hipótesis («ver el envío antes reduce el abandono en el pago»), los criterios de aceptación (con el caso de pedido gratuito por importe) y la métrica: la tasa de finalización de compra.
5. **Revalidación.** Tres días antes del lanzamiento, una prueba de 15 minutos con cuatro clientes sobre el entorno de preproducción: ninguno duda en el paso de pago.

El lanzamiento sale en fecha, con los dos bloqueos resueltos, y la finalización de compra sube del 61 % al 70 % en dos semanas.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Informe largo sin vídeos ni datos | Nadie lo lee | Hallazgos breves con evidencia |
| Mezclar bloqueos con sugerencias aisladas | Se dispersa el esfuerzo | Separar señal fuerte y débil |
| Todo es «crítico» | Se pierde credibilidad | Matriz de impacto y esfuerzo |
| Rediseños cerrados sin ingeniería | Esfuerzo mal estimado | Opciones de distinto coste |
| Historias sin criterios de aceptación | Ambigüedad en desarrollo | Evidencia, hipótesis, criterios y métrica |
| Lanzar sin revalidar el arreglo | Nuevos bloqueos en producción | Revalidación rápida |

## Criterio profesional

Quien valida con criterio convierte las notas en hallazgos con observación, causa y gravedad, y separa las señales fuertes de las débiles. Prioriza con ingeniería y producto según impacto y esfuerzo, negocia con evidencia y opciones de distinto coste y lleva al backlog historias verificables. Antes de lanzar, comprueba que el arreglo funciona.

## Checklist

- [ ] Cada hallazgo tiene observación, causa y gravedad.
- [ ] Hay evidencia enlazada, como un vídeo o una tasa.
- [ ] Las señales débiles están separadas.
- [ ] Los hallazgos están en la matriz de impacto y esfuerzo.
- [ ] Ingeniería ha estimado el esfuerzo.
- [ ] Cada bloqueo tiene opciones de distinto coste.
- [ ] Las historias tienen criterios de aceptación y métrica.
- [ ] Los arreglos críticos se han revalidado.

:::callout[Idea clave]{type="key"}
Convierte las notas en hallazgos con evidencia, prioriza por impacto y esfuerzo con el trío y negocia con opciones. Corrige los bloqueos antes de lanzar y revalida el arreglo.
:::
