---
title: Flujo CI/CD, detección de drift y Policy-as-Code
slug: flujo-ci-drift-y-politicas
objective: Automatizar un flujo seguro de plan en PR y apply en rama protegida con OIDC, detección de drift y Policy-as-Code.
minutes: 50
---

## Situación real

Samuel coordina la infraestructura del SaaS de pagos y repasa el último trimestre con preocupación. El pipeline usa una clave de acceso de AWS con permisos de administrador guardada como secreto del repositorio desde hace tres años. Cualquier rama puede ejecutar `apply`. Durante un incidente, alguien abrió en la consola una regla en un grupo de seguridad para depurar; dos días después, un `apply` rutinario la eliminó sin que nadie lo notara y el incidente volvió.

El golpe final llega en una revisión: una PR aprobada con prisa abría el puerto 22 a `0.0.0.0/0` en el bastión de producción, y estuvo así nueve días. Samuel necesita un flujo en el que ningún cambio llegue a producción sin plan revisado, sin credenciales permanentes y sin reglas automáticas que frenen los errores conocidos antes de que alguien los apruebe.

## El concepto

**Plan en PR, apply en rama protegida.** Ningún cambio de producción se aplica desde un portátil. El flujo estándar separa revisión y ejecución:

1. **Pull request (`plan`):** el pipeline ejecuta `fmt -check`, `validate` y análisis estático, genera el plan (`tofu plan -out=tfplan.bin`), lo exporta a JSON (`tofu show -json tfplan.bin`), evalúa las políticas y publica un resumen legible en la PR.
2. **Fusión en `main` (`apply`):** tras la aprobación obligatoria y las protecciones del entorno, un job aislado aplica **el plan revisado**. El grupo de concurrencia debe tener `cancel-in-progress: false`: cancelar un `apply` a medias deja recursos a medio crear y bloqueos colgados.

**Credenciales efímeras con OIDC.** En lugar de claves estáticas, el workflow obtiene un token OIDC (`id-token: write`) y lo cambia en AWS STS por credenciales temporales válidas unos minutos. Se separan dos roles: el de **`plan`**, de solo lectura más acceso al estado y al bloqueo, y el de **`apply`**, con escritura acotada y una política de confianza que limita el claim `sub` a `repo:org/infra:ref:refs/heads/main` o al entorno `production`. Una rama comprometida nunca puede asumir el rol de despliegue.

**Detección de drift.** El *drift* aparece cuando la infraestructura real diverge del código: un cambio de urgencia en la consola, una modificación fuera de Git o una actualización del proveedor. Un job programado de solo lectura ejecuta `tofu plan -detailed-exitcode`: `0` significa sin cambios, `1` error y `2` drift detectado, que abre una alerta. Nunca se aplica automáticamente, porque el cambio manual puede ser una mitigación activa.

**Policy-as-Code.** Las reglas se evalúan en capas:

| Capa | Momento | Qué detecta | Herramientas |
|---|---|---|---|
| Análisis estático del HCL | PR, antes del plan | Malas prácticas visibles en el código | Trivy, Checkov |
| Políticas sobre `tfplan.json` | PR, después del plan | Valores ya resueltos, borrados inesperados | OPA/Conftest |
| Guardrails de la nube | En la API | Límites que nadie puede saltarse, ni fuera de CI | SCP, permission boundaries |

## Ejemplo trabajado

Samuel empieza por las credenciales. Crea un proveedor OIDC en cada cuenta de AWS y dos roles por entorno. La política de confianza del rol de `apply` en producción exige `sub = repo:acme/infra:environment:production`. Después elimina la clave estática del repositorio y la desactiva en IAM; el último uso registrado confirma que nadie más dependía de ella.

```yaml
permissions:
  id-token: write
  contents: read
  pull-requests: write

concurrency:
  group: iac-prod-data
  cancel-in-progress: false
```

El job de PR tarda unos tres minutos: validación, Trivy, plan, conversión a JSON y Conftest. Samuel escribe tres políticas iniciales en Rego: bloquear ingresos desde `0.0.0.0/0` a los puertos 22 y 3389, exigir cifrado en bases de datos y volúmenes, y bloquear cualquier borrado o reemplazo de `aws_db_instance` salvo que la PR tenga la etiqueta `approved-destroy`. Cuando alguien vuelve a proponer abrir el puerto 22, la PR falla con un mensaje claro antes de llegar al revisor.

Por último, programa la detección de drift cada seis horas. En la primera semana encuentra cuatro diferencias: dos mitigaciones legítimas que se codifican en Git mediante PR y dos cambios olvidados que se revierten. Ningún `apply` vuelve a borrar en silencio un arreglo de urgencia.

## Errores frecuentes y antipatrones

| Antipatrón | Riesgo | Alternativa profesional |
|---|---|---|
| Claves de acceso estáticas en los secretos del repositorio | Una filtración da acceso permanente a la nube | OIDC con credenciales temporales |
| Un solo rol con permisos de escritura para todo | Una PR maliciosa puede modificar producción | Roles separados de `plan` y `apply` con confianza acotada |
| `cancel-in-progress: true` en el job de `apply` | Recursos a medias y estado bloqueado | Concurrencia serializada sin cancelación |
| Aplicar automáticamente al detectar drift | Se borra una mitigación activa de un incidente | Alertar, investigar y resolver mediante PR |
| Publicar el plan JSON completo en la PR | Exposición de valores sensibles resueltos | Resumen legible y artefactos cifrados con retención corta |
| Confiar solo en la revisión humana | Los errores conocidos pasan con prisa o cansancio | Políticas automáticas sobre el plan |

## Criterio profesional

El objetivo del flujo es que lo correcto sea también lo más fácil. Si aplicar desde un portátil es más rápido que abrir una PR, la gente lo hará en el peor momento. Invierte en que el pipeline sea rápido y sus mensajes claros.

Diseña las credenciales pensando en qué ocurre si se filtran: con OIDC y roles acotados, una filtración vale minutos y solo para un contexto concreto. Combina las capas de control: el análisis estático es barato y temprano, las políticas sobre el plan ven valores reales y los guardrails de la nube protegen incluso de quien salte el pipeline.

Trata el drift como información, no como un error que corregir a ciegas. Cada diferencia tiene una historia, y la decisión de codificarla o revertirla debe quedar registrada en una PR.

## Checklist

- [ ] Ningún cambio de producción se aplica fuera del pipeline.
- [ ] El pipeline usa OIDC y roles separados para `plan` y `apply`.
- [ ] El job de `apply` aplica el plan revisado y nunca se cancela a medias.
- [ ] Hay detección de drift programada que alerta, sin aplicar cambios.
- [ ] Las políticas sobre el plan bloquean puertos abiertos, datos sin cifrar y borrados no aprobados.

:::callout[Idea clave]{type="key"}
Plan revisado en la PR, apply serializado en rama protegida, credenciales OIDC de minutos, políticas automáticas sobre el plan y drift detectado pero nunca corregido a ciegas: así ningún cambio llega a producción sin control.
:::
