---
title: 'DDD práctico: Bounded Contexts, Value Objects y Agregados'
slug: ddd-y-bounded-contexts
objective: Modelar Value Objects inmutables, Agregados con invariantes y eventos de dominio dentro de un Bounded Context en TypeScript.
minutes: 50
---

## Diseño estratégico: Bounded Contexts y Lenguaje Ubicuo

El error más costoso al adoptar **Domain-Driven Design (DDD)** es empezar por patrones tácticos (clases y repositorios) antes de trazar **Bounded Contexts**. Un Bounded Context es una frontera semántica explícita dentro de la cual un modelo y su **Lenguaje Ubicuo** tienen un único significado sin ambigüedad.

En una empresa SaaS o de comercio electrónico, la palabra `Producto` no representa lo mismo en todos los equipos: en *Catálogo* tiene descripción, fotos y categorías; en *Inventario* tiene SKU, peso y ubicación en almacén; en *Facturación* tiene código fiscal y precio unitario. Intentar construir una única entidad canónica `Product` o `User` compartida por toda la compañía acopla equipos, despliegues y migraciones de esquema.

Cuando un contexto necesita datos de un sistema externo o legado, interpone una **Anti-Corruption Layer (ACL)**: un traductor que convierte contratos ajenos a tu lenguaje ubicuo para impedir que modelos externos contaminen tu dominio.

## Bloques tácticos: Value Objects, Entidades y Agregados

| Bloque táctico | Identidad | Mutabilidad | Responsabilidad principal |
|---|---|---|---|
| **Value Object** | Ninguna; igualdad por atributos | **Inmutable** (`readonly` / `Object.freeze`) | Encapsular validación y aritmética (`Money`, `Email`, `DateRange`) |
| **Entidad** | Identificador continuo (`orderId`) | Mutable mediante métodos | Seguir el ciclo de vida de un concepto con historia propia |
| **Agregado** | La de su **Aggregate Root** | Solo mutable a través de la raíz | Frontera transaccional que protege **invariantes** de negocio |

Regla operativa de Vaughn Vernon: mantén los Agregados pequeños, referencia otros Agregados solo por **identificador** (nunca por referencias de objeto anidadas) y coordina consistencia entre Agregados distintos de forma eventual mediante **Eventos de Dominio**.

## Modelo rico frente a modelo anémico y eventos de dominio

- `✗` **Modelo anémico:** objetos con propiedades públicas modificables desde servicios externos (`order.status = 'CONFIRMED'`), donde cualquier llamador puede saltarse las reglas de negocio.
- `✓` **Modelo rico:** el estado permanece encapsulado y las transiciones ocurren mediante métodos con intención de negocio (`order.addItem(...)`, `order.confirm()`) que validan invariantes y registran **Eventos de Dominio** inmutables en pasado (`OrderConfirmed`, `ItemAdded`), listos para publicarse tras persistir el cambio (habitualmente mediante el patrón *Transactional Outbox*).

```ts
interface Money {
  readonly amountCents: number;
  readonly currency: string;
}

function addMoney(a: Money, b: Money): Money {
  if (a.currency !== b.currency) throw new Error('CURRENCY_MISMATCH');
  return Object.freeze({ amountCents: a.amountCents + b.amountCents, currency: a.currency });
}
```

## Cuándo aplicar DDD táctico

Aplica DDD estratégico (Bounded Contexts y Lenguaje Ubicuo) en casi cualquier sistema mediano o grande. Reserva el DDD táctico completo (Value Objects estrictos, Agregados y eventos de dominio) para tu **Core Domain** —donde la complejidad de reglas genera ventaja competitiva— y evita ceremonia innecesaria en módulos CRUD auxiliares.

:::callout[Invariante = regla que nunca puede romperse]{type="warning"}
Si código externo puede instanciar un importe negativo o cambiar el estado de un pedido sin comprobar sus líneas, la invariante no está protegida. Valida en la construcción, encapsula el estado con campos privados y rechaza toda transición ilegal.
:::
