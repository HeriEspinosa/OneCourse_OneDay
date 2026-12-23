---
title: Modelado de amenazas con STRIDE y OWASP ASVS 5.0
slug: modelado-de-amenazas-y-owasp-asvs
objective: Modelar amenazas con STRIDE sobre cambios de arquitectura y mapear controles verificables al nivel adecuado de OWASP ASVS 5.0.
minutes: 50
---

## Situación real

Teresa es la responsable de seguridad de aplicaciones en una fintech. El equipo de producto ha construido en seis semanas una función nueva: «pago con enlace». Un comercio genera un enlace, el cliente paga, la pasarela del banco socio confirma el pago con un *webhook* y el sistema genera un recibo en PDF a partir de una URL con la plantilla del comercio. Una semana antes del lanzamiento, el pentest externo encuentra catorce problemas, tres de ellos críticos: el *webhook* acepta peticiones sin firma, el generador de PDF puede leer el servicio de metadatos de la nube y cualquiera puede ver el enlace de otro comercio cambiando un identificador.

Corregirlo retrasa el lanzamiento un mes. Teresa sabe que no se trata de un equipo descuidado: nadie se preguntó qué podía salir mal mientras se diseñaba. Quiere que la seguridad entre en la conversación cuando dibujar una flecha cuesta cinco minutos, no cuando cambiarla cuesta un mes.

## El concepto

**Modelado de amenazas.** Es un análisis estructurado del diseño que responde cuatro preguntas: ¿en qué estamos trabajando?, ¿qué puede salir mal?, ¿qué vamos a hacer al respecto? y ¿lo hicimos bien? Se apoya en un **diagrama de flujo de datos** con procesos, almacenes, flujos y, sobre todo, **fronteras de confianza**: los puntos donde los datos pasan de una zona controlada a otra que no lo está, como Internet, un socio externo o un servicio con otros permisos.

**STRIDE.** Es una lista de categorías para no olvidar tipos de amenaza. Cada una ataca una propiedad de seguridad:

| Amenaza | Propiedad violada | Ejemplo en el pago con enlace |
|---|---|---|
| **S**poofing (suplantación) | Autenticidad | Un atacante envía un *webhook* falso de «pago confirmado» |
| **T**ampering (manipulación) | Integridad | Se altera el importe en el enlace |
| **R**epudiation (repudio) | No repudio | Un comercio niega haber emitido un enlace y no hay registro |
| **I**nformation disclosure | Confidencialidad | El PDF lee credenciales del servicio de metadatos |
| **D**enial of service | Disponibilidad | Generación masiva de PDF pesados |
| **E**levation of privilege | Autorización | Un comercio ve enlaces de otros cambiando el ID |

**OWASP ASVS 5.0.** El *Application Security Verification Standard* traduce las amenazas en requisitos verificables. La versión 5.0, publicada en mayo de 2025, reorganiza los requisitos y mantiene tres niveles: **L1** es la base mínima para cualquier aplicación, **L2** es el nivel recomendado para la mayoría de aplicaciones que manejan datos sensibles o transacciones y **L3** se reserva para sistemas críticos, como banca, salud o infraestructuras. Cada requisito tiene un identificador versionado, de modo que puede citarse en una historia de usuario o en un informe de auditoría sin ambigüedad.

**Cuándo modelar.** No hace falta un taller de un día por cada cambio. Se modela al diseñar una función nueva, al cruzar una frontera de confianza nueva (un socio, una integración, un endpoint público) o al cambiar cómo se autentica o se almacena algo sensible. Para cambios pequeños, basta con revisar el diagrama existente en la revisión de diseño.

## Ejemplo trabajado

Para la siguiente función, un programa de devoluciones, Teresa propone una sesión de 90 minutos con la desarrolladora principal, la responsable de producto y un ingeniero de plataforma. Dibujan el diagrama: navegador del comercio, API de devoluciones, cola de procesamiento, *webhook* del banco socio, generador de comprobantes y base de datos. Marcan tres fronteras de confianza: Internet, el banco socio y el generador, que hace peticiones salientes.

Aplican STRIDE elemento por elemento y obtienen once amenazas. Las priorizan por impacto y probabilidad, y convierten las siete principales en requisitos con criterios de aceptación:

- **Suplantación del *webhook*:** firma HMAC con marca de tiempo y rechazo de mensajes con más de 5 minutos para evitar repeticiones.
- **Acceso a devoluciones ajenas:** comprobación de propiedad en cada consulta, con una prueba automática que intenta leer la devolución de otro comercio.
- **Lectura de metadatos desde el generador:** lista de dominios permitidos y bloqueo de rangos internos.
- **Repudio:** registro de auditoría inmutable de quién crea y aprueba cada devolución.
- **Abuso del endpoint:** límite de peticiones por comercio.

Como la aplicación mueve dinero, el objetivo es ASVS nivel 2 completo, con algunos requisitos de nivel 3 en autenticación. Cada requisito queda enlazado en el *backlog* con su identificador de ASVS y su prueba. El pentest de la función nueva encuentra dos problemas menores, y el lanzamiento sale en fecha.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Dejar la seguridad para el pentest final | Rediseños caros a última hora | Modelar al diseñar, cuando cambiar es barato |
| Modelar sin fronteras de confianza | Se pasan por alto las entradas no fiables | Marcar dónde cambia el nivel de confianza |
| Listas de amenazas sin acciones | Un documento que nadie aplica | Cada amenaza priorizada se convierte en requisito y prueba |
| Exigir L3 a todo | Esfuerzo desproporcionado y abandono | Elegir el nivel según el riesgo del sistema |
| Taller enorme una vez al año | El modelo queda obsoleto | Revisiones ligeras en cada cambio relevante |

## Criterio profesional

El modelado de amenazas es una conversación de diseño, no un trámite de seguridad. Su valor está en que el equipo que construye el sistema piense como un atacante mientras todavía puede cambiar el diseño. Por eso funciona mejor con desarrolladores, producto y plataforma en la misma sala que con un experto que trabaja solo.

Mide el resultado por los requisitos que genera y las pruebas que los verifican. ASVS aporta el lenguaje común para que «seguro» deje de ser una opinión y se convierta en una lista de controles comprobables al nivel que justifica el riesgo.

Empieza pequeño: un diagrama, STRIDE y una hora. Un modelo imperfecto hecho a tiempo vale más que uno perfecto que llega después del lanzamiento.

## Checklist

- [ ] Las funciones nuevas tienen un diagrama de flujo de datos con fronteras de confianza.
- [ ] STRIDE se aplica a cada elemento que cruza una frontera.
- [ ] Las amenazas se priorizan por impacto y probabilidad.
- [ ] Cada amenaza priorizada tiene un requisito ASVS y una prueba.
- [ ] El nivel de ASVS objetivo está justificado por el riesgo del sistema.

:::callout[Idea clave]{type="key"}
Pregunta qué puede salir mal mientras diseñas: dibuja las fronteras de confianza, recorre STRIDE elemento por elemento y convierte las amenazas prioritarias en requisitos de ASVS con pruebas, al nivel que justifica el riesgo.
:::
