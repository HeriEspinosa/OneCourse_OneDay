---
title: RBAC, ABAC y autorización en servidor
slug: rbac-abac-y-autorizacion
objective: Implementar un motor de autorización en servidor con denegación por defecto que combine RBAC, propiedad del recurso y atributos ABAC.
minutes: 50
---

## Situación real

Héctor es el responsable técnico de una aplicación SaaS de gestión de gastos que usan 300 empresas. Cada empresa es un *tenant* con empleados que crean informes de gastos, responsables que los aprueban y administradores. Los permisos se comprueban sobre todo en el *frontend*: si no tienes permiso, el botón no aparece. En el *backend*, cada endpoint hace sus propias comprobaciones, escritas a mano y distintas entre sí.

En un mes salen a la luz tres fallos. Un empleado aprobó su propio informe de 4 800 euros llamando directamente a la API. Un usuario de una empresa leyó informes de otra cambiando el identificador en la URL. Y un informe archivado tras una auditoría fue modificado después. Ninguno requería conocimientos avanzados: bastaba con no usar la interfaz.

## El concepto

**Autenticar no es autorizar.** La autenticación responde «¿quién eres?»; la autorización, «¿puedes hacer esto, sobre este recurso, ahora?». Que una petición traiga un token válido no dice nada sobre si puede leer *ese* informe. El fallo más frecuente en APIs, el acceso a objetos de otros por su identificador (BOLA o IDOR), es precisamente olvidar la segunda pregunta.

**Siempre en el servidor.** Ocultar un botón mejora la experiencia, pero no protege nada: cualquiera puede llamar a la API directamente. Cada endpoint debe comprobar la autorización en el servidor, para cada recurso concreto.

**Modelos de autorización.**

| Modelo | Decide según | Ejemplo |
|---|---|---|
| **RBAC** | El rol del usuario | Un responsable puede aprobar |
| **Propiedad o relación** | El vínculo entre usuario y recurso | Un empleado edita solo sus propios informes |
| **ABAC** | Atributos del usuario, del recurso y del contexto | Los informes confidenciales exigen MFA; aprobar exige red de confianza |

En la práctica se combinan: el rol da el permiso base, la propiedad lo restringe al recurso propio y los atributos añaden condiciones.

**Denegación por defecto y orden de evaluación.** La política empieza denegando todo y solo permite lo que una regla autoriza explícitamente. Las prohibiciones generales se evalúan primero, porque ninguna regla de rol debe saltárselas: aislamiento entre *tenants*, requisitos de MFA, restricciones de red e inmutabilidad de lo archivado. Después se aplica la matriz de roles y propiedad.

**Separación de funciones.** Quien crea algo no debe poder aprobarlo. Es un control clásico contra fraudes y errores, y se expresa como una regla explícita: si el aprobador es el propietario, se deniega.

**Centralizar la decisión.** En lugar de dispersar comprobaciones por el código, una sola función o motor de políticas decide, y todos los endpoints la llaman. Herramientas como OPA, Cedar u OpenFGA permiten expresar la política aparte del código. Cada decisión devuelve un motivo (`tenant_mismatch`, `self_approval_denied`) que se registra para auditar y depurar.

## Ejemplo trabajado

Héctor crea una función `authorize(subject, action, resource, env)` y obliga a que todos los endpoints la llamen antes de leer o modificar un informe. La política evalúa en este orden:

1. Acción desconocida: se deniega.
2. *Tenant* distinto: se deniega, sea cual sea el rol.
3. Informe confidencial sin MFA verificado: se deniega.
4. Borrar o aprobar desde una red no confiable: se deniega.
5. Informe archivado: solo se permite leer.
6. Matriz de roles: el administrador puede todo; el responsable puede leer y aprobar, salvo sus propios informes; el editor puede leer y modificar solo los suyos; el lector solo ve los publicados. Cualquier otro rol, denegado.

Con esa política, los tres fallos desaparecen. El empleado que intenta aprobar su informe recibe `self_approval_denied`. El usuario que cambia el identificador recibe `tenant_mismatch` antes de que se evalúe nada más. El informe archivado devuelve `resource_archived` ante cualquier modificación.

Para no depender de la memoria, Héctor genera pruebas a partir de una tabla: 4 roles, 4 acciones, 3 estados, propietario o no, mismo *tenant* o no. Son 192 combinaciones, cada una con el resultado esperado. Cualquier cambio en la política que altere una celda rompe la prueba y obliga a revisarlo. Además, registra cada denegación con su motivo; en la primera semana, los logs revelan un *script* interno que intentaba leer informes de otro *tenant* por un error de configuración.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Autorizar solo en el *frontend* | Cualquiera llama a la API sin límites | Comprobación en servidor en cada endpoint |
| Comprobar el rol pero no el recurso | Acceso a objetos ajenos por ID | Verificar *tenant* y propiedad del recurso |
| Permitir por defecto | Las acciones nuevas quedan abiertas | Denegar por defecto |
| Reglas de rol antes que las prohibiciones generales | Un administrador cruza *tenants* | Evaluar primero aislamiento y restricciones |
| Lógica dispersa por los endpoints | Reglas inconsistentes y sin auditar | Un punto de decisión central con motivos |

## Criterio profesional

Trata la autorización como una política, no como un conjunto de `if` repartidos. Una política central, versionada y probada con una tabla de casos es más fácil de razonar, auditar y cambiar que decenas de comprobaciones distintas.

Empieza por lo que nunca debe ocurrir: cruzar *tenants*, modificar lo inmutable, aprobar lo propio. Esas reglas van primero y no admiten excepciones por rol. Después, concede permisos de forma explícita y mínima.

Haz visibles las decisiones. Un motivo de denegación en los logs convierte la autorización en algo depurable y auditable, y a menudo descubre errores o abusos que de otro modo pasarían desapercibidos.

## Checklist

- [ ] Todos los endpoints comprueban la autorización en el servidor.
- [ ] Cada acceso verifica el *tenant* y la relación con el recurso concreto.
- [ ] La política deniega por defecto y evalúa primero las prohibiciones generales.
- [ ] La separación de funciones impide aprobar lo propio.
- [ ] Las decisiones se registran con motivo y se prueban con una tabla de casos.

:::callout[Idea clave]{type="key"}
Autoriza siempre en el servidor y para cada recurso: deniega por defecto, evalúa primero lo que nunca debe ocurrir (otro *tenant*, sin MFA, lo archivado, aprobar lo propio) y después la matriz de roles y propiedad, desde un único punto de decisión que registra el motivo.
:::
