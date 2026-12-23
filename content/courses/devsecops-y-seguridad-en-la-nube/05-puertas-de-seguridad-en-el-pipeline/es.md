---
title: Puertas de seguridad en el pipeline
slug: puertas-de-seguridad-en-el-pipeline
objective: Diseñar puertas de seguridad en CI que combinen SAST, SCA, secretos, IaC y DAST bloqueando solo hallazgos nuevos y con excepciones que caducan.
minutes: 50
---

## Situación real

Patricia lidera DevSecOps en una fintech con nueve equipos de desarrollo. Hace un año, la empresa compró herramientas de análisis estático, de dependencias, de secretos, de infraestructura como código y dinámico, y las conectó todas al *pipeline* con una regla simple: cualquier hallazgo rompe la *build*. El primer día aparecieron 2 140 hallazgos heredados. El 38 % de las *pull requests* fallaban por problemas que no había introducido nadie de ese equipo, y en tres meses seis equipos habían desactivado los pasos de seguridad «temporalmente».

La dirección pregunta por qué, con tantas herramientas, el último pentest volvió a encontrar una inyección SQL nueva y una clave en un repositorio. Patricia sabe que el problema no son las herramientas, sino cómo deciden qué bloquea y qué no.

## El concepto

**Qué analiza cada herramienta y dónde se ejecuta.**

| Análisis | Qué detecta | Momento habitual |
|---|---|---|
| **Secretos** | Claves y tokens en el código | *Pre-commit*, *push* y PR |
| **SAST** | Patrones inseguros en el código propio | PR |
| **SCA** | Dependencias con vulnerabilidades o licencias problemáticas | PR y a diario sobre lo desplegado |
| **IaC** | Configuraciones inseguras en Terraform, Kubernetes o Dockerfile | PR |
| **Contenedores** | Vulnerabilidades en imágenes | *Build* y registro |
| **DAST** | Fallos visibles con la aplicación en ejecución | Entorno de pruebas, antes de producción |

Cuanto antes se detecta un problema, más barato es corregirlo, pero cada paso añade tiempo y ruido. Por eso las comprobaciones rápidas van en la PR y las lentas, como DAST, en etapas posteriores o de forma programada.

**Bloquear lo nuevo, gestionar lo heredado.** La regla más importante de una puerta útil es distinguir los hallazgos que **introduce este cambio** de los que ya existían. La PR se bloquea por lo nuevo que supere el umbral; la deuda heredada se gestiona con un plan propio, con responsables y plazos. Así nadie paga en su PR la deuda de otros, y la deuda deja de crecer.

**Qué bloquea siempre.** Algunas categorías no admiten umbral:

- **Secretos:** un secreto expuesto se revoca y se rota; no se acepta como riesgo.
- **Vulnerabilidades en KEV:** ya se están explotando.
- **Hallazgos nuevos críticos o altos** según la política del equipo.

**Excepciones con caducidad.** A veces un hallazgo es un falso positivo o no tiene arreglo todavía. Una excepción válida tiene un responsable que la aprueba, una justificación y una **fecha de caducidad**; al vencer, el hallazgo vuelve a contar. Las excepciones sin caducidad se convierten en deuda invisible.

**Política como código.** Las reglas de la puerta se versionan como código (por ejemplo, con OPA/Conftest o Kyverno para infraestructura), se revisan en PR y se aplican igual en todos los repositorios.

## Ejemplo trabajado

Patricia redefine la puerta en tres partes. Primero, la política: bloquear secretos, cualquier vulnerabilidad en KEV y los hallazgos nuevos de severidad crítica o alta. Todo lo demás se publica como aviso en la PR, sin bloquear.

Segundo, la línea base. Toma una instantánea de los 2 140 hallazgos heredados, los cruza con KEV y EPSS y reparte por equipo los 46 que de verdad importan, con 30 días de plazo. El resto entra en el ciclo normal de mantenimiento.

Tercero, las excepciones: se registran en un fichero versionado con el identificador del hallazgo, quien la aprueba y una caducidad máxima de 90 días. Los secretos quedan fuera: no se pueden exceptuar. Cada lunes, un informe lista las excepciones vencidas.

Para comprobarlo, simula una PR que añade una inyección SQL (crítica, nueva) y toca un fichero con una dependencia vulnerable heredada de severidad alta: la puerta bloquea por la inyección y solo avisa por la dependencia. Otra PR con una excepción aprobada hasta enero para una dependencia en KEV pasa, y una tercera con una excepción vencida en diciembre vuelve a bloquear.

Tres meses después, solo el 4 % de las PR fallan por seguridad y casi siempre por algo que el propio cambio introdujo. Los seis equipos han reactivado los pasos, la deuda heredada ha bajado a la mitad y el siguiente pentest no encuentra secretos ni inyecciones nuevas.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Bloquear por cualquier hallazgo | Equipos que desactivan la seguridad | Bloquear lo nuevo por encima del umbral |
| Herramientas que solo informan | Informes que nadie lee | Puerta con reglas claras |
| Excepciones sin caducidad ni responsable | Deuda invisible y permanente | Aprobación, justificación y fecha de vencimiento |
| Aceptar un secreto como riesgo | Credencial válida en manos de cualquiera | Revocar y rotar siempre |
| DAST completo en cada PR | *Pipelines* lentos y abandonados | Pruebas lentas en etapas posteriores o programadas |

## Criterio profesional

Una puerta de seguridad es un producto para desarrolladores. Si es lenta, ruidosa o injusta, la esquivarán; si es rápida, precisa y explica cómo corregir, la adoptarán. Mide su salud: porcentaje de PR bloqueadas, tasa de falsos positivos y tiempo hasta corregir.

Separa la prevención de la deuda. La PR evita que entren problemas nuevos; un plan con prioridades y plazos reduce los existentes. Mezclar ambas cosas en el mismo bloqueo paraliza a todos sin mejorar nada.

Trata las excepciones como decisiones de riesgo con nombre y fecha. Permitir excepciones no debilita la puerta; lo que la debilita es que sean anónimas o eternas.

## Checklist

- [ ] Cada tipo de análisis se ejecuta en la etapa adecuada a su velocidad.
- [ ] La puerta distingue hallazgos nuevos de heredados.
- [ ] Secretos, KEV y nuevos críticos o altos bloquean siempre.
- [ ] Las excepciones tienen responsable, justificación y caducidad.
- [ ] La política de la puerta se versiona y se revisa como código.

:::callout[Idea clave]{type="key"}
Una puerta útil bloquea solo lo que importa y lo que introduce el cambio: secretos, vulnerabilidades en KEV y hallazgos nuevos graves; gestiona la deuda heredada con un plan aparte y trata cada excepción como una decisión con responsable y fecha de caducidad.
:::
