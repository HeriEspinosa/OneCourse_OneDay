---
title: Identidad, cifrado y detección de amenazas en AWS
slug: identidad-y-seguridad
objective: Aplicar mínimo privilegio con IAM, credenciales temporales, cifrado con KMS y detección con GuardDuty y Security Hub.
minutes: 50
---

## Situación real

Daniela es responsable de seguridad en una tienda online de moda. Un domingo a las 7:00 recibe un correo automático de AWS: una clave de acceso de la cuenta de producción aparece en un repositorio público. Un desarrollador la había dejado en un archivo de configuración al publicar una librería de pruebas. La clave pertenece a un usuario IAM con la política `AdministratorAccess`, creado hace dos años para un script que ya nadie recuerda.

En los 40 minutos siguientes, alguien ha lanzado instancias de GPU en seis regiones para minar criptomonedas, y la factura estimada del día supera los 14 000 USD. Daniela tiene que contener el incidente, averiguar qué más se hizo con esa clave y, sobre todo, rediseñar la gestión de identidades para que una filtración así no pueda volver a dar acceso total a la cuenta.

## El concepto

AWS aplica el **modelo de responsabilidad compartida**: AWS protege la infraestructura física y los servicios; tú eres responsable de quién accede, con qué permisos, qué datos cifras y cómo detectas abusos.

**Identidades sin credenciales permanentes.** Las personas acceden con **IAM Identity Center**, federado con el proveedor de identidad de la empresa, con MFA y permisos asignados por conjuntos según su función. Las cargas de trabajo usan **roles**: perfiles de instancia en EC2, roles de tarea en ECS, roles de ejecución en Lambda y EKS Pod Identity en Kubernetes. Los pipelines usan OIDC. En ninguno de esos casos hay claves de acceso de larga duración. La cuenta raíz se protege con MFA, sin claves y solo para tareas excepcionales.

**Cómo se evalúa un permiso.** Una petición se permite solo si alguna política la autoriza y nada la deniega. Una **denegación explícita** gana siempre. Por encima de las políticas de identidad actúan las **SCP** de la organización y los **permission boundaries**, que fijan un techo de permisos aunque una política conceda más. **IAM Access Analyzer** detecta accesos externos, permisos no utilizados y genera políticas a partir de la actividad real registrada en CloudTrail.

**Cifrado y secretos.** **KMS** gestiona claves con las que los servicios aplican cifrado de sobre: los datos se cifran con una clave de datos que, a su vez, se cifra con la clave de KMS. Con claves gestionadas por el cliente controlas la política de la clave, la rotación y cada uso queda auditado. Los secretos de aplicación viven en **Secrets Manager**, con rotación automática, nunca en variables de entorno escritas en el código.

**Detección.** **CloudTrail** registra cada llamada a la API; un registro de organización centralizado e inmutable es la base de cualquier investigación. **GuardDuty** detecta comportamiento anómalo, como credenciales usadas desde ubicaciones inusuales o minería de criptomonedas. **Security Hub** agrega hallazgos y evalúa la configuración frente a estándares, y **AWS Config** registra el historial de configuración de cada recurso.

| Capa | Servicio | Pregunta que responde |
|---|---|---|
| Identidad humana | IAM Identity Center | ¿Quién eres y qué función tienes? |
| Identidad de cargas | Roles de IAM | ¿Qué puede hacer este proceso? |
| Límites | SCP y permission boundaries | ¿Qué no puede hacer nadie aquí? |
| Datos | KMS y Secrets Manager | ¿Quién puede leer esto? |
| Detección | CloudTrail, GuardDuty, Security Hub y Config | ¿Qué ha pasado y qué es anómalo? |

## Ejemplo trabajado

Daniela empieza por la contención. Desactiva la clave filtrada, añade al usuario una política de denegación explícita de todo y revoca las sesiones activas. Después busca en CloudTrail todas las llamadas hechas con ese identificador de clave: además de las instancias, el atacante creó un usuario IAM nuevo con sus propias claves y abrió un grupo de seguridad. Elimina ambos, termina las 38 instancias de las seis regiones y abre un caso con el soporte de AWS para revisar los cargos.

Con el incidente contenido, rediseña. Las personas pasan a IAM Identity Center con MFA y conjuntos de permisos por función. El script olvidado resulta ser una tarea nocturna que copiaba informes a S3: se convierte en una tarea de ECS con un rol que solo puede escribir en un prefijo de un bucket. Access Analyzer encuentra otros 11 usuarios IAM con claves sin uso en los últimos 90 días, que se eliminan.

Por último, añade guardrails en la organización: una SCP que deniega todas las regiones salvo las dos que usa la empresa (las instancias del atacante habrían fallado), y otra que impide crear usuarios IAM con claves de acceso en las cuentas de producción. Activa GuardDuty y Security Hub en todas las cuentas, con alertas de severidad alta al canal de guardia. En el siguiente simulacro, una clave de prueba publicada a propósito genera una alerta de GuardDuty en menos de 15 minutos y no puede usarse fuera de las regiones permitidas.

## Errores frecuentes y antipatrones

| Antipatrón | Riesgo | Alternativa profesional |
|---|---|---|
| Usuarios IAM con claves de larga duración | Una filtración da acceso permanente | Identity Center para personas y roles para cargas |
| `AdministratorAccess` para scripts y servicios | Un fallo en un componente compromete toda la cuenta | Políticas de mínimo privilegio generadas desde la actividad real |
| Cuenta raíz sin MFA o con claves | Control total de la cuenta si se filtra | MFA, sin claves y uso excepcional |
| Secretos en variables de entorno escritas en el código | Se filtran en repositorios y registros | Secrets Manager con rotación |
| CloudTrail desactivado o solo en una cuenta | No se puede investigar un incidente | Registro de organización centralizado e inmutable |
| Sin límites de región | Un atacante crea recursos donde nadie mira | SCP que deniegan regiones no usadas |

## Criterio profesional

Diseña asumiendo que alguna credencial se filtrará. La pregunta útil no es «¿cómo evito todas las filtraciones?», sino «¿cuánto daño puede hacer una credencial filtrada aquí y en cuánto tiempo lo detecto?». Credenciales temporales, permisos mínimos, límites de organización y detección automática reducen ambas respuestas.

Construye los permisos a partir de lo que cada identidad hace realmente, no de lo que podría llegar a necesitar. Access Analyzer y CloudTrail te dan esos datos; revísalos de forma periódica y elimina lo que no se usa.

Ensaya la respuesta. Un runbook de credencial filtrada, probado con claves de prueba, convierte un domingo de pánico en una secuencia de pasos conocidos: desactivar, investigar, eliminar lo creado y cerrar la vía de entrada.

## Checklist

- [ ] Las personas acceden con Identity Center y MFA; no hay usuarios IAM con claves para humanos.
- [ ] Las cargas de trabajo y los pipelines usan roles y credenciales temporales.
- [ ] La cuenta raíz tiene MFA y no tiene claves de acceso.
- [ ] CloudTrail de organización, GuardDuty y Security Hub están activos en todas las cuentas.
- [ ] Las SCP limitan las regiones y existe un runbook ensayado para credenciales filtradas.

:::callout[Idea clave]{type="key"}
Sustituye las claves permanentes por roles y credenciales temporales, concede solo los permisos que se usan, pon límites de organización con SCP y detecta abusos con CloudTrail, GuardDuty y Security Hub. Diseña asumiendo que alguna credencial se filtrará.
:::
