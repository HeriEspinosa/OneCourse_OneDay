---
title: Módulos componibles y aislamiento de entornos
slug: modulos-y-entornos
objective: Diseñar módulos reutilizables con validaciones, versiones fijadas y estados separados por entorno para acotar el radio de impacto.
minutes: 45
---

## Contratos limpios: módulo raíz frente a módulo hijo

Un **módulo raíz** es el directorio donde ejecutas `init`, `plan` y `apply`: declara el `backend`, los bloques `provider` y compone los servicios de un entorno concreto. Un **módulo hijo** es una unidad reutilizable (`modules/rds-postgres`, `modules/vpc`) con una interfaz mínima y estable: `variables.tf` (entradas), `outputs.tf` (salidas) y `versions.tf` (solo `required_providers`, nunca `provider` ni `backend`).

Agrupa recursos que compartan el mismo **ciclo de vida**: una base de datos RDS junto a su *subnet group*, *parameter group* y clave KMS forma una abstracción cohesiva. Evita tanto envoltorios vacíos de un único recurso que solo replican treinta variables como módulos monolíticos que acoplan red, base de datos y aplicación en el mismo paquete.

## Validación temprana y fijación de versiones

Los errores de configuración deben fallar en `plan`, nunca a mitad de un `apply`. Usa tipos explícitos (`object` con atributos `optional`) en lugar de `any` y añade bloques `validation` (desde OpenTofu 1.9+ y Terraform 1.9+, las condiciones pueden incluso cruzar variables y locales) junto a `precondition` dentro de `lifecycle`.

```hcl
variable "environment" {
  type = string
  validation {
    condition     = contains(["dev", "staging", "prod"], var.environment)
    error_message = "environment debe ser dev, staging o prod."
  }
}

variable "backup_retention_days" {
  type    = number
  default = 7
  validation {
    condition     = var.environment != "prod" || var.backup_retention_days >= 14
    error_message = "En prod la retención mínima es de 14 días."
  }
}
```

Fija dependencias en dos niveles:
- **Proveedores:** restringe rangos en `required_providers` (`~> 5.80`) y **commitea siempre `.terraform.lock.hcl`** en el módulo raíz. En equipos mixtos (macOS ARM y CI Linux x86), registra los hashes de ambas plataformas con `tofu providers lock -platform=linux_amd64 -platform=darwin_arm64`.
- **Módulos externos:** apunta a una etiqueta inmutable de registro o a un SHA de commit (`?ref=<sha>`), nunca a una rama móvil como `?ref=main`.

## Estados separados frente a workspaces compartidos

Aislar entornos por **directorios raíz y archivos de estado separados** (`envs/dev`, `envs/staging`, `envs/prod`) supera a los CLI workspaces (`workspace select`) en producción:

| Criterio | Directorios y estados separados | Workspaces CLI compartidos |
|---|---|---|
| Radio de impacto | Acotado al entorno y capa | Comparten backend y código raíz |
| Aislamiento IAM / cuenta AWS | Cuenta y rol distintos por entorno | Mismo bloque `backend` y credenciales base |
| Promoción progresiva de versiones | Subes `v1.4.0` en `dev` antes que en `prod` | Todos los entornos ven el mismo código al instante |
| Riesgo de error humano | Explícito por ruta y rama | Alto si olvidas el workspace activo |
| Uso recomendado | `dev`, `staging`, `prod` y capas críticas | Entornos efímeros idénticos en una sola cuenta no productiva |

## Antipatrones frecuentes

- `✗` Declarar bloques `provider "aws" {}` dentro de un módulo hijo → `✓` Pasa proveedores explícitamente con `providers = { aws = aws.replica }` desde el módulo raíz; así mantienes compatibilidad con `for_each` y despliegue multirregión.
- `✗` Añadir `.terraform.lock.hcl` a `.gitignore` → `✓` Versiona el archivo de bloqueo para garantizar binarios de proveedor idénticos verificados por SHA-256.
- `✗` Un único estado gigante para VPC, RDS y microservicios → `✓` Divide por capas de ritmo de cambio (`network/`, `data/`, `app/`).

:::callout[Divide por capas para reducir el radio de impacto]{type="key"}
Separar la infraestructura fundacional (red y bases de datos) de la capa de aplicación hace que los despliegues diarios nunca bloqueen ni arriesguen el estado de producción de tus datos.
:::
