---
title: Priorización de vulnerabilidades con EPSS v4 y respuesta ante incidentes
slug: priorizacion-epss-y-respuesta-a-incidentes
objective: Priorizar vulnerabilidades combinando CVSS, EPSS v4 y CISA KEV para dirigir la contención, rotación de credenciales y comunicación de un incidente.
minutes: 50
---

## Situación real

Ignacio coordina la gestión de vulnerabilidades de una fintech. El escáner reporta 1 240 hallazgos abiertos, 312 de ellos con CVSS alto o crítico. El equipo los corrige por orden de puntuación, a un ritmo de unos 40 por semana: a ese paso, tardaría dos meses solo en los críticos, y entretanto aparecen nuevos. Mientras tanto, una vulnerabilidad con CVSS 7,5 en la librería de procesamiento de imágenes del servicio público de subida de documentos espera turno en el puesto 180 de la lista.

Esa vulnerabilidad lleva tres semanas en el catálogo de vulnerabilidades explotadas de CISA. Un jueves, GuardDuty alerta de llamadas a la API de AWS desde una IP desconocida con las credenciales del rol del servicio de subidas. Ignacio tiene que contener el incidente y, después, cambiar la forma de priorizar.

## El concepto

**Tres señales distintas.** Cada fuente responde una pregunta diferente:

| Señal | Pregunta que responde | Escala |
|---|---|---|
| **CVSS** | ¿Qué gravedad tiene si se explota? | 0 a 10 |
| **EPSS v4** | ¿Qué probabilidad hay de que se explote en los próximos 30 días? | 0 a 1, actualizada a diario |
| **CISA KEV** | ¿Hay evidencia de que ya se está explotando? | Sí o no |

CVSS mide el impacto técnico, no el riesgo real: la mayoría de vulnerabilidades críticas nunca se llegan a explotar. EPSS, mantenido por FIRST, estima la probabilidad de explotación con datos de actividad real; su cuarta versión se publicó el 17 de marzo de 2025. El catálogo KEV de CISA lista vulnerabilidades con explotación confirmada, y es la señal más fuerte de todas.

**Contexto del activo.** La misma vulnerabilidad no pesa igual en todas partes. Importa si el activo está expuesto a Internet, si el código vulnerable es alcanzable desde una entrada, qué datos maneja y qué permisos tiene su identidad.

**Niveles de prioridad.** Una política razonable combina las señales:

1. En KEV y en un activo expuesto: corregir o mitigar en 24–72 horas.
2. EPSS alto (por ejemplo, por encima de 0,1) en activos expuestos o críticos: en una semana.
3. CVSS alto sin evidencia de explotación: en el plazo habitual, por ejemplo 30 días.
4. El resto: en el ciclo normal de actualización de dependencias.

**Respuesta a incidentes.** La revisión 3 de la guía NIST SP 800-61, de abril de 2025, integra la respuesta en las funciones del marco CSF 2.0: gobernar, identificar, proteger, detectar, responder y recuperar. En la práctica, ante un incidente en la nube:

- **Contener preservando evidencias:** aislar con un grupo de seguridad sin reglas, revocar sesiones, hacer *snapshots* de discos antes de terminar nada.
- **Rotar credenciales:** todas las que pudo ver el atacante, no solo la que se sabe usada.
- **Investigar el alcance:** CloudTrail, logs de acceso, qué datos se leyeron.
- **Comunicar con plazos:** el RGPD exige notificar una brecha de datos personales a la autoridad en un máximo de 72 horas; la Ley de Ciberresiliencia exige a los fabricantes una alerta temprana en 24 horas sobre vulnerabilidades explotadas en sus productos.

## Ejemplo trabajado

Primero, el incidente. Ignacio declara un P1 y asume la coordinación. El servicio de subidas se aísla con un grupo de seguridad sin reglas, se revocan las sesiones activas del rol con una política de denegación condicionada a la fecha de emisión y se toman *snapshots* de los volúmenes para el análisis forense. CloudTrail muestra que el atacante listó buckets y descargó 2 300 documentos de identidad de un bucket al que el rol tenía acceso por un permiso heredado. El equipo rota también las credenciales de base de datos que estaban en variables de entorno del contenedor. Legal notifica a la autoridad de protección de datos dentro de las 72 horas, y comunicación prepara el aviso a los clientes afectados.

Después, la priorización. Ignacio cruza los 1 240 hallazgos con KEV, EPSS y el inventario de activos:

- 4 hallazgos están en KEV, 3 de ellos en servicios expuestos a Internet.
- 11 tienen EPSS por encima de 0,1 en activos expuestos o críticos.
- De los 312 con CVSS alto, 260 están en código no alcanzable o en servicios internos sin datos sensibles.

En lugar de 312 urgencias, el equipo tiene 15 tareas para esta semana, con plazos de 72 horas para las de KEV. El resto entra en el ciclo de 30 días o en las actualizaciones automáticas de dependencias. El tablero se recalcula cada día, porque EPSS y KEV cambian. En el postmortem se añade una acción: revisar los permisos heredados de los roles de servicios públicos, porque el impacto lo decidió la identidad más que la vulnerabilidad.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Priorizar solo por CVSS | Vulnerabilidades explotadas esperan turno | Combinar KEV, EPSS y contexto |
| Ignorar la exposición del activo | Mismo esfuerzo en servicios internos y públicos | Inventario con exposición y criticidad |
| Terminar instancias comprometidas al instante | Se pierden evidencias | Aislar y hacer *snapshots* primero |
| Rotar solo la credencial conocida | El atacante conserva otros accesos | Rotar todo lo que pudo ver |
| Notificar tarde | Sanciones y pérdida de confianza | Conocer los plazos legales antes del incidente |

## Criterio profesional

La lista de vulnerabilidades nunca llegará a cero, y no hace falta. El objetivo es reducir el riesgo real lo antes posible: primero lo que ya se explota, después lo probable en lo expuesto y, por último, lo grave pero improbable. Explica a la dirección el cambio de métrica: no «cuántos hallazgos cerramos», sino «cuánto tardamos en corregir lo que se está explotando».

En un incidente, contén sin destruir. Las evidencias que borras en el primer minuto son las que necesitarás para saber qué se llevó el atacante y a quién debes avisar.

Recuerda que la identidad decide el radio de impacto. Una vulnerabilidad en un servicio con permisos mínimos es un problema; la misma vulnerabilidad en un servicio con acceso a todos los buckets es una brecha.

## Checklist

- [ ] Los hallazgos se cruzan a diario con KEV y EPSS.
- [ ] El inventario indica exposición, criticidad y datos de cada activo.
- [ ] Hay plazos de corrección por nivel de prioridad.
- [ ] El procedimiento de contención preserva evidencias antes de destruir.
- [ ] Los plazos legales de notificación están documentados y asignados.

:::callout[Idea clave]{type="key"}
Prioriza por riesgo real: primero lo que está en KEV, después lo probable según EPSS en activos expuestos y, al final, lo grave pero improbable; y ante un incidente, contén preservando evidencias, rota todo lo expuesto y notifica dentro de los plazos legales.
:::
