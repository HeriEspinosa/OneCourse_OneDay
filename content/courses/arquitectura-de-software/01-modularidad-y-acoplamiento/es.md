---
title: Modularidad, cohesión y acoplamiento
slug: modularidad-y-acoplamiento
objective: Evaluar fronteras entre módulos según cohesión, acoplamiento, connascence y la regla de dependencias para aislar el cambio.
minutes: 45
---

## Por qué se degradan las bases de código

Una base de código no se vuelve lenta por tener muchas líneas, sino porque un único cambio de negocio obliga a tocar archivos dispersos en medio repositorio (**cirugía de escopeta**). La modularidad busca una propiedad concreta: agrupar lo que cambia por la misma razón detrás de una frontera explícita, y separar lo que cambia por razones distintas.

## Cohesión, acoplamiento y connascence

La **cohesión** mide cuánto pertenecen los elementos de un módulo a una misma responsabilidad de negocio. El **acoplamiento** mide cuánto depende un módulo de otro para cambiar o probarse. Eliminar el acoplamiento por completo es imposible; el trabajo del arquitecto es sustituir acoplamientos frágiles por contratos explícitos y estables.

Para diagnosticar acoplamiento con precisión, Meilir Page-Jones propuso la **connascence**: dos componentes son connascentes si cambiar uno obliga a cambiar el otro para preservar la corrección. Se evalúa en tres ejes: **fuerza** (coste de refactorizar), **localidad** (distancia entre componentes) y **grado** (cuántos consumidores dependen del detalle).

| Tipo de connascence | Naturaleza | Ejemplo práctico | Cómo debilitarla |
|---|---|---|---|
| **Nombre (CoN)** y **Tipo (CoT)** | Estática | Llamar `calculateTax(amount: number)` | Aceptable en contratos públicos entre módulos |
| **Significado (CoM)** | Estática | Códigos mágicos `status === 3` | Reemplazar por uniones discriminadas (`'PAID'`) |
| **Posición (CoP)** | Estática | `createUser(id, name, true, false, 2)` | Pasar un objeto tipado con propiedades con nombre |
| **Orden de ejecución (CoE)** | Dinámica | Debes llamar `init()` antes de `send()` | Exigir el estado válido en el constructor o fábrica |
| **Tiempo (CoTi)** o **Identidad (CoI)** | Dinámica | Dos procesos comparten una caché mutable sin bloqueo | Aislar estado y pasar valores inmutables o eventos |

La regla de localidad es decisiva: una connascence fuerte dentro de una función o módulo pequeño es manejable, pero **entre módulos distintos** dispara los defectos en producción.

## Dividir por capacidad de negocio, no por capa técnica

Organizar la raíz del proyecto por capas técnicas (`/controllers`, `/services`, `/repositories`) oculta el dominio, difumina la propiedad del equipo y favorece importaciones cruzadas. Dividir por **capacidad de negocio** (arquitectura que grita su propósito) mantiene el cambio local y expone una sola puerta de entrada por módulo.

```text
✗ Por capa técnica (cambio disperso)     ✓ Por capacidad de negocio (cambio local)
src/                                     src/
  controllers/                             billing/
    order.controller.ts                      index.ts          <- fachada pública
    invoice.controller.ts                    internal/         <- privado al módulo
  services/                                catalog/
    order.service.ts                         index.ts
    invoice.service.ts                       internal/
  repositories/                            fulfillment/
    order.repo.ts                            index.ts
```

## Regla de dependencias y estabilidad medible

Dos principios clásicos de Robert C. Martin guían el grafo de importaciones:

- **Principio de Dependencias Acíclicas (ADP):** el grafo entre módulos debe ser un DAG sin ciclos; un ciclo convierte dos módulos en uno solo imposible de desplegar o probar por separado.
- **Principio de Dependencias Estables (SDP):** depende en dirección a la estabilidad. La métrica de **inestabilidad** es $I = C_e / (C_a + C_e)$, donde $C_a$ es el acoplamiento aferente (módulos que dependen de ti) y $C_e$ el eferente (módulos de los que dependes). Un núcleo estable tiende a $I = 0$; un adaptador HTTP tiende a $I = 1$.

En ecosistemas TypeScript y Node.js 26, no confíes las fronteras a la memoria en revisiones de código: impónlas en CI con `exports` en `package.json`, `dependency-cruiser` o `eslint-plugin-boundaries`.

:::callout[Regla práctica de fronteras]{type="key"}
Acepta cohesión estrecha dentro del módulo y reduce todo cruce entre módulos a connascence de Nombre y Tipo a través de una fachada pública verificada automáticamente en CI.
:::
