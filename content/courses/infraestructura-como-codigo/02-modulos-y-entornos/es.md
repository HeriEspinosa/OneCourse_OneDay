---
title: Módulos componibles y aislamiento de entornos
slug: modulos-y-entornos
objective: Diseñar módulos reutilizables con validaciones, versiones fijadas y estados separados por entorno para acotar el radio de impacto.
minutes: 50
---

## Situación real

Irene hereda el código de infraestructura del SaaS de pagos. Hay tres carpetas casi idénticas para `dev`, `staging` y `prod`, copiadas y modificadas a mano durante dos años: en una, la base de datos tiene 7 días de copias de seguridad; en otra, 1; nadie sabe cuál es la buena. Además, todos los entornos apuntan al módulo compartido `vpc` con `?ref=main`, así que un cambio fusionado un jueves por la tarde llegó a producción sin que nadie lo planificara y cambió las tablas de rutas.

Para empeorar las cosas, `.terraform.lock.hcl` está en `.gitignore`. Un lunes, el pipeline de CI descarga una versión menor nueva del proveedor de AWS y el plan de producción muestra cambios en 40 recursos que nadie ha tocado. Irene necesita módulos con contratos claros, versiones fijadas y entornos realmente aislados.

## El concepto

**Módulo raíz y módulo hijo.** El **módulo raíz** es el directorio donde se ejecutan `init`, `plan` y `apply`: declara el backend, configura los proveedores y compone los servicios de un entorno. Un **módulo hijo** es una unidad reutilizable (`modules/rds-postgres`, `modules/vpc`) con una interfaz mínima y estable: `variables.tf`, `outputs.tf` y `versions.tf` con `required_providers`, nunca con bloques `provider` ni `backend`. Agrupa recursos que comparten **ciclo de vida**: una base de datos con su *subnet group*, *parameter group* y clave KMS es una buena abstracción; un envoltorio de un solo recurso con treinta variables, no.

**Validación temprana.** Los errores deben fallar en `plan`, no a mitad de un `apply`. Usa tipos explícitos (`object` con atributos `optional`) en lugar de `any`, bloques `validation` (que desde la 1.9 pueden referirse a otras variables) y `precondition`/`postcondition` en `lifecycle`. Terraform 1.15 añadió además un mecanismo formal para marcar variables y salidas como obsoletas, útil para evolucionar módulos sin romper a quien los usa.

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

**Versiones fijadas en dos niveles.** Para los proveedores, restringe rangos en `required_providers` (por ejemplo `~> 6.0` para AWS) y versiona siempre `.terraform.lock.hcl`, que guarda los hashes verificados de cada binario; en equipos con macOS ARM y CI Linux, registra ambas plataformas con `tofu providers lock -platform=linux_amd64 -platform=darwin_arm64`. Para los módulos, apunta a una versión de registro o a un SHA de commit, nunca a una rama móvil.

**Entornos aislados.** Separar entornos por directorios raíz y estados distintos supera a los *workspaces* de la CLI en producción:

| Criterio | Directorios y estados separados | Workspaces de la CLI |
|---|---|---|
| Radio de impacto | Acotado al entorno y la capa | Comparten código raíz y backend |
| Cuenta y rol de AWS | Distintos por entorno | Mismas credenciales base |
| Promoción de versiones | `v1.4.0` primero en `dev`, después en `prod` | Todos ven el mismo código a la vez |
| Riesgo humano | Explícito por ruta | Alto si olvidas el workspace activo |

## Ejemplo trabajado

Irene empieza por comparar las tres carpetas y documentar las diferencias reales: solo varían el tamaño de instancia, la retención de copias, el número de zonas y los dominios. Con eso crea un módulo `modules/rds-postgres` con variables tipadas y validaciones, como la de retención mínima en producción, y publica su primera versión con la etiqueta `v1.0.0`.

Reorganiza el repositorio en `envs/dev`, `envs/staging` y `envs/prod`, y cada entorno se divide en tres capas con ritmos de cambio distintos: `network`, `data` y `app`. Son 3 × 3 = 9 estados, cada uno con su clave en el bucket y su rol de AWS por cuenta. Un `apply` de la capa de aplicación ya no puede tocar la red de producción.

Después versiona `.terraform.lock.hcl` con hashes para las dos plataformas del equipo y fija el proveedor de AWS en `~> 6.0`. Los planes vuelven a ser estables: solo muestran lo que alguien ha cambiado.

Para el siguiente cambio en la red, publica el módulo `vpc` como `v2.1.0`, lo aplica en `dev`, lo observa una semana, lo sube a `staging` y finalmente abre una PR en `envs/prod` que cambia una sola línea: la versión del módulo. Al aplicar la versión correcta, la validación descubre además que `staging` tenía 1 día de retención y obliga a corregirlo.

## Errores frecuentes y antipatrones

| Antipatrón | Consecuencia | Alternativa profesional |
|---|---|---|
| Bloques `provider` dentro de módulos hijos | Rompe `for_each` sobre módulos y el despliegue multirregión | Pasar proveedores con `providers = { aws = aws.replica }` |
| `.terraform.lock.hcl` en `.gitignore` | Binarios distintos entre máquinas y planes inesperados | Versionar el archivo con hashes de todas las plataformas |
| Módulos con `?ref=main` | Cambios no planificados llegan a producción | Versiones de registro o SHA de commit |
| Un único estado para red, datos y aplicación | Un error pequeño puede afectar a todo | Estados por capa y por entorno |
| Variables de tipo `any` sin validación | Los errores aparecen a mitad de `apply` | Tipos explícitos y bloques `validation` |
| Copiar carpetas completas por entorno | Diferencias accidentales imposibles de auditar | Un módulo común y valores por entorno |

## Criterio profesional

Un buen módulo se diseña como una API pública: pocas entradas bien tipadas, salidas útiles, validaciones que expresan reglas de negocio y versiones semánticas que avisan de cambios incompatibles. Si para usarlo hay que leer su código interno, la interfaz no está bien diseñada.

El aislamiento de entornos es una decisión de radio de impacto. Pregúntate qué es lo peor que puede romper un `apply` equivocado en cada estado y divide hasta que la respuesta sea aceptable. Separar cuentas de AWS por entorno añade una frontera de seguridad que ningún error de código puede atravesar.

La promoción entre entornos debe ser aburrida: la misma versión del módulo recorre `dev`, `staging` y `prod`, y lo único que cambia es una línea revisada en una PR.

## Checklist

- [ ] Los módulos hijos no declaran `provider` ni `backend`.
- [ ] Las variables tienen tipos explícitos y validaciones de las reglas críticas.
- [ ] `.terraform.lock.hcl` está versionado con hashes de todas las plataformas.
- [ ] Los módulos externos se referencian por versión o SHA, nunca por rama.
- [ ] Cada entorno y capa tiene su propio estado y su propio rol de despliegue.

:::callout[Idea clave]{type="key"}
Diseña módulos como APIs con contratos validados y versiones fijadas, y aísla cada entorno y capa en su propio estado: así una versión recorre `dev`, `staging` y `prod` de forma controlada y un error nunca afecta más de lo necesario.
:::
