---
title: Eliminación de secretos estáticos, IAM mínimo y federación OIDC
slug: secretos-iam-y-federacion-oidc
objective: Auditar políticas IAM y configuraciones de CI para detectar secretos estáticos, comodines peligrosos y ausencia de condiciones de mínimo privilegio.
minutes: 50
---

## Situación real

Mónica entra como ingeniera de seguridad cloud en una empresa de logística. En su primera semana, una herramienta de escaneo de secretos encuentra 23 claves de acceso de AWS de larga duración: catorce guardadas como secretos en los repositorios para desplegar desde GitHub Actions, seis en variables de entorno de servidores y tres en el historial de Git de proyectos antiguos. La más antigua tiene cuatro años y pertenece a un usuario IAM con la política `AdministratorAccess`.

Al revisar las políticas, encuentra más: roles con `"Action": "*"` sobre `"Resource": "*"`, permisos `iam:PassRole` sin restricción y *workflows* con `permissions: write-all`. Cualquier persona que consiga una de esas claves, o que logre ejecutar código en el CI, controla la cuenta entera. Mónica necesita reducir ese riesgo sin bloquear a los equipos que despliegan varias veces al día.

## El concepto

**El problema de los secretos estáticos.** Una clave de larga duración es válida hasta que alguien la revoca, que a menudo es nunca. Se copia, se filtra en logs, acaba en un repositorio público o en el portátil de alguien que se va de la empresa. Cuantas más claves y más tiempo viven, mayor es la superficie de ataque.

**Federación OIDC.** En lugar de guardar claves, el proveedor de CI demuestra su identidad. GitHub Actions emite para cada ejecución un token OIDC firmado con *claims* como el repositorio, la rama o el entorno. AWS (o Azure, o Google Cloud) valida ese token contra un proveedor de identidad configurado y entrega **credenciales temporales** que caducan en una hora o menos. No hay nada que guardar ni rotar.

La seguridad depende de la **política de confianza** del rol. Debe exigir la audiencia correcta (`aud` igual a `sts.amazonaws.com`) y restringir el *claim* `sub` a lo que realmente debe desplegar:

| Valor de `sub` permitido | Quién puede asumir el rol |
|---|---|
| `repo:acme/pagos:environment:production` | Solo el entorno de producción de ese repositorio |
| `repo:acme/pagos:ref:refs/heads/main` | Cualquier *workflow* de ese repositorio en `main` |
| `repo:acme/*` | Cualquier repositorio de la organización, incluido uno recién creado |
| `*` o sin condición | Cualquier repositorio de GitHub del mundo |

**Mínimo privilegio en IAM.** Cada identidad recibe solo las acciones y recursos que necesita. Los comodines en acciones o recursos son una señal de alarma, y algunas acciones permiten **escalar privilegios** aunque parezcan inocentes: `iam:PassRole`, `iam:AttachRolePolicy`, `iam:PutRolePolicy` o `sts:AssumeRole` sin restricciones permiten conseguir más permisos de los asignados. Las **condiciones** (por ejemplo, `iam:PassedToService`) y los **límites de permisos** acotan lo que se puede hacer incluso con esas acciones.

**Permisos del token del CI.** En GitHub Actions, `permissions` controla lo que puede hacer el `GITHUB_TOKEN`. Lo seguro es declarar el mínimo en cada *workflow*: `contents: read` y, si se usa OIDC, `id-token: write`. Dejarlo sin declarar o con `write-all` da al código del *pipeline* capacidad de modificar el repositorio.

**Detección y prevención.** El escaneo de secretos con protección en el *push* bloquea la subida de claves antes de que lleguen al repositorio, y los secretos que deban existir (por ejemplo, contraseñas de bases de datos) viven en un gestor de secretos con rotación automática.

## Ejemplo trabajado

Mónica empieza por las 14 claves del CI. Crea en AWS el proveedor OIDC de GitHub y un rol por servicio y entorno. La política de confianza del rol de despliegue de pagos exige `aud` igual a `sts.amazonaws.com` y `sub` igual a `repo:acme/pagos:environment:production`, y el entorno `production` de GitHub requiere aprobación. El *workflow* declara `permissions: { contents: read, id-token: write }`. Tras migrar cada servicio, la clave antigua se desactiva, se observa una semana y se borra.

Después revisa las políticas. Sustituye `"Action": "*"` por las acciones que el despliegue usa realmente, obtenidas del análisis de accesos de los últimos 90 días, y limita los recursos a los ARN del servicio. Mantiene `iam:PassRole`, pero solo para el rol de tareas del servicio y con la condición `iam:PassedToService` igual a `ecs-tasks.amazonaws.com`.

Para que no vuelva a pasar, automatiza la auditoría: un paso del CI revisa las políticas y los *workflows* antes de fusionar y falla si encuentra comodines de administrador, acciones de escalada sin acotar, permisos amplios del token, un `sub` débil o un patrón de clave en las variables de entorno. Activa la protección contra subida de secretos en toda la organización. Tres meses después quedan cero claves de larga duración en el CI.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Claves de larga duración en secretos del CI | Una filtración da acceso indefinido | Federación OIDC con credenciales temporales |
| `sub` con comodín o sin condición | Cualquier repositorio puede asumir el rol | `sub` fijado a repositorio y entorno |
| `"Action": "*"` sobre `"Resource": "*"` | Control total de la cuenta | Acciones y recursos concretos |
| `iam:PassRole` sin condiciones | Escalada de privilegios | Recurso concreto y `iam:PassedToService` |
| `permissions` sin declarar o `write-all` | El código del CI puede modificar el repositorio | Mínimo explícito por *workflow* |

## Criterio profesional

El mejor secreto es el que no existe. Antes de preguntar cómo guardar o rotar una clave, pregunta si puedes sustituirla por una identidad federada con credenciales temporales. Para los secretos que queden, un gestor con rotación automática y acceso auditado.

Revisa la confianza tanto como los permisos. Un rol con permisos mínimos que cualquiera puede asumir es tan peligroso como uno con permisos excesivos. La condición sobre `sub` es la línea que separa «mi *pipeline* de producción» de «cualquier repositorio».

Haz que el mínimo privilegio sea automático. Nadie mantiene a mano cientos de políticas: análisis de accesos para recortar, auditoría en el CI para bloquear regresiones y excepciones documentadas con fecha de caducidad.

## Checklist

- [ ] El CI no guarda claves de larga duración: usa federación OIDC.
- [ ] Las políticas de confianza exigen `aud` y restringen `sub` a repositorio y entorno.
- [ ] Ninguna política combina comodines de acción y recurso.
- [ ] Las acciones de escalada están acotadas por recurso y condición.
- [ ] Los *workflows* declaran `permissions` mínimos y hay protección contra subida de secretos.

:::callout[Idea clave]{type="key"}
Sustituye las claves estáticas por identidades federadas con credenciales temporales, restringe en la confianza quién puede asumir cada rol, recorta los permisos a lo que se usa y automatiza la auditoría para que el mínimo privilegio no dependa de la memoria de nadie.
:::
