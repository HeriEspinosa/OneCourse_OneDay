---
title: Respuesta a incidentes P1 y postmortems sin culpa
slug: incidentes-y-postmortems
objective: Conducir un incidente P1 en producción aplicando comando de incidentes, mitigación prioritaria, comunicación y postmortem sin culpa.
minutes: 50
---

## Situación real

Viernes, 18:10. Doce minutos después de desplegar una versión nueva del servicio de pagos, salta la alerta de quema rápida: el 3 % de los pagos devuelve error 503. En el canal general aparecen cinco ingenieros con cinco teorías distintas. Uno reinicia la base de datos sin avisar, otro empieza a revisar el código del último cambio y un tercero propone escalar a 40 réplicas. La dirección pregunta cada dos minutos cuándo estará resuelto y nadie responde, porque nadie sabe quién decide.

Esteban, responsable de fiabilidad, ha vivido esta escena otras veces. Al final el problema se resolvió, pero tardó 70 minutos, el reinicio de la base de datos empeoró la situación durante un rato y el informe posterior terminó señalando al desarrollador del cambio. Esteban quiere que el próximo incidente se gestione con orden y que el análisis sirva para que no se repita.

## El concepto

**Severidad.** Clasificar el incidente decide quién se moviliza y con qué urgencia. Un P1 (o SEV1) afecta a una función crítica para muchos usuarios, como cobrar o iniciar sesión; un P3 es una degradación menor que puede esperar al horario laboral. Declarar pronto no es exagerar: es más barato rebajar la severidad que llegar tarde.

**Roles del comando de incidentes.** Inspirado en los sistemas de emergencias, separa responsabilidades:

| Rol | Responsabilidad |
|---|---|
| **Incident Commander (IC)** | Coordina, decide y delega; no se pone a depurar |
| **Responsable de operaciones** | Dirige el trabajo técnico de diagnóstico y mitigación |
| **Responsable de comunicación** | Informa a clientes, soporte y dirección con una cadencia fija |
| **Escriba** | Registra la cronología, decisiones y acciones con su hora |

En incidentes pequeños una persona puede asumir varios roles, pero siempre debe estar claro quién es el IC. Todo el trabajo ocurre en un canal dedicado, no en el general.

**Mitigar antes que entender.** La prioridad es restaurar el servicio, no encontrar la causa raíz. Las mitigaciones habituales son reversibles y rápidas: revertir el último despliegue, apagar una *feature flag*, desviar tráfico a otra región, limitar la carga o aumentar capacidad. La causa se investiga con calma después, con los datos preservados.

**Comunicación con cadencia.** Actualizaciones breves y regulares, aunque no haya novedades: qué está afectado, qué se está haciendo y cuándo será la próxima actualización. En un P1, cada 15 minutos internamente y cada 30 en la página de estado. Nunca se promete una hora de resolución que no se conoce.

**Postmortem sin culpa.** Parte de que las personas actuaron razonablemente con la información que tenían, y busca los factores del sistema que permitieron el fallo. Incluye impacto, cronología, factores contribuyentes, lo que funcionó, lo que tuvo suerte y acciones con responsable y fecha. Se mide el tiempo hasta detectar (MTTD), hasta reconocer la alerta (MTTA) y hasta mitigar (MTTR).

## Ejemplo trabajado

En el siguiente incidente, Esteban aplica el proceso. A las 18:10 salta la alerta; a las 18:13 la guardia declara un P1, abre el canal `#inc-pagos` y asume el rol de IC. Asigna operaciones a Lidia, comunicación a Bruno y escriba a Ana, y pide que nadie toque producción sin anunciarlo en el canal.

A las 18:18, el panel muestra que los errores empiezan con el despliegue y que el pool de PostgreSQL está al 98 %. Lidia propone revertir: es reversible y rápido. El IC lo aprueba a las 18:19, la reversión termina a las 18:24 y a las 18:29 la tasa de error vuelve a la normalidad. Bruno publicó en la página de estado a las 18:20 y a las 18:35, sin prometer horas. El tiempo hasta mitigar fue de 19 minutos.

El impacto se calcula sin adjetivos: unas 1 500 peticiones de pago por minuto, durante 19 minutos, con el 3 % de errores, son 855 pagos fallidos. Con un SLO del 99,9 %, el presupuesto mensual es de 64 800 fallos, así que el incidente consumió un 1,3 %.

El postmortem se escribe en tres días y no busca culpables. Factores contribuyentes: la versión nueva subió el pool de cada uno de los 12 pods de 50 a 200 conexiones, 2 400 en total, por encima del máximo de la base de datos; el despliegue fue directo al 100 % del tráfico; la configuración no tenía validación automática. Acciones: despliegue canario con análisis automático del SLO (plataforma, dos semanas), un *pooler* de conexiones delante de PostgreSQL (datos, un mes) y una prueba en CI que compare el total de conexiones con el límite (pagos, una semana).

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Nadie al mando | Acciones contradictorias y tiempo perdido | Declarar un IC desde el primer minuto |
| Buscar la causa raíz antes de mitigar | Más minutos de impacto | Revertir o desactivar primero |
| Cambios en producción sin anunciarlos | Efectos que nadie puede atribuir | Toda acción se anuncia y se registra |
| Prometer una hora de resolución | Credibilidad perdida al incumplirla | Cadencia fija de actualizaciones |
| Postmortem que señala a una persona | Se oculta información la próxima vez | Análisis sin culpa centrado en el sistema |
| Acciones sin responsable ni fecha | El mismo incidente se repite | Cada acción con dueño y plazo |

## Criterio profesional

Ante la duda, declara el incidente y escala. El coste de movilizar a gente que luego no hace falta es pequeño comparado con el de reaccionar tarde. Y si eres IC, resiste la tentación de depurar: tu trabajo es que los demás puedan hacerlo bien.

Prefiere la mitigación reversible más simple, aunque no entiendas todavía la causa. Un *rollback* que se puede deshacer es mejor que un arreglo brillante que nadie ha probado bajo presión.

Juzga un postmortem por sus acciones, no por su redacción. Si las acciones no tienen responsable, fecha y seguimiento, el documento es una crónica, no un aprendizaje. Y protege la cultura sin culpa: el día que alguien tenga miedo de contar lo que hizo, perderás la información que necesitas.

## Checklist

- [ ] Existen niveles de severidad con criterios claros.
- [ ] Cada incidente tiene un IC, un canal dedicado y un escriba.
- [ ] Se mitiga antes de investigar la causa.
- [ ] Las comunicaciones tienen una cadencia fija y no prometen horas.
- [ ] El postmortem es sin culpa y sus acciones tienen dueño y fecha.

:::callout[Idea clave]{type="key"}
En un incidente, primero orden y después técnica: nombra un IC, mitiga con la acción reversible más simple, comunica con cadencia fija y cierra con un postmortem sin culpa cuyas acciones tengan responsable y fecha.
:::
