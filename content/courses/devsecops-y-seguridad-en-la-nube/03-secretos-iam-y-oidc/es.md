---
title: Eliminación de secretos estáticos, IAM mínimo y federación OIDC
slug: secretos-iam-y-federacion-oidc
objective: Auditar políticas IAM y configuraciones de CI para detectar secretos estáticos, comodines peligrosos y ausencia de condiciones de mínimo privilegio.
minutes: 45
---

## Por qué fallan las credenciales cloud estáticas

Almacenar llaves IAM de larga duración (`AKIA...`) en secretos de CI o archivos `.env` convierte cualquier fuga puntual en control persistente de tu cuenta en la nube. Esas llaves no caducan solas, suelen duplicarse entre entornos y rompen la trazabilidad porque varios pipelines comparten el mismo usuario técnico.

## Federación de identidades con OIDC en CI/CD

Con **Workload Identity Federation (OIDC)** el pipeline nunca guarda credenciales cloud. Cuando el job declara `permissions: id-token: write`, GitHub Actions emite un JWT firmado de corta duración con claims verificables (`iss`, `aud` y `sub`). El servicio de tokens de la nube (AWS STS, GCP Workload Identity o Azure Federated Credentials) valida la firma contra el proveedor OIDC y entrega credenciales temporales de 15 a 60 minutos.

| Dimensión | Llave IAM estática en CI | Federación OIDC con rol temporal |
|---|---|---|
| **Vigencia** | Indefinida hasta rotación manual | Minutos (15–60 min), expiración automática |
| **Exposición en secretos** | Requiere guardar clave privada en CI | Cero secretos cloud almacenados |
| **Alcance del despliegue** | Cualquier workflow con acceso al secreto | Restringido al claim `sub` (repo + rama o entorno) |
| **Auditoría** | Usuario técnico genérico | Sesión vinculada al repositorio, commit y workflow |

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": { "Federated": "arn:aws:iam::123456789012:oidc-provider/token.actions.githubusercontent.com" },
      "Action": "sts:AssumeRoleWithWebIdentity",
      "Condition": {
        "StringEquals": {
          "token.actions.githubusercontent.com:aud": "sts.amazonaws.com",
          "token.actions.githubusercontent.com:sub": "repo:acme/payments:environment:production"
        }
      }
    }
  ]
}
```

## Mínimo privilegio auditable en políticas IAM

El principio de mínimo privilegio debe verificarse como código en cada Pull Request antes de llegar a producción. Cuatro patrones concentran la mayoría de compromisos en cuentas cloud:

- **Comodines totales (`Action: "*"` + `Resource: "*"` en `Allow`):** otorgan control administrativo absoluto sobre la cuenta.
- **Acciones de escalado de privilegios sin acotar:** permisos como `iam:*`, `iam:PassRole`, `iam:AttachRolePolicy`, `iam:PutRolePolicy` o `sts:AssumeRole` sobre `Resource: "*"` o sin bloque `Condition` permiten a un atacante crearse un rol administrador.
- **Confundir guardrails `Deny` con permisos excesivos:** una sentencia `Effect: "Deny"` con `Action: "*"` y condición (por ejemplo, exigir TLS con `aws:SecureTransport: false`) es un control defensivo, no un fallo.
- **Permisos heredados en CI:** omitir el bloque `permissions` o declarar `write-all` entrega al `GITHUB_TOKEN` capacidad de escritura innecesaria en todo el repositorio.

## Defensa por capas contra secretos expuestos

Prevenir fugas exige combinar tres barreras: escaneo automático de patrones de secretos (`AKIA...`, tokens `ghp_`/`github_pat_`, encabezados `PRIVATE KEY`) en pre-commit y CI, sustitución de credenciales estáticas por federación OIDC y gestión centralizada con rotación automática (Secrets Manager o Vault) para secretos de terceros que aún no soporten OIDC.

## Antipatrones frecuentes

- ✗ **Usar `StringLike` con `sub: "repo:mi-org/*"` en la política OIDC** → ✓ Fijar `StringEquals` al entorno protegido (`repo:org/app:environment:production`).
- ✗ **Declarar `iam:PassRole` sobre `*` sin `iam:PassedToService`** → ✓ Limitar el ARN exacto del rol y añadir la condición del servicio destino.
- ✗ **Hardcodear tokens en `env:` del workflow para pruebas rápidas** → ✓ Inyectar solo referencias efímeras o secretos gestionados con protección de push activa.

:::callout[Un comodín en el claim sub abre tu nube a cualquiera]{type="warning"}
Omitir la condición `sub` en una relación de confianza OIDC permite que cualquier repositorio público de GitHub asuma tu rol de producción. Incluso `repo:mi-org/*` autoriza ramas experimentales y Pull Requests sin aprobación.
:::
