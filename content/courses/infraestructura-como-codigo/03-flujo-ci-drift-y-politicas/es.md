---
title: Flujo CI/CD, detección de drift y Policy-as-Code
slug: flujo-ci-drift-y-politicas
objective: Automatizar un flujo seguro de plan en PR y apply en rama protegida con OIDC, detección de drift y Policy-as-Code.
minutes: 45
---

## Plan en PR, apply en rama protegida

Ningún cambio en producción debería aplicarse desde un portátil. El patrón estándar separa **revisión** y **ejecución** en dos fases claras:

1. **Pull Request (`plan`):** el pipeline corre `fmt -check`, `validate`, genera un plan (`tofu plan -out=tfplan.bin`), exporta el JSON del plan (`tofu show -json tfplan.bin > tfplan.json`), evalúa reglas de **Policy-as-Code** y publica el resumen legible como comentario del PR para revisión humana.
2. **Fusión en `main` (`apply`):** tras aprobación obligatoria y protecciones de rama/entorno (`environment: production`), un job aislado aplica los cambios con `concurrency: { group: iac-prod, cancel-in-progress: false }`. Poner `cancel-in-progress: false` es crítico: cancelar un `apply` a mitad deja recursos a medias y bloqueos colgados.

## Credenciales efímeras con OIDC y separación de roles

Elimina claves estáticas `AWS_ACCESS_KEY_ID` de los secretos del repositorio. Con **OIDC** (por ejemplo, `id-token: write` en GitHub Actions hacia AWS STS `AssumeRoleWithWebIdentity`), cada ejecución obtiene credenciales temporales válidas solo unos minutos y ligadas al contexto exacto del workflow.

Separa siempre dos roles IAM distintos:
- **Rol de `plan` (PR):** permisos de solo lectura sobre recursos de AWS + acceso al bucket de estado para leer y adquirir `.tflock`. Jamás dispares este job en PRs de forks con `pull_request_target`.
- **Rol de `apply` (producción):** permisos acotados de escritura cuya política de confianza AWS restringe el claim `sub` a `repo:org/infra:ref:refs/heads/main` (o `environment:production`). Así, una rama de desarrollo comprometida nunca puede asumir el rol de despliegue.

```yaml
permissions:
  id-token: write
  contents: read
  pull-requests: write

concurrency:
  group: iac-prod-data
  cancel-in-progress: false
```

## Detección automatizada de drift

El **drift** aparece cuando la infraestructura real diverge de tu código o estado: un arreglo de urgencia en la consola de AWS, un cambio de un compañero fuera de Git o una actualización gestionada por el proveedor.

Programa un job de solo lectura (diario o cada pocas horas) que ejecute `tofu plan -detailed-exitcode`:
- Código `0`: sin cambios ni drift.
- Código `1`: error de sintaxis, red o credenciales.
- Código `2`: **drift detectado**; el job abre una alerta o incidencia.

Nunca ejecutes `apply` automáticamente al detectar drift: un cambio manual puede ser una mitigación activa de un incidente en producción. Primero confirma con el equipo si debes codificarlo en Git o revertirlo mediante PR.

## Policy-as-Code antes de aplicar

Combinar análisis estático y reglas sobre el **plan JSON** bloquea errores de seguridad y coste antes de tocar AWS:

| Capa de control | Momento | Qué detecta mejor | Ejemplo de herramienta |
|---|---|---|---|
| Análisis estático HCL | PR (pre-plan) | Malas prácticas obvias en código fuente | Trivy, Checkov |
| Policy-as-Code sobre `tfplan.json` | PR (post-plan) | Valores ya resueltos (módulos, variables, `delete` inesperados) | OPA / Conftest (Rego) |
| Guardrails en la nube | Tiempo de API | Límites inviolables aunque alguien evite CI | AWS SCPs / Permission Boundaries |

Con OPA/Conftest sobre `tfplan.json` puedes impedir que un PR abra el puerto 22 a `0.0.0.0/0`, cree bases de datos sin cifrado o destruya un `aws_db_instance` sin etiqueta de aprobación explícita.

:::callout[Un plan guardado puede contener secretos]{type="warning"}
Un archivo `tfplan.bin` o `tfplan.json` incluye valores sensibles resueltos y metadatos internos. Nunca imprimas el JSON completo en comentarios del PR ni subas artefactos sin cifrar; cifra el plan con OpenTofu (`encryption {}`) y aplica retención mínima.
:::
