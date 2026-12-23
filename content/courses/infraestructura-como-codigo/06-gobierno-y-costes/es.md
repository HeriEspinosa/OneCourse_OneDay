---
title: Gobierno multicuenta, etiquetado y costes en IaC
slug: gobierno-y-costes
objective: Estructurar la infraestructura como código para varios equipos con cuentas separadas, guardrails, etiquetado obligatorio y control de costes.
minutes: 50
---

## Situación real

Elisa dirige la plataforma del SaaS de pagos, que ha pasado en un año de un equipo de producto a doce. Todo vive en una única cuenta de AWS. Cada equipo copia los módulos que le parecen útiles, algunos crean recursos en regiones que nadie autorizó y, el mes pasado, una prueba de carga de un equipo agotó el límite de conexiones de una base de datos compartida y afectó a los pagos reales.

La factura de la nube ha crecido un 40 % en dos trimestres y finanzas pregunta a quién corresponde cada partida. Elisa descubre que el 35 % del gasto está en recursos sin etiquetas y que nadie ve el impacto económico de un cambio hasta que llega la factura. Necesita que los equipos puedan crear su propia infraestructura con autonomía, pero dentro de límites que nadie pueda saltarse y con el coste visible antes de aplicar.

## El concepto

**Cuentas como frontera.** En AWS, la frontera de aislamiento más fuerte es la cuenta. Con **AWS Organizations**, cada equipo y entorno recibe su propia cuenta, agrupadas en unidades organizativas (por ejemplo `workloads/prod`, `workloads/nonprod`, `sandbox`). Un fallo, un exceso de cuota o una credencial comprometida quedan contenidos en una cuenta. La creación de cuentas se automatiza con un módulo de IaC (*account vending*) que entrega cada cuenta con red, roles, registros de auditoría y presupuesto ya configurados.

**Guardrails que nadie puede saltarse.** Las **Service Control Policies** (SCP) limitan lo que cualquier identidad de una cuenta puede hacer, incluso con permisos de administrador: denegar regiones no aprobadas, impedir desactivar CloudTrail o salir de la organización, o exigir cifrado. A diferencia de las políticas del pipeline, también protegen frente a cambios hechos desde la consola.

**Etiquetado obligatorio.** Sin etiquetas no hay atribución de costes ni responsables. El bloque `default_tags` del proveedor de AWS aplica etiquetas comunes a todos los recursos del módulo raíz, y las *tag policies* de la organización y las políticas sobre el plan rechazan recursos sin `owner`, `cost-center` o `environment`.

```hcl
provider "aws" {
  region = "eu-west-1"
  default_tags {
    tags = {
      owner       = "team-checkout"
      cost-center = "cc-1042"
      environment = "prod"
      managed-by  = "opentofu"
    }
  }
}
```

**Coste visible antes de aplicar.** Herramientas como Infracost calculan en cada PR la diferencia de coste mensual del plan. Combinadas con **presupuestos** y alertas por cuenta, convierten el coste en un dato de revisión más, igual que la seguridad.

**Módulos como producto.** Un registro interno de módulos versionados con SemVer, responsables definidos en `CODEOWNERS` y un catálogo de «caminos dorados» (una API con su base de datos, una cola con su worker) permite que los equipos se sirvan solos sin reinventar ni copiar. La elección entre Terraform (licencia BSL, de HashiCorp, ahora parte de IBM) y OpenTofu (MPL 2.0, bajo la Linux Foundation) se toma a nivel de organización y se documenta.

| Necesidad | Mecanismo | Dónde actúa |
|---|---|---|
| Aislar fallos y permisos | Una cuenta por equipo y entorno | AWS Organizations |
| Límites inviolables | SCP | API de AWS, también desde la consola |
| Atribuir costes y responsables | `default_tags`, *tag policies* y políticas del plan | Código, organización y PR |
| Ver el coste antes de aplicar | Estimación de coste en la PR y presupuestos | PR y cuenta |
| Autonomía sin copias | Registro de módulos y caminos dorados | Repositorios y catálogo |

## Ejemplo trabajado

Elisa empieza por la estructura. Crea las unidades organizativas y un módulo de *account vending*: cada equipo solicita su cuenta con una PR de cinco líneas y, en 20 minutos, recibe cuentas de `dev` y `prod` con VPC, roles OIDC para su pipeline, CloudTrail centralizado y un presupuesto con alertas al 80 % y al 100 %. En tres semanas migra los doce equipos; la base de datos compartida se divide y la prueba de carga de un equipo ya no puede afectar a otro.

Después aplica tres SCP: solo se permiten `eu-west-1` y `eu-central-1`, nadie puede desactivar CloudTrail ni salir de la organización. Añade `default_tags` a la plantilla de los módulos raíz y una política sobre el plan que rechaza recursos sin `owner` o `cost-center`. En dos meses, el gasto sin etiquetar baja del 35 % al 3 %.

Por último, integra la estimación de coste en las PR. La primera semana, un equipo propone una base de datos `db.r6g.4xlarge` para un servicio nuevo: la PR muestra `+1840 USD/mes`. Tras revisar las métricas de la versión de prueba, eligen una instancia dos tamaños menor con `+460 USD/mes`, suficiente para el tráfico previsto, y programan una revisión de tamaño a los tres meses.

## Errores frecuentes y antipatrones

| Antipatrón | Consecuencia | Alternativa profesional |
|---|---|---|
| Una sola cuenta para todos los equipos y entornos | Un fallo o una credencial afectan a todo | Una cuenta por equipo y entorno |
| Confiar solo en las políticas del pipeline | Los cambios desde la consola se las saltan | SCP como límite inviolable |
| Etiquetas opcionales | Gasto sin atribuir y recursos sin responsable | `default_tags` y rechazo de recursos sin etiquetas |
| Descubrir el coste en la factura | Decisiones caras sin revisión | Estimación de coste en cada PR y presupuestos |
| Cada equipo copia y modifica módulos | Deriva, vulnerabilidades repetidas y trabajo duplicado | Registro de módulos versionados con responsables |
| Crear cuentas a mano | Configuración inconsistente y cuentas sin auditoría | *Account vending* automatizado con IaC |

## Criterio profesional

Escalar la infraestructura como código es sobre todo un problema de gobierno: dar autonomía a los equipos sin perder el control. La clave es poner los límites donde no dependan de la buena voluntad. Las SCP y la estructura de cuentas definen lo que nunca puede ocurrir; los módulos y caminos dorados hacen que lo correcto sea lo más fácil; las políticas del plan atrapan lo que se escapa.

Haz que el coste sea un criterio de revisión, no una sorpresa. Un número en la PR cambia conversaciones: los equipos eligen tamaños con datos y finanzas puede atribuir cada partida a un responsable.

Trata los módulos compartidos como un producto con usuarios internos: versiones semánticas, notas de cambio, avisos de obsolescencia y un canal de soporte. Un módulo sin responsable termina copiado en doce sitios distintos.

## Checklist

- [ ] Cada equipo y entorno tiene su propia cuenta creada con un módulo de IaC.
- [ ] Las SCP limitan regiones y protegen la auditoría en toda la organización.
- [ ] Todos los recursos llevan etiquetas de responsable, centro de coste y entorno.
- [ ] Cada PR muestra la diferencia de coste mensual y cada cuenta tiene presupuesto y alertas.
- [ ] Los módulos compartidos se publican versionados y con responsables definidos.

:::callout[Idea clave]{type="key"}
Para escalar la IaC a muchos equipos, aísla con cuentas, pon límites inviolables con SCP, exige etiquetas para atribuir costes, muestra el coste en cada PR y ofrece módulos versionados como producto interno.
:::
