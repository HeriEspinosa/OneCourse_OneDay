---
title: 'DDD práctico: Bounded Contexts, Value Objects y Agregados'
slug: ddd-y-bounded-contexts
objective: Modelar Value Objects inmutables, Agregados con invariantes y eventos de dominio dentro de un Bounded Context en TypeScript.
minutes: 50
---

## Situación real

Pilar es arquitecta en una plataforma de pedidos para distribuidores. El modelo de datos es una tabla `orders` con cuarenta columnas y un objeto `Order` sin comportamiento: cualquier servicio modifica sus campos directamente. El total del pedido se recalcula en cinco sitios con fórmulas ligeramente distintas, hay pedidos con líneas en euros y en dólares sumadas como si fueran la misma moneda y un proceso nocturno modificó pedidos ya confirmados.

Además, «cliente» significa cosas distintas para cada equipo: para ventas es una empresa con condiciones comerciales, para facturación un titular fiscal y para soporte una persona de contacto. Las reuniones se pierden en malentendidos y el código intenta cubrir los tres significados con un único objeto enorme. Pilar quiere un modelo que haga imposibles los estados incorrectos.

## El concepto

**Lenguaje ubicuo y Bounded Contexts.** El diseño guiado por el dominio (DDD) parte de usar en el código el mismo lenguaje que los expertos del negocio. Como un término puede significar cosas distintas en áreas distintas, el sistema se divide en **Bounded Contexts**: fronteras dentro de las cuales cada término tiene un único significado. «Cliente» en Ventas y «titular» en Facturación son modelos diferentes, conectados por traducciones explícitas.

**Relaciones entre contextos.** Un **mapa de contextos** documenta cómo se relacionan: cliente-proveedor, lenguaje publicado (un contrato de eventos estable) o **capa anticorrupción**, que traduce el modelo de un sistema externo o heredado para que no contamine el propio.

**Bloques de construcción tácticos.**

| Bloque | Qué lo define | Ejemplo |
|---|---|---|
| **Value Object** | Inmutable, sin identidad, igual por valor | `Money { amountCents, currency }` |
| **Entidad** | Identidad que persiste aunque cambien sus atributos | Línea de pedido, cliente |
| **Agregado** | Grupo de objetos con una raíz que protege sus invariantes | `Order` con sus líneas |
| **Evento de dominio** | Hecho pasado e inmutable | `OrderConfirmed` |

**Value Objects.** Encapsulan reglas pequeñas pero importantes. Un `Money` guarda céntimos enteros (nunca decimales de coma flotante) y su moneda, y sumar dos importes de monedas distintas es un error, no un resultado.

**Agregados e invariantes.** Un agregado es la frontera de consistencia: todo cambio entra por métodos de la raíz, que comprueban las reglas antes de aplicarlo. Si un pedido confirmado no puede modificarse, el método `addItem` lo rechaza, en lugar de confiar en que cada servicio lo recuerde. Conviene que los agregados sean pequeños, que se refieran a otros por identificador y que una transacción modifique uno solo.

**Eventos de dominio.** Cada cambio relevante registra un evento en pasado (`ItemAdded`, `OrderConfirmed`). Sirven para que otros contextos reaccionen sin acoplarse al agregado y para auditar lo ocurrido.

## Ejemplo trabajado

Pilar empieza por el lenguaje. En un taller con ventas, facturación y soporte, separa tres contextos: Ventas (pedidos y condiciones), Facturación (facturas y titulares fiscales) y Soporte (incidencias y contactos). El pedido vive en Ventas; Facturación recibe el evento `OrderConfirmed` y crea su propia factura.

Dentro de Ventas, crea el Value Object `Money` con `createMoney(amountCents, currency)`, que rechaza cantidades no enteras, y `addMoney(a, b)`, que falla si las monedas no coinciden. El agregado `Order` guarda su moneda, sus líneas, su estado y un límite de crédito, y expone cuatro métodos que comprueban las reglas en orden:

- `addItem`: solo en borrador; cantidad y precio enteros positivos; misma moneda que el pedido; sin SKU repetido; sin superar el límite de crédito. Emite `ItemAdded` con el total de la línea.
- `removeItem`: solo en borrador y si la línea existe. Emite `ItemRemoved`.
- `confirm`: solo en borrador y con al menos una línea. Emite `OrderConfirmed` con el total y la moneda.
- `cancel`: rechaza cancelar dos veces. Emite `OrderCancelled` con el motivo.

Cada regla devuelve un código de error explícito (`ORDER_NOT_DRAFT`, `CURRENCY_MISMATCH`, `CREDIT_LIMIT_EXCEEDED`), lo que facilita mostrar mensajes claros y probar cada camino. El total se calcula en un único sitio, dentro del agregado. El proceso nocturno que modificaba pedidos confirmados ahora recibe `ORDER_NOT_DRAFT` y queda registrado. Las líneas en dólares dentro de un pedido en euros son imposibles por construcción.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Modelo anémico con *setters* públicos | Reglas repartidas y olvidadas | Métodos en la raíz que protegen invariantes |
| Un único modelo para todo el negocio | Términos ambiguos y objetos enormes | Bounded Contexts con modelos propios |
| Importes como `number` decimal | Errores de redondeo y monedas mezcladas | Value Object `Money` en céntimos con moneda |
| Agregados gigantes | Conflictos de concurrencia y lentitud | Agregados pequeños que se refieren por ID |
| Integrar sistemas heredados sin traducir | Su modelo contamina el propio | Capa anticorrupción |

## Criterio profesional

Aplica DDD donde está la complejidad del negocio. No todo el sistema la tiene: los catálogos simples o los paneles de administración pueden ser CRUD. Reserva el modelado cuidadoso para el núcleo que diferencia a la empresa.

Busca las invariantes antes que las entidades. Pregunta a los expertos qué nunca debe ocurrir y diseña los agregados alrededor de esas reglas; las fronteras correctas suelen aparecer solas.

Haz que el lenguaje del código y el de las conversaciones coincidan. Si el negocio dice «confirmar un pedido» y el código dice `setStatus(2)`, el modelo todavía no refleja el dominio.

## Checklist

- [ ] Cada término importante tiene un único significado dentro de su contexto.
- [ ] El mapa de contextos documenta cómo se traducen los modelos.
- [ ] Los importes y otros conceptos con reglas son Value Objects inmutables.
- [ ] Las invariantes se comprueban en métodos de la raíz del agregado.
- [ ] Los cambios relevantes emiten eventos de dominio en pasado.

:::callout[Idea clave]{type="key"}
Divide el sistema en contextos donde cada término significa una sola cosa, modela con Value Objects inmutables las reglas pequeñas, protege las invariantes en los métodos de agregados pequeños y comunica los cambios con eventos de dominio para que los estados incorrectos sean imposibles.
:::
