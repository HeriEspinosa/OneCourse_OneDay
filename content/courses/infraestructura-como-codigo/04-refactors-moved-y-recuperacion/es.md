---
title: Refactors seguros con moved, import y removed
slug: refactors-moved-y-recuperacion
objective: Refactorizar recursos críticos de producción con bloques moved, import y removed sin destruir datos ni causar indisponibilidad.
minutes: 50
---

## Por qué un refactor ingenuo borra producción

Terraform y OpenTofu rastrean cada recurso gestionado por su **dirección en el estado** (por ejemplo, `aws_db_instance.orders`). Si renombras el bloque a `aws_db_instance.primary`, lo mueves dentro de `module.database` o migras de `count` (`[0]`) a `for_each` (`["orders"]`), el motor no adivina tu intención: interpreta **dos operaciones independientes** —destruir el recurso antiguo y crear uno nuevo— y borra la base de datos de producción.

Históricamente esto se resolvía con comandos imperativos (`state mv`, `state rm`, `import`) ejecutados desde un portátil, sin revisión de código ni repetibilidad entre `dev`, `staging` y `prod`. Hoy la cirugía de estado es **100 % declarativa** en HCL, auditable en PR y verificable durante `plan`.

## Los tres bloques declarativos de estado

| Bloque | Propósito | Efecto en AWS | Mensaje esperado en `plan` | Sustituye a |
|---|---|---|---|---|
| `moved` | Renombrar, modularizar o pasar de `count` a `for_each` | Ninguno | `has moved to ...` (`0 to destroy`) | `state mv` |
| `import` | Incorporar un recurso ya existente en AWS al estado | Solo lectura al importar (si el HCL coincide) | `will be imported` (`1 to import, 0 to destroy`) | `tofu import` CLI |
| `removed` | Sacar un recurso del estado sin borrarlo (`destroy = false`) | Ninguno si `lifecycle { destroy = false }` | `will be forgotten` (`0 to destroy`) | `state rm` |

```hcl
moved {
  from = aws_db_instance.orders[0]
  to   = module.database.aws_db_instance.this["orders"]
}

import {
  to = aws_db_instance.orders_ro
  id = "orders-prod-ro-01"
}

removed {
  from = aws_db_instance.legacy_orders
  lifecycle {
    destroy = false
  }
}
```

## Cómo migrar un recurso entre estados distintos

Al partir un estado monolítico (`app/`) para aislar una base de datos en un estado propio (`data/`), el bloque `moved` no basta porque solo actúa dentro del mismo estado. Sigue esta secuencia exacta:

1. **Prepara redes de seguridad:** verifica el último snapshot de RDS, el versionado del bucket S3 del estado y `lifecycle { prevent_destroy = true }` en recursos con datos (así cualquier `destroy` accidental aborta el plan).
2. **Valida el destino en seco:** escribe el HCL y el bloque `import` en `data/` y ejecuta `plan` (sin `apply`) hasta confirmar `1 to import, 0 to add, 0 to change, 0 to destroy`. Si aparece `# forces replacement`, alinea atributos inmutables como `identifier` o `engine_version` antes de continuar.
3. **Desvincula el origen sin destruir:** en `app/`, elimina el bloque `resource` y añade `removed` con `lifecycle { destroy = false }` (disponible desde Terraform 1.7+ y OpenTofu 1.7+); verifica `will be forgotten` y aplica.
4. **Adopta en destino:** aplica `import` en `data/` y, una vez conciliado en todos los entornos, retira los bloques temporales `import` y `removed` en un PR de limpieza. Nunca dejes dos estados gestionando a la vez el mismo recurso vivo.

Para recursos sin estado donde el reemplazo sí es inevitable (certificados TLS, *launch templates*), usa `lifecycle { create_before_destroy = true }` para evitar cortes.

:::callout[Lee siempre la línea de resumen del plan]{type="warning"}
En un refactor puro de estado, el resumen del plan debe mostrar **`0 to destroy`**. Si ves `1 to add, 0 to change, 1 to destroy` sobre una base de datos o volumen, detén el PR de inmediato: falta un bloque `moved`, falta `destroy = false` en `removed` o un atributo inmutable difiere del recurso real.
:::
