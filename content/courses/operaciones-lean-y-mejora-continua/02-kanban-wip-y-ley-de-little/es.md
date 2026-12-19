---
title: Sistemas pull Kanban, límites WIP y Ley de Little
slug: kanban-wip-y-ley-de-little
objective: Configurar límites WIP en un sistema pull Kanban, localizar cuellos de botella y calcular lead time, throughput y WIP con la Ley de Little.
minutes: 50
---

## De empujar trabajo (push) a jalar por capacidad (pull)

Cuando una operación trabaja bajo esquema **push**, cada etapa libera trabajo según pronósticos o disponibilidad local sin verificar si la etapa siguiente puede absorberlo. El resultado son colas invisibles, cambio de contexto y plazos erráticos. Un sistema **Kanban** invierte esa señal mediante flujo **pull**: cada estación toma un nuevo elemento solo cuando libera capacidad por debajo de su **límite WIP** (*Work in Progress*).

Un tablero Kanban real no es una lista de pendientes; exige **políticas de salida explícitas** en cada columna y **límites WIP estrictos** por etapa activa. Cuando una columna llega al tope, se frena todo nuevo inicio y el equipo colabora (*swarming*) para desbloquear y terminar lo abierto: «deja de empezar, empieza a terminar».

| Dimensión | Sistema push tradicional | Sistema pull (Kanban) |
|---|---|---|
| **Disparador de inicio** | Pronóstico, cuota local o disponibilidad aguas arriba | Capacidad libre confirmada aguas abajo bajo límite WIP |
| **Comportamiento de colas** | Crecen sin tope frente a las etapas lentas | Acotadas explícitamente; cualquier saturación salta a la vista |
| **Respuesta a bloqueos** | Se inician más tareas en paralelo para «no quedar ociosos» | Se frena la entrada y el equipo resuelve el bloqueo primero |
| **Efecto en el lead time** | Volátil y creciente a medida que aumenta el WIP | Predecible y estable, controlado directamente por el WIP |

## La Ley de Little como palanca de flujo

Formulada por John D. C. Little (1961), la **Ley de Little** vincula tres promedios operativos en cualquier sistema estable:

```text
WIP = Throughput × Lead Time
Lead Time = WIP / Throughput
Throughput = WIP / Lead Time
```

Si un equipo sostiene un **throughput** de 10 pedidos por día y mantiene 60 pedidos abiertos (WIP), el **lead time** promedio será de 6 días. Duplicar el WIP sin ampliar el cuello de botella nunca duplica el throughput: solo duplica el plazo de entrega y añade coste de cambio de contexto. Limitar el WIP es la palanca más rápida y barata para acortar entregas.

## Teoría de restricciones (TOC) y cuellos de botella

Todo flujo tiene al menos una restricción o **cuello de botella** que dicta la tasa máxima de salida del sistema completo. Eliyahu Goldratt sintetizó en *La Meta* cinco pasos de enfoque para gestionarlo:

1. **Identificar** la restricción real donde se forma la cola persistente.
2. **Explotar** la restricción: cero tiempos muertos, insumos sin defectos y descargar tareas rutinarias.
3. **Subordinar** el resto del flujo al ritmo del cuello de botella con límites WIP aguas arriba.
4. **Elevar** la capacidad con inversión solo tras explotar el cuello de botella.
5. **Repetir** el ciclo evitando inercia cuando la restricción se desplace.

Compara estos antipatrones frecuentes con el manejo riguroso de restricciones:

- ✗ **Subir el límite WIP cada vez que una columna se llena:** destruye la señal de alerta y devuelve al equipo al caos push.
- ✓ **Respetar el tope WIP como alarma operativa:** reasignar ayuda temporal al bloqueo hasta vaciar la columna.
- ✗ **Invertir en acelerar una estación que no es cuello de botella:** solo infla el inventario acumulado frente a la restricción real.
- ✓ **Proteger y subordinar al cuello de botella:** una hora perdida en la restricción se pierde para todo el negocio; una hora ganada fuera de ella es un espejismo.

:::callout[Supuestos de estabilidad de la Ley de Little]{type="warning"}
La Ley de Little describe promedios en **estado estacionario**: la tasa de llegada debe ser similar a la de salida en la ventana medida, las unidades deben coincidir y los ítems no pueden abandonarse a mitad de camino sin contabilizarlos. Si entran más solicitudes de las que salen, el WIP crece indefinidamente y la fórmula subestima el tiempo real que esperarán los nuevos pedidos.
:::
