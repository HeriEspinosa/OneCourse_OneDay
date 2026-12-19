---
title: Mapeo de flujo de valor, 8 desperdicios y takt time
slug: flujo-de-valor-y-desperdicios
objective: Mapear un flujo de valor (VSM), clasificar desperdicios TIMWOODS y calcular eficiencia de flujo y takt time en una operación real.
minutes: 45
---

## Ver el flujo completo antes de optimizar tareas

La mayoría de los esfuerzos de mejora fracasan porque aceleran tareas aisladas mientras las órdenes pasan el 90 % del tiempo detenidas en colas. El **Value Stream Mapping (VSM)**, derivado de los diagramas de flujo de material e información de Toyota y difundido por Mike Rother y John Shook en *Learning to See*, traza cada paso que transforma una solicitud del cliente en un resultado entregado: tanto el flujo físico o digital como el flujo de información que dispara cada etapa.

Un VSM riguroso nunca se dibuja de memoria en una sala de juntas. Se construye caminando el proceso real (*gemba*), cronometrando tiempos activos, midiendo inventarios acumulados entre etapas y registrando tasas reales de retrabajo. En cada actividad se distinguen tres categorías: **valor agregado (VA)** —transformación por la que el cliente paga y bien hecha a la primera—, **no valor necesario (NNVA)** —controles regulatorios o fiscales exigidos— y **desperdicio puro (NVA)**.

## Los 8 desperdicios Lean (TIMWOODS)

Toyota clasificó originalmente siete desperdicios (*muda*) y la práctica Lean moderna incorporó el octavo: el talento desaprovechado. Reconocerlos por categoría evita confundir síntomas con causas:

| Letra | Desperdicio | Señal típica en logística, planta o salud |
|---|---|---|
| **T** | Transporte | Mover insumos, muestras clínicas o archivos entre bodegas o sistemas sin transformarlos |
| **I** | Inventario | Stock ocioso, lotes sin revisar o cientos de tickets acumulados que ocultan defectos |
| **M** | Movimiento | Desplazamientos innecesarios de personal o saltos manuales entre seis pantallas ERP |
| **W** | Espera | Órdenes detenidas por aprobaciones, resultados de laboratorio o liberación de lotes |
| **O** | Sobreproducción | Producir antes o en lotes mayores a la demanda real; genera los otros siete desperdicios |
| **O** | Sobreprocesamiento | Doble captura de datos, firmas redundantes o precisión superior a la requerida |
| **D** | Defectos | Errores de surtido, facturas rechazadas, retrabajos o devoluciones por daño |
| **S** | Talento desaprovechado | Ignorar las observaciones del equipo operativo al rediseñar turnos o procedimientos |

Taiichi Ohno señaló la **sobreproducción** como el peor desperdicio porque crea inventario artificial, consume capacidad de transporte, exige espacio adicional y esconde defectos hasta que el lote completo falla.

## Eficiencia de flujo y takt time

La **eficiencia de flujo** mide qué proporción del tiempo total de entrega (*lead time*) corresponde a trabajo real de valor agregado:

```text
Eficiencia de flujo (%) = (Tiempo de valor agregado / Lead time total) × 100
Takt time = Tiempo operativo neto disponible / Demanda del cliente en el periodo
```

En operaciones administrativas, logísticas o clínicas sin optimizar, la eficiencia de flujo suele situarse entre el 5 % y el 15 %. Por otro lado, el **takt time** marca el ritmo al que la demanda exige completar una unidad. No es una métrica interna de velocidad: se compara contra el **tiempo de ciclo** (*cycle time*) de cada estación. Si el tiempo de ciclo supera el takt time, la operación acumula atrasos; si es muy inferior sin disciplina pull, el equipo produce en exceso.

Compara estos antipatrones frecuentes con el criterio Lean:

- ✗ **Optimizar un paso rápido:** invertir capital en recortar un 30 % el tiempo de empaque (de 10 a 7 minutos) cuando el pedido espera 3 días por validación documental.
- ✓ **Atacar las colas primero:** eliminar traspasos y aprobaciones redundantes que concentran el 85 % del lead time total.
- ✗ **Confundir takt time con velocidad de máquina:** exigir a los operarios «bajar el takt time» añadiendo personal.
- ✓ **Alinear ciclo al takt:** ajustar el tiempo de ciclo mediante balanceo de carga para igualar el ritmo real de la demanda.

:::callout[Dónde vive el mayor apalancamiento del VSM]{type="key"}
En un proceso con 10 % de eficiencia de flujo, reducir a la mitad el tiempo activo de trabajo solo recorta el lead time en un 5 %. En cambio, reducir a la mitad el tiempo de espera entre estaciones recorta el lead time total en un 45 %, casi siempre sin inversión en maquinaria nueva.
:::
