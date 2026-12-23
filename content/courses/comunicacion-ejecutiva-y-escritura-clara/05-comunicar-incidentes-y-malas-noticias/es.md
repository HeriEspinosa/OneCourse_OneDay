---
title: Comunicar incidentes y malas noticias
slug: comunicar-incidentes-y-malas-noticias
objective: Redactar avisos de incidentes y malas noticias con rapidez, transparencia y un ritmo de actualizaciones fiable para clientes, dirección y equipo.
minutes: 50
---

## Situación real

Lorena es directora de tecnología en Nubeo, un SaaS de facturación para 3 000 empresas. Un martes a las 9:40, un despliegue corrompe las facturas emitidas durante dos horas por 180 clientes. El equipo decide «no decir nada hasta tener todos los datos». A las 13:00, los clientes ya lo comentan en redes sociales y el soporte recibe 400 llamadas sin guion. A las 16:00, el director general se entera por un cliente importante. Cuando por fin sale un comunicado, habla de «una incidencia puntual sin impacto relevante». Al día siguiente, tres clientes publican capturas de facturas duplicadas. El error técnico se arregló en cuatro horas; la confianza tardará meses en volver.

## El concepto

**Avisar pronto, aunque falten datos.** El silencio se llena con rumores. Un primer aviso breve y honesto («hemos detectado un problema, esto es lo que sabemos, próxima actualización a las 11:00») genera más confianza que un comunicado completo cuatro horas tarde.

**Estructura de cada actualización.**

| Bloque | Contenido | Ejemplo |
|---|---|---|
| Qué ocurre | Hecho observable, sin especular sobre la causa | Algunas facturas emitidas entre las 9:40 y las 11:50 tienen importes incorrectos |
| A quién afecta | Alcance conocido y lo que aún no se sabe | 180 clientes identificados; revisamos si hay más |
| Qué hacemos | Acciones en curso | Hemos detenido la emisión y estamos corrigiendo los importes |
| Qué debe hacer el cliente | Instrucción concreta, si la hay | No reenvíes esas facturas hasta nuestra confirmación |
| Próxima actualización | Hora concreta, y cumplirla | 12:30, aunque no haya novedades |

**Una sola fuente y un responsable.** Una persona coordina la comunicación (a menudo distinta de quien resuelve la parte técnica), hay una página de estado como fuente única y soporte recibe un guion actualizado.

**Audiencias distintas.** La dirección necesita impacto en el negocio, riesgos y decisiones pendientes; los clientes, qué les afecta y qué deben hacer; el equipo, qué se sabe y quién hace qué. Mismos hechos, distinto foco. Nunca debe enterarse la dirección por un cliente.

**Disculparse bien.** Una disculpa útil reconoce el impacto concreto, asume la responsabilidad sin culpar a terceros ni a personas del equipo y explica qué cambiará. Se evitan los eufemismos («incidencia puntual») y las promesas que no se pueden garantizar («no volverá a pasar»).

**Obligaciones legales.** Si hay datos personales afectados, el RGPD obliga a notificar a la autoridad de control en un plazo de 72 horas desde que se tiene conocimiento de la brecha, salvo que sea improbable que suponga un riesgo. La directiva NIS2 exige a las entidades sujetas una alerta temprana en 24 horas para incidentes significativos. El equipo legal participa desde el principio.

**Malas noticias hacia arriba.** Ante un retraso o un fallo propio, la regla es «sin sorpresas»: avisar en cuanto se sabe, con el impacto, la causa conocida y dos o tres opciones con una recomendación.

**Después: revisión sin culpables.** Un informe posterior (*postmortem*) explica la cronología, la causa, lo que funcionó y las acciones con responsable y fecha, sin buscar culpables individuales.

## Ejemplo trabajado

Dos meses después, otro despliegue falla. Esta vez, Nubeo aplica su plan:

- **9:55 (15 minutos después de detectarlo):** aviso en la página de estado y correo a los clientes afectados: qué ocurre, que han detenido la emisión, que no reenvíen las facturas y que la próxima actualización será a las 10:30.
- **10:00:** mensaje al director general con impacto estimado (120 clientes, 2 400 facturas), riesgo reputacional y la decisión pendiente: ¿compensar con un mes gratis?
- **10:05:** guion para soporte con las tres preguntas más probables y sus respuestas.
- **10:30 y 11:30:** actualizaciones puntuales, aunque solo una tenga novedades.
- **12:15:** resolución: facturas corregidas, qué debe hacer cada cliente y disculpa concreta. Legal confirma que no hay datos personales expuestos.
- **Una semana después:** revisión sin culpables publicada a los clientes con tres acciones: pruebas de importes antes del despliegue, despliegue gradual y alertas de anomalías.

El número de llamadas baja a 60 y dos clientes escriben para agradecer la transparencia.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Esperar a tener todos los datos | El rumor llega antes que tu mensaje | Avisar pronto con lo que se sabe |
| Minimizar con eufemismos | Cuando sale la verdad, se pierde la confianza | Describir el impacto real |
| Especular sobre la causa | Hay que rectificar en público | Contar hechos y decir lo que se investiga |
| No dar hora de la próxima actualización | Los clientes llaman sin parar | Fijar una hora y cumplirla |
| Que la dirección se entere por un cliente | Rompe la confianza interna | Avisar a la dirección en los primeros minutos |
| Culpar a un proveedor o a una persona | Parece que se esquiva la responsabilidad | Asumir la responsabilidad como empresa |
| Prometer que no volverá a pasar | Es imposible de garantizar | Explicar qué cambia para reducir el riesgo |

## Criterio profesional

Quien comunica bien en una crisis sabe que la forma de contar un problema puede dañar más que el problema. Avisa pronto, cuenta hechos y no especulaciones, y fija un ritmo de actualizaciones que cumple aunque no haya novedades. Adapta el mensaje a cada audiencia sin cambiar los hechos. Se disculpa de forma concreta, sin eufemismos ni culpables, e involucra a legal en cuanto puede haber datos personales afectados. Con las malas noticias propias aplica la misma regla: sin sorpresas, con opciones y una recomendación. Y cierra cada incidente con una revisión sin culpables, porque lo que la organización aprende vale más que encontrar a quién señalar.

## Checklist

- [ ] El primer aviso sale en minutos, aunque falten datos.
- [ ] Cada actualización dice qué ocurre, a quién afecta, qué hacemos, qué debe hacer el cliente y cuándo será la próxima.
- [ ] Hay una persona responsable de la comunicación y una fuente única.
- [ ] La dirección y soporte reciben información antes que el público.
- [ ] No especulo sobre la causa ni uso eufemismos.
- [ ] Legal revisa si hay obligaciones de notificación (RGPD, NIS2).
- [ ] La disculpa reconoce el impacto y explica qué cambiará.
- [ ] Publicamos una revisión sin culpables con acciones y responsables.

:::callout[Idea clave]{type="key"}
En un incidente, la confianza depende tanto de la comunicación como de la solución. Avisa pronto con hechos, fija la hora de la próxima actualización y cúmplela, adapta el foco a cada audiencia y cierra con una disculpa concreta y una revisión sin culpables.
:::
