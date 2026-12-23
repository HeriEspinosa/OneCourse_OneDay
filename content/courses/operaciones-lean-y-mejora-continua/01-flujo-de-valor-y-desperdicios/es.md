---
title: Mapeo de flujo de valor, 8 desperdicios y takt time
slug: flujo-de-valor-y-desperdicios
objective: Mapear un flujo de valor (VSM), clasificar desperdicios TIMWOODS y calcular eficiencia de flujo y takt time en una operación real.
minutes: 50
---

## Situación real

Rosa es jefa de operaciones del almacén de Distribuciones Mediterráneo, que sirve material sanitario a farmacias. Los pedidos tardan cinco días de media en salir y los clientes se quejan. La dirección ha aprobado comprar una máquina que reduce el tiempo de empaquetado de 10 a 7 minutos por pedido. Antes de firmar, Rosa decide seguir un pedido real desde que entra hasta que sale del almacén. Descubre que el pedido pasa casi todo el tiempo esperando: a que alguien valide el crédito del cliente, a que se agrupe con otros pedidos, a que se libere la zona de expedición. El empaquetado no era el problema.

## El concepto

**Ver el flujo completo antes de optimizar tareas.** La mayoría de los esfuerzos de mejora aceleran tareas aisladas mientras el trabajo pasa la mayor parte del tiempo parado en colas. El **mapa de flujo de valor** (*Value Stream Mapping*, VSM), difundido por Mike Rother y John Shook en *Learning to See*, dibuja cada paso desde la petición del cliente hasta la entrega, con los tiempos, las esperas y los flujos de información.

Un VSM se construye **caminando el proceso real** (*gemba*), no de memoria en una sala: se cronometran los tiempos de trabajo, se cuentan los pedidos acumulados entre etapas y se registran los retrabajos. Cada actividad se clasifica como:

- **Valor añadido:** transforma el producto o servicio de una forma que el cliente pagaría.
- **Necesaria sin valor añadido:** no aporta valor directo, pero hoy no se puede eliminar (por ejemplo, un control legal).
- **Desperdicio:** se puede eliminar.

**Los 8 desperdicios (TIMWOODS).** Toyota describió siete desperdicios (*muda*) y la práctica Lean moderna añadió un octavo, el talento desaprovechado:

| Letra | Desperdicio | Ejemplo |
|---|---|---|
| **T** | Transporte | Mover material o documentos sin transformarlos |
| **I** | Inventario | Stock parado, pedidos acumulados que esconden errores |
| **M** | Movimiento | Desplazamientos innecesarios de personas o saltos entre seis pantallas |
| **W** | Espera | Pedidos parados por aprobaciones o recursos |
| **O** | Sobreproducción | Producir antes o más de lo que pide la demanda |
| **O** | Sobreprocesamiento | Doble registro de datos, firmas redundantes |
| **D** | Defectos | Errores, devoluciones, retrabajo |
| **S** | Talento desaprovechado | Ignorar las ideas de quienes hacen el trabajo |

Taiichi Ohno consideraba la **sobreproducción** el peor desperdicio, porque genera los demás: inventario, transporte, espacio y defectos ocultos.

**Eficiencia de flujo y takt time.**

```text
Eficiencia de flujo (%) = tiempo de valor añadido ÷ tiempo total de entrega × 100
Takt time = tiempo disponible neto ÷ demanda del cliente en el periodo
```

En procesos administrativos y logísticos sin mejorar, la eficiencia de flujo suele estar entre el 5 % y el 15 %. El **takt time** marca el ritmo al que la demanda exige completar una unidad. No es una meta de velocidad: se compara con el **tiempo de ciclo** de cada paso. Si un paso tarda más que el takt, no da abasto; si tarda mucho menos, puede estar sobredimensionado.

## Ejemplo trabajado

Rosa dibuja el VSM del pedido de una farmacia:

1. **Tiempo total de entrega:** 5 días laborables de 8 horas = 40 horas.
2. **Tiempo de valor añadido:** preparar, empaquetar y etiquetar suman 3 horas en el conjunto de la operación.
3. **Eficiencia de flujo:** 3 ÷ 40 = **7,5 %**.
4. **Dónde está el tiempo:** 16 horas esperando la validación de crédito, 12 horas esperando que se agrupen pedidos para la ruta y 6 horas esperando espacio en expedición.
5. **Takt time:** el almacén tiene 450 minutos netos al día y 300 pedidos diarios: 450 ÷ 300 = **1,5 minutos por pedido**.

Si se compra la máquina, el tiempo total apenas baja: 3 minutos menos por pedido en un proceso de 40 horas. En cambio, automatizar la validación de crédito para clientes habituales y crear dos salidas de ruta al día eliminaría unas 22 horas de espera.

Rosa presenta el VSM a la dirección, se aplaza la compra de la máquina y, en dos meses, el tiempo total baja de 5 a 2 días.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Acelerar un paso rápido | Las esperas siguen dominando | Atacar primero las colas |
| Dibujar el VSM de memoria | Refleja cómo se cree que funciona | Caminar el proceso real |
| Confundir takt time con velocidad | Se añade personal sin sentido | Comparar el tiempo de ciclo con el takt |
| Ignorar a quien hace el trabajo | Talento desaprovechado | Incluir al equipo en el mapa |
| Producir en lotes grandes | Genera inventario y esconde errores | Lotes ajustados a la demanda |
| Medir solo tiempos de trabajo | No se ve la espera | Medir el tiempo total de entrega |

## Criterio profesional

Quien mejora operaciones con criterio mira el flujo completo antes de tocar una tarea. Construye el mapa observando el trabajo real, con datos y con las personas que lo hacen. Distingue el valor añadido del desperdicio y busca primero las esperas, que suelen concentrar la mayor parte del tiempo. Usa el takt time para equilibrar la capacidad con la demanda, no para presionar al equipo. Y se pregunta siempre si una inversión ataca el verdadero problema del flujo.

## Checklist

- [ ] El VSM se ha construido caminando el proceso real.
- [ ] Están medidos los tiempos de trabajo y de espera.
- [ ] Cada actividad está clasificada.
- [ ] Los desperdicios están identificados con TIMWOODS.
- [ ] Se ha calculado la eficiencia de flujo.
- [ ] Se ha calculado el takt time.
- [ ] Los tiempos de ciclo se comparan con el takt.
- [ ] Las mejoras atacan primero las esperas.

:::callout[Idea clave]{type="key"}
El mayor apalancamiento está en las esperas, no en acelerar tareas. Con una eficiencia de flujo del 10 %, reducir a la mitad el tiempo de trabajo recorta el plazo total un 5 %; reducir a la mitad las esperas lo recorta un 45 %.
:::
