---
title: Doble vía de liderazgo técnico, RFCs e influencia sin autoridad
slug: rfcs-e-influencia-sin-autoridad
objective: Estructurar el reparto de responsabilidades entre Staff Engineer y Engineering Manager y conducir un RFC transversal sin autoridad jerárquica.
minutes: 50
---

## Situación real

Irene es Staff Engineer en Pagonet, una plataforma de pagos con 60 ingenieros repartidos en siete equipos. Cada equipo publica eventos a su manera y las integraciones se rompen cada pocas semanas. Irene propone un bus de eventos común, pero no tiene a nadie a su cargo. Su primer intento fue un documento de 15 páginas publicado sin aviso en el canal general: recibió 80 comentarios, dos equipos se opusieron por sorpresa y, tras un mes, nadie sabía quién debía decidir. Mientras tanto, el Engineering Manager de uno de los equipos empezó a decidir detalles de diseño que no le correspondían.

## El concepto

**La doble vía.** A partir del nivel sénior, la carrera se divide en dos caminos equivalentes en impacto y retribución: **contribución individual** (Staff y Principal Engineer) y **gestión** (Engineering Manager). Ninguno está «por debajo» del otro; trabajan como aliados junto a Producto.

| Dimensión | Staff / Principal Engineer | Engineering Manager |
|---|---|---|
| Responsabilidad principal | Dirección técnica transversal, estándares, arquitectura y problemas ambiguos | Personas, contratación, desempeño, salud del equipo y compromisos de entrega |
| Papel en decisiones técnicas | Propone soluciones, expone alternativas y alinea criterios entre equipos | Asegura un proceso claro, protege el tiempo de diseño y responde del resultado |
| Fuente de influencia | Credibilidad técnica, visión del sistema y buena escritura | Autoridad organizativa y relación con negocio |
| Fallo típico | Reasignar prioridades o evaluar a compañeros sin mandato | Dictar detalles de implementación o bloquear revisiones de código |

Will Larson describe varios arquetipos del rol Staff (líder técnico, arquitecto, solucionador, mano derecha). En todos, la palanca no es mandar, sino reducir la incertidumbre y multiplicar el impacto de varios equipos.

**RFC y documentos de diseño.** Para decisiones que afectan a varios equipos, las reuniones improvisadas premian a quien habla más alto y se olvidan pronto. Un **RFC** (*Request for Comments*) lleva el debate a la escritura antes de invertir meses. Un buen ciclo tiene cuatro fases:

1. **Hablar antes de publicar.** Conversaciones individuales con las dos o tres personas más afectadas para conocer sus restricciones.
2. **Borrador breve.** Contexto con datos, objetivos, **lo que no se pretende resolver**, al menos dos alternativas más la opción de no hacer nada, ventajas e inconvenientes, plan de migración y vuelta atrás, y preguntas abiertas.
3. **Revisión con plazo.** Normalmente de tres a cinco días laborables, separando objeciones que bloquean de preferencias. El rigor depende de si la decisión es reversible o no.
4. **Cierre con una sola persona que decide.** El modelo **DACI** (*Driver*, *Approver*, *Contributors*, *Informed*) se fija al principio. Al terminar el plazo, quien aprueba decide y lo documenta, y el equipo aplica **«discrepo y me comprometo»** (*disagree and commit*).

**RFC y ADR.** El RFC sirve para deliberar. Cuando se cierra, la decisión y sus condiciones de revisión se resumen en un **ADR** (*Architecture Decision Record*) dentro del repositorio.

**Influir sin autoridad.** Se trata de mostrar cómo la propuesta mejora métricas compartidas (fiabilidad, tiempo de entrega, experiencia de desarrollo) y de hacer que el camino recomendado sea el más fácil, con plantillas y «caminos dorados» (*golden paths*) listos para usar.

## Ejemplo trabajado

Irene rehace el proceso:

1. **Roles.** Con los Engineering Managers acuerda que la dirección técnica del bus es suya, y que cada manager decide la planificación y la capacidad de su equipo. El DACI queda así: Irene impulsa, la directora de ingeniería aprueba, los responsables técnicos de los siete equipos contribuyen y el resto de la empresa está informado.
2. **Antes de publicar.** Habla con los dos equipos que se opusieron. Uno necesita mantener el orden de los mensajes; el otro, no migrar antes de su cierre trimestral. Ambas restricciones entran en el borrador.
3. **Borrador de tres páginas.** Incluye tres alternativas (bus común, librería compartida, no hacer nada) y deja fuera expresamente la migración de los eventos históricos.
4. **Revisión de cinco días.** Hay 18 comentarios, dos de ellos bloqueantes, y ambos se resuelven.
5. **Cierre.** La directora aprueba, Irene escribe el ADR y publica una plantilla que permite a un equipo empezar a usar el bus en una tarde.

En dos trimestres, cinco de los siete equipos usan el bus y las roturas de integración bajan de una cada tres semanas a una por trimestre.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Publicar un RFC sorpresa | Provoca reacciones defensivas | Hablar antes con los afectados |
| Documentos de 15 páginas | Nadie los lee entero | Dos a cuatro páginas con lo que no se pretende |
| Exigir unanimidad | La decisión no se cierra nunca | Una persona que aprueba (DACI) |
| Escalar cualquier desacuerdo | Desgasta a la dirección | Escalar solo choques de prioridades |
| Manager que dicta el diseño | Invade el rol técnico | Respetar el reparto acordado |
| Decidir sin dejar registro | Se repiten los debates | ADR en el repositorio |

## Criterio profesional

Quien lidera sin autoridad formal deja claro desde el principio quién hace qué entre el rol técnico y el de gestión. Escucha antes de proponer y escribe documentos cortos, con alternativas y límites explícitos. Define quién decide antes de abrir el debate y pone plazo a la revisión. Hace fácil adoptar su propuesta con herramientas concretas. Y documenta cada decisión para que el siguiente equipo no tenga que volver a discutirla.

## Checklist

- [ ] El reparto entre el rol técnico y el de gestión está acordado.
- [ ] Se habló con los afectados antes de publicar.
- [ ] El RFC tiene objetivos y también lo que no pretende resolver.
- [ ] Hay al menos dos alternativas y la opción de no hacer nada.
- [ ] El DACI está definido desde el principio.
- [ ] La revisión tiene un plazo fijo.
- [ ] La decisión queda en un ADR.
- [ ] Hay una plantilla o camino fácil para adoptar la propuesta.

:::callout[Idea clave]{type="key"}
Sin autoridad formal, se influye con escritura clara, conversaciones previas y un proceso con plazo y una persona que decide. El RFC sirve para deliberar; el ADR, para recordar lo decidido.
:::
