---
title: Refactors seguros con moved, import y removed
slug: refactors-moved-y-recuperacion
objective: Refactorizar recursos críticos de producción con bloques moved, import y removed sin destruir datos ni causar indisponibilidad.
minutes: 50
---

## Situación real

Lorena revisa una PR aparentemente inofensiva: un compañero ha movido la base de datos de pedidos, `aws_db_instance.orders[0]`, dentro de un módulo nuevo y ha pasado de `count` a `for_each` para soportar varias bases de datos. El código es más limpio y los tests de formato pasan. Pero al abrir el resumen del plan ve `1 to add, 0 to change, 1 to destroy`. Si alguien hubiera aprobado con prisa, OpenTofu habría borrado la base de datos de producción con 600 GB de pedidos para crear una vacía.

Además, el equipo de datos creó hace meses una réplica de lectura desde la consola que no está en el código, y la dirección quiere separar las bases de datos en un estado propio para que los despliegues diarios de la aplicación no compartan bloqueo con los datos. Lorena necesita hacer tres operaciones delicadas sobre producción sin tocar un solo byte de datos.

## El concepto

Terraform y OpenTofu identifican cada recurso por su **dirección en el estado**. Si cambias esa dirección —renombrar el bloque, moverlo a un módulo o pasar de `count` a `for_each`—, el motor no adivina tu intención: ve un recurso que desaparece del código y otro nuevo, y planifica **destruir uno y crear otro**. Antes esto se resolvía con comandos imperativos (`state mv`, `state rm`, `import`) ejecutados a mano, sin revisión ni repetibilidad entre entornos. Hoy la cirugía de estado es **declarativa**, revisable en una PR y verificable en el plan.

| Bloque | Propósito | Efecto en AWS | Resumen esperado del plan | Sustituye a |
|---|---|---|---|---|
| `moved` | Renombrar, modularizar o pasar de `count` a `for_each` | Ninguno | `has moved to` y `0 to destroy` | `state mv` |
| `import` | Incorporar al estado un recurso que ya existe | Solo lectura si el HCL coincide | `1 to import, 0 to destroy` | `import` por CLI |
| `removed` | Sacar un recurso del estado sin borrarlo | Ninguno con `destroy = false` | `will be forgotten` y `0 to destroy` | `state rm` |

```hcl
moved {
  from = aws_db_instance.orders[0]
  to   = module.database.aws_db_instance.this["orders"]
}

import {
  to = module.database.aws_db_instance.replica["orders-ro"]
  id = "orders-prod-ro-01"
}

removed {
  from = aws_db_instance.legacy_orders
  lifecycle {
    destroy = false
  }
}
```

`moved` solo funciona dentro de un mismo estado. Para **mover un recurso entre estados** se combinan `removed` en el origen e `import` en el destino, en ese orden y con verificaciones intermedias. Como red de seguridad, los recursos con datos llevan `lifecycle { prevent_destroy = true }`, que hace fallar cualquier plan que intente borrarlos; en OpenTofu 1.12 ese valor puede ser dinámico, por ejemplo activado solo en producción. Para recursos sin estado cuyo reemplazo es inevitable, `create_before_destroy` evita cortes.

## Ejemplo trabajado

Lorena empieza por el refactor del módulo. Añade el bloque `moved` de `aws_db_instance.orders[0]` a `module.database.aws_db_instance.this["orders"]` y ejecuta el plan en `dev`, `staging` y `prod`. Los tres muestran `has moved to` y `0 to destroy`. Solo entonces aprueba la PR.

Después adopta la réplica creada en consola. Escribe su HCL dentro del módulo y un bloque `import` con el identificador real. El primer plan muestra `# forces replacement` porque el código declara una clase de instancia distinta de la real. Alinea el atributo con lo que existe en AWS, repite el plan y obtiene `1 to import, 0 to add, 0 to change, 0 to destroy`.

Por último, separa los datos en un estado `data/` en cuatro pasos:

1. **Redes de seguridad:** comprueba el último snapshot de RDS, el versionado del bucket de estado y `prevent_destroy = true` en las dos bases de datos.
2. **Destino en seco:** escribe en `data/` el HCL y los bloques `import`, y ejecuta solo `plan` hasta ver `2 to import, 0 to destroy`.
3. **Desvincular el origen:** en `app/`, elimina los bloques `resource` y añade `removed` con `destroy = false`; el plan muestra `will be forgotten` y lo aplica.
4. **Adoptar en destino:** aplica el `import` en `data/` y, cuando todos los entornos están conciliados, retira los bloques temporales en una PR de limpieza.

Durante todo el proceso, la base de datos sigue atendiendo pedidos con normalidad. Desde entonces, los despliegues de la aplicación ya no esperan al bloqueo del estado de datos.

## Errores frecuentes y antipatrones

| Antipatrón | Consecuencia | Alternativa profesional |
|---|---|---|
| Renombrar o modularizar sin `moved` | El plan destruye y recrea el recurso | Un bloque `moved` por cada cambio de dirección |
| `state mv` y `state rm` desde un portátil | Cambios sin revisión ni repetibilidad entre entornos | Bloques declarativos revisados en PR |
| `removed` sin `destroy = false` | El recurso se borra de verdad en la nube | Declarar siempre la intención en `lifecycle` |
| Importar sin alinear atributos inmutables | El plan fuerza un reemplazo | Ajustar el HCL hasta `0 to destroy` |
| Dos estados gestionando el mismo recurso | Cambios contradictorios y posible borrado | Desvincular del origen antes de adoptar en destino |
| Aprobar sin leer la línea de resumen | Un `destroy` inesperado pasa desapercibido | Política que bloquee borrados de recursos con datos |

## Criterio profesional

En un refactor puro, la única respuesta aceptable del plan es que no cambie nada en la nube. Si el resumen muestra cualquier `destroy` o `replace` sobre un recurso con datos, el refactor no está terminado, por limpio que sea el código.

Ordena las operaciones de forma que cada paso sea reversible hasta el último momento: primero redes de seguridad, después verificación en seco, luego desvincular sin borrar y por último adoptar. Y deja que las políticas automáticas sean la última línea de defensa: un bloqueo de borrados sobre bases de datos y volúmenes vale más que cualquier advertencia en un documento.

Por último, limpia. Los bloques `moved`, `import` y `removed` cumplen su función una vez aplicados en todos los entornos; mantenerlos indefinidamente confunde a quien llegue después.

## Checklist

- [ ] Cada cambio de dirección de un recurso lleva su bloque `moved`.
- [ ] Los recursos creados fuera del código se adoptan con `import` hasta `0 to destroy`.
- [ ] `removed` siempre declara `destroy = false` cuando el recurso debe seguir existiendo.
- [ ] Los recursos con datos tienen `prevent_destroy` y snapshot verificado antes de refactorizar.
- [ ] Leo la línea de resumen del plan en cada entorno antes de aprobar.

:::callout[Idea clave]{type="key"}
Un refactor de estado no debe tocar la nube: `moved` cambia direcciones, `import` adopta lo existente y `removed` con `destroy = false` desvincula sin borrar. Si el plan muestra un `destroy` sobre datos, detén la PR.
:::
