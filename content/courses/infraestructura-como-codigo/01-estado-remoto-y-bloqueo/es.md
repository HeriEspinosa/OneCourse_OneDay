---
title: Estado remoto, bloqueo nativo y cifrado
slug: estado-remoto-y-bloqueo
objective: Configurar un backend S3 con bloqueo nativo y cifrado de estado en cliente para operar infraestructura declarativa en equipo.
minutes: 45
---

## Modelo declarativo y grafo de dependencias

Con scripts imperativos describes **cómo** ejecutar cada paso y debes programar a mano la idempotencia. Con **Terraform** y **OpenTofu** declaras en HCL el **estado final deseado**. A partir de las referencias entre recursos, el motor construye un **grafo acíclico dirigido (DAG)** que resuelve el orden de creación y paraleliza todo lo independiente. Reserva `depends_on` solo para dependencias ocultas que las APIs no reflejan (por ejemplo, una política IAM que debe existir antes de crear un recurso que la asume).

Antes de tocar la nube, el motor compara tres fuentes: tu configuración HCL, el archivo de **estado** (`terraform.tfstate`) y la respuesta actual de las APIs de AWS. De esa diferencia nace un plan determinista (`create`, `update in-place`, `replace` o `destroy`).

## Por qué el estado es un activo crítico

El archivo de estado mapea cada dirección HCL (como `aws_db_instance.orders`) con su identificador real en AWS y guarda metadatos de atributos para acelerar el cálculo de diferencias. Sin embargo, almacena valores sensibles (contraseñas iniciales, claves privadas, cadenas de conexión) en **JSON en texto claro**, incluso si marcas la variable con `sensitive = true`.

Trabajar con estado local rompe la colaboración: dos ingenieros ejecutan `apply` a la vez, crean recursos duplicados y corrompen el inventario. Jamás subas `.tfstate` a Git.

## Backend S3 con bloqueo nativo (`use_lockfile = true`)

Desde **Terraform 1.10+** y **OpenTofu 1.10+**, el backend `s3` implementa bloqueo nativo mediante escrituras condicionales de Amazon S3 (`If-None-Match` sobre un objeto `.tflock` junto al archivo de estado). Ya **no necesitas crear una tabla DynamoDB** adicional, lo que elimina coste, permisos IAM extra y deuda de arranque. Activa además versionado en el bucket S3, bloqueo de acceso público y cifrado en servidor (SSE-KMS).

```hcl
terraform {
  required_version = ">= 1.10"

  backend "s3" {
    bucket       = "acme-iac-state-prod-eu-west-1"
    key          = "payments/rds/terraform.tfstate"
    region       = "eu-west-1"
    encrypt      = true
    use_lockfile = true
  }
}
```

## Cifrado en cliente con OpenTofu (`encryption {}`)

El cifrado del lado servidor (`encrypt = true` en S3) protege los discos de AWS, pero cualquier identidad con `s3:GetObject` y acceso a la clave KMS lee el JSON en claro, y los archivos `.tfplan` locales quedan expuestos. **OpenTofu v1.7+** resuelve esto con **cifrado nativo en cliente** para estado y planes antes de salir del proceso:

```hcl
terraform {
  encryption {
    key_provider "aws_kms" "state_key" {
      kms_key_id = "alias/opentofu-state-prod"
      region     = "eu-west-1"
      key_spec   = "AES_256"
    }

    method "aes_gcm" "default" {
      keys = key_provider.aws_kms.state_key
    }

    state {
      method   = method.aes_gcm.default
      enforced = true
    }

    plan {
      method   = method.aes_gcm.default
      enforced = true
    }
  }
}
```

## Decisiones clave y antipatrones

| Práctica | Antipatrones (`✗`) | Estándar actual (`✓`) |
|---|---|---|
| Almacenamiento | `terraform.tfstate` en Git o portátil local | Bucket S3 privado con versionado e IAM de mínimo privilegio |
| Bloqueo concurrente | Tabla DynamoDB heredada en proyectos nuevos | `use_lockfile = true` (bloqueo nativo S3 en 1.10+) |
| Protección de secretos | Confiar solo en `sensitive = true` | `encryption {}` en cliente con OpenTofu y secretos efímeros/write-only |
| Orden de ejecución | Abusar de `depends_on` en cada recurso | Referencias implícitas para maximizar paralelismo en el DAG |

:::callout[Nunca ejecutes force-unlock a ciegas]{type="warning"}
Un error de bloqueo suele indicar que un pipeline de CI o un compañero está aplicando cambios. Confirma en CI y en la consola que ninguna ejecución sigue activa antes de usar `force-unlock`; liberar un bloqueo vivo provoca escrituras concurrentes y corrupción del estado.
:::
