---
title: Estado remoto, bloqueo nativo y cifrado
slug: estado-remoto-y-bloqueo
objective: Configurar un backend S3 con bloqueo nativo y cifrado de estado en cliente para operar infraestructura declarativa en equipo.
minutes: 50
---

## Situación real

Hugo trabaja en el equipo de plataforma de un SaaS de pagos. Durante dos años, la infraestructura de AWS se gestionó con Terraform desde el portátil de una sola persona, con el archivo `terraform.tfstate` en su disco. Cuando el equipo crece a cuatro ingenieros, empiezan los problemas. Un martes, dos personas ejecutan `apply` casi a la vez desde sus máquinas: se crean dos grupos de seguridad duplicados y uno de los estados queda sin registrar la nueva cola SQS.

La semana siguiente, una auditoría encuentra una copia antigua del estado en un repositorio interno. Al abrirla, el auditor ve en texto claro la contraseña inicial de la base de datos de pagos y la cadena de conexión de Redis, aunque ambas variables estaban marcadas como `sensitive`. Hugo debe dejar el estado en un lugar compartido, protegido contra escrituras concurrentes y cifrado de forma que ni siquiera quien lea el bucket pueda ver los secretos.

## El concepto

Con scripts imperativos describes **cómo** ejecutar cada paso. Con **Terraform** y **OpenTofu** declaras en HCL el **estado final deseado**. A partir de las referencias entre recursos, el motor construye un **grafo acíclico dirigido** que resuelve el orden de creación y paraleliza todo lo independiente. `depends_on` se reserva para dependencias ocultas que las referencias no reflejan, como una política IAM que debe existir antes de que otro recurso la asuma.

Antes de tocar la nube, el motor compara tres fuentes: la configuración HCL, el **estado** y la respuesta actual de las APIs. De esa diferencia nace el plan: crear, actualizar en sitio, reemplazar o destruir.

El **estado** relaciona cada dirección HCL (`aws_db_instance.orders`) con su identificador real en AWS. Es imprescindible y, a la vez, peligroso: guarda atributos en **JSON en texto claro**, incluidos valores marcados como `sensitive`, porque esa marca solo los oculta en la salida de la consola. Por eso el estado nunca va a Git ni vive en un portátil.

| Necesidad | Solución actual | Detalle |
|---|---|---|
| Estado compartido | Backend remoto `s3` | Bucket privado, versionado, bloqueo de acceso público y SSE-KMS |
| Evitar `apply` concurrentes | `use_lockfile = true` | Bloqueo nativo con escrituras condicionales de S3 (Terraform y OpenTofu 1.10+); ya no hace falta DynamoDB |
| Ocultar secretos incluso a quien lee el bucket | `encryption {}` de OpenTofu | Cifrado en cliente de estado y planes antes de salir del proceso |
| No guardar ciertos secretos en absoluto | Valores efímeros y argumentos *write-only* | Disponibles en versiones recientes de Terraform y OpenTofu |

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

El cifrado del servidor (`encrypt = true`) protege los discos de AWS, pero cualquier identidad con `s3:GetObject` y acceso a la clave KMS lee el JSON en claro. El **cifrado en cliente** de OpenTofu cierra ese hueco y también protege los archivos de plan guardados:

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

## Ejemplo trabajado

Hugo crea primero el bucket de estado con un pequeño módulo de arranque: versionado activado, bloqueo de acceso público, cifrado SSE-KMS y una política que solo permite acceso a dos roles, el de `plan` y el de `apply`. Después añade el bloque `backend "s3"` con `use_lockfile = true` y ejecuta `tofu init -migrate-state`, que sube el estado local al bucket. Comprueba que el portátil ya no guarda una copia y elimina la copia antigua del repositorio interno, rotando las dos credenciales que aparecían en ella.

Para validar el bloqueo, dos compañeros lanzan `tofu plan` a la vez: el segundo recibe un error de bloqueo con el identificador de la ejecución que lo tiene, en lugar de escribir en paralelo. El objeto `.tflock` aparece junto al estado y desaparece al terminar.

Por último, activa el bloque `encryption {}` con la clave KMS `alias/opentofu-state-prod`. En la primera ejecución, OpenTofu reescribe el estado cifrado. Al descargar el objeto desde S3 con un rol de lectura, el auditor solo ve datos cifrados; únicamente los roles con permiso sobre la clave pueden descifrarlo durante `plan` y `apply`. En la siguiente revisión de seguridad, el hallazgo se cierra.

## Errores frecuentes y antipatrones

| Antipatrón | Riesgo | Alternativa profesional |
|---|---|---|
| `terraform.tfstate` en Git o en un portátil | Secretos expuestos y estados divergentes | Backend S3 privado, versionado y con IAM mínimo |
| Crear una tabla DynamoDB para bloqueos en proyectos nuevos | Coste, permisos y piezas extra innecesarias | `use_lockfile = true` |
| Confiar en `sensitive = true` para proteger el estado | El valor sigue en claro dentro del JSON | Cifrado en cliente y valores efímeros o *write-only* |
| Usar `force-unlock` en cuanto aparece un bloqueo | Dos escrituras concurrentes corrompen el estado | Confirmar antes que ninguna ejecución sigue activa |
| `depends_on` en todos los recursos | Grafo más lento y difícil de razonar | Referencias implícitas entre recursos |
| Bucket de estado sin versionado | Un estado corrupto no se puede recuperar | Versionado y retención de versiones antiguas |

## Criterio profesional

Trata el estado como una base de datos crítica: tiene copia de seguridad (versionado), control de acceso estricto, cifrado y un único camino de escritura. Si alguien puede escribir el estado desde fuera del flujo acordado, tarde o temprano lo hará.

Separa estados por dominio y entorno para que cada bloqueo afecte a poco: un `apply` de la red no debería esperar a uno de la capa de aplicación. Y elige el nivel de protección de secretos según el riesgo: el cifrado del servidor es el mínimo, el cifrado en cliente es lo deseable en producción y, cuando la herramienta lo permite, lo mejor es que el secreto no llegue nunca al estado.

Ante un error de bloqueo, la primera reacción es investigar, no forzar. Un bloqueo suele significar que otra persona o un pipeline está trabajando en ese mismo momento.

## Checklist

- [ ] El estado vive en un backend remoto privado, versionado y cifrado.
- [ ] El bloqueo usa `use_lockfile = true` y lo he probado con dos ejecuciones simultáneas.
- [ ] Solo los roles de `plan` y `apply` pueden leer y escribir el estado.
- [ ] En OpenTofu, estado y planes se cifran en cliente con `enforced = true`.
- [ ] Sé qué hacer ante un bloqueo antes de pensar en `force-unlock`.

:::callout[Idea clave]{type="key"}
El estado es el activo más sensible de tu infraestructura como código: guárdalo en un backend remoto versionado, protégelo con bloqueo nativo contra escrituras concurrentes y cífralo en cliente, porque `sensitive` no evita que los secretos queden en claro.
:::
