---
title: Pruebas de infraestructura y revisión automática del plan
slug: pruebas-y-revision-de-planes
objective: Validar infraestructura con tofu test, comprobaciones y revisión automática del plan antes de aplicar cambios en producción.
minutes: 50
---

## Situación real

Mateo mantiene los módulos compartidos que usan seis equipos del SaaS de pagos. Su pipeline solo ejecuta `fmt` y `validate`, así que confirma que el código es sintácticamente correcto, pero no que haga lo que debe. Un cambio en el módulo `vpc` para añadir una cuarta zona calculó mal los rangos CIDR: en `staging`, dos subredes privadas se solaparon y el plan falló a mitad de `apply`, dejando la red a medias durante una hora.

Una semana después, otro equipo actualizó el módulo de colas y el plan de producción incluía, entre 140 líneas, el reemplazo de un bucket con 2 TB de facturas. Nadie lo vio en la revisión. Lo detuvo el equipo de datos al recibir la alerta del cambio de política. Mateo necesita que los errores aparezcan en la PR, de forma automática, y que ningún plan peligroso dependa de que una persona lea 140 líneas con atención.

## El concepto

La infraestructura como código se prueba en capas, de la más barata a la más costosa:

| Capa | Qué verifica | Herramienta | Coste |
|---|---|---|---|
| Estática | Formato, sintaxis, malas prácticas conocidas | `fmt`, `validate`, TFLint, Trivy | Segundos |
| Pruebas unitarias del módulo | Que la lógica produce los recursos esperados | `tofu test` / `terraform test` con `command = plan` y proveedores simulados | Segundos, sin nube |
| Pruebas de integración | Que los recursos se crean y funcionan de verdad | `tofu test` con `command = apply` en una cuenta de pruebas | Minutos y algo de coste |
| Revisión del plan | Que el cambio concreto es seguro | Políticas sobre `tfplan.json` y resumen automático | Segundos en cada PR |
| Comprobaciones continuas | Que la infraestructura sigue sana tras aplicar | Bloques `check` y `postcondition` | En cada plan |

Las pruebas nativas viven en archivos `.tftest.hcl` junto al módulo. Cada bloque `run` ejecuta un `plan` o un `apply` con variables concretas y evalúa aserciones; los **proveedores simulados** (`mock_provider`) permiten probar la lógica sin credenciales ni recursos reales:

```hcl
mock_provider "aws" {}

run "four_private_subnets" {
  command = plan
  variables {
    cidr_block = "10.20.0.0/16"
    zones      = ["a", "b", "c", "d"]
  }
  assert {
    condition     = length(aws_subnet.private) == 4
    error_message = "Debe haber una subred privada por zona."
  }
}
```

La **revisión automática del plan** lee el JSON que produce `tofu show -json` y clasifica cada entrada de `resource_changes` por sus acciones: `["create"]` es un alta, `["update"]` un cambio, `["delete"]` un borrado, y `["delete","create"]` o `["create","delete"]` un **reemplazo**. Un reemplazo de una base de datos o un volumen equivale a perder sus datos, así que la revisión debe bloquearlo salvo aprobación explícita. Los bloques `check`, por último, expresan condiciones que deben cumplirse siempre (por ejemplo, que un certificado no caduque en menos de 30 días) y avisan en cada plan sin bloquearlo.

## Ejemplo trabajado

Mateo empieza por el módulo `vpc`. Escribe un archivo de pruebas con tres casos: tres zonas, cuatro zonas y una entrada inválida con un CIDR `/28`, demasiado pequeño, que debe fallar en la validación. Añade una aserción que comprueba que ningún rango de subred se solapa con otro. La prueba con cuatro zonas falla de inmediato y reproduce el error de `staging` en 4 segundos, sin tocar AWS. Corrige el cálculo con `cidrsubnet` y la prueba pasa.

Después añade una prueba de integración que se ejecuta cada noche en una cuenta de pruebas: crea la VPC con `command = apply`, comprueba que las tablas de rutas tienen salida por la puerta NAT y destruye todo al terminar. Tarda unos 6 minutos y cuesta unos céntimos al día.

Por último, añade al pipeline un revisor automático del plan. Para cada PR publica un resumen como `3 to add, 1 to change, 0 to destroy, 0 to replace` y bloquea la PR si hay un borrado o reemplazo sobre los tipos protegidos: `aws_db_instance`, `aws_s3_bucket` y `aws_ebs_volume`. Cuando el equipo de colas vuelve a proponer un cambio que reemplaza el bucket de facturas, la PR falla con el mensaje `protected_replace: aws_s3_bucket.invoices` y el equipo descubre que había cambiado el nombre del bucket, un atributo que fuerza el reemplazo.

## Errores frecuentes y antipatrones

| Antipatrón | Consecuencia | Alternativa profesional |
|---|---|---|
| Considerar `validate` como prueba | Solo comprueba la sintaxis, no el comportamiento | Pruebas con `tofu test` y aserciones |
| Probar módulos solo aplicándolos en `staging` | Los errores aparecen tarde y dejan recursos a medias | Pruebas unitarias con proveedores simulados en cada PR |
| Pruebas de integración en la cuenta de producción | Riesgo de afectar a recursos reales | Cuenta de pruebas aislada con destrucción automática |
| Revisar planes largos a ojo | Un reemplazo crítico pasa desapercibido | Resumen automático y bloqueo de tipos protegidos |
| Tratar un reemplazo como un cambio normal | Pérdida de datos en bases de datos o volúmenes | Clasificar `delete`+`create` como reemplazo y exigir aprobación |
| Dejar recursos de prueba sin destruir | Costes acumulados y cuentas desordenadas | Limpieza automática al final de cada ejecución |

## Criterio profesional

Prueba los módulos como cualquier otro software compartido: cada regla que te importe debe estar escrita como una aserción, y cada error encontrado en un entorno debe convertirse en una prueba que lo habría detectado. Las pruebas con proveedores simulados son rápidas y gratuitas, así que no hay excusa para no ejecutarlas en cada PR.

Reserva las pruebas de integración para lo que solo la nube puede verificar, como permisos, rutas o conectividad, y ejecútalas en cuentas aisladas con limpieza garantizada.

Sobre todo, no dejes que la seguridad de producción dependa de la atención humana. Las personas son buenas evaluando la intención de un cambio; las máquinas son mejores contando borrados en 140 líneas. Combina ambas: el resumen automático orienta la revisión y el bloqueo de tipos protegidos garantiza que lo irreversible nunca pase sin una decisión explícita.

## Checklist

- [ ] Cada módulo compartido tiene pruebas `.tftest.hcl` que se ejecutan en cada PR.
- [ ] Las pruebas unitarias usan proveedores simulados y no necesitan credenciales.
- [ ] Las pruebas de integración corren en una cuenta aislada y destruyen lo que crean.
- [ ] El pipeline publica un resumen del plan con altas, cambios, borrados y reemplazos.
- [ ] Los borrados y reemplazos de recursos con datos se bloquean salvo aprobación explícita.

:::callout[Idea clave]{type="key"}
Prueba la infraestructura en capas: análisis estático, `tofu test` con proveedores simulados, integración en una cuenta aislada y revisión automática del plan. Un reemplazo es un borrado: bloquéalo en los recursos con datos.
:::
