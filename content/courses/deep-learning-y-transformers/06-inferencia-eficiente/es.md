---
title: Inferencia eficiente de LLM
slug: inferencia-eficiente-de-llm
objective: Calcular la memoria de pesos y de caché KV de un modelo y elegir entre cuantización, batching continuo y decodificación especulativa para servirlo.
minutes: 55
---

## Situación real

Un hospital no puede enviar historias clínicas a una API externa y decide servir un modelo abierto de 8 000 millones de parámetros en su propio servidor, con una GPU de 80 GB. En las pruebas con 5 usuarios todo va bien. El día del piloto, con 50 médicos a la vez, el servidor se queda sin memoria, las peticiones se encolan y cada respuesta avanza a 15 tokens por segundo. El proveedor de hardware propone comprar tres GPU más. Antes de firmar, te toca entender dónde se va la memoria y el tiempo.

## El concepto

**Dos fases con cuellos de botella distintos.** El **prellenado** procesa todo el prompt de una vez y está limitado por el **cómputo**. La **decodificación** genera token a token, y en cada paso hay que leer de memoria todos los pesos. Por eso está limitada por el **ancho de banda de memoria**. Con un solo usuario, una cota superior de la velocidad es:

`tokens/s ≈ ancho de banda ÷ bytes de pesos`

**La memoria tiene dos grandes consumidores:**

1. **Pesos:** `parámetros × bytes por parámetro`. Son 2 bytes en bf16, 1 en FP8 o INT8 y 0,5 en INT4.
2. **Caché KV:** para no recalcular, el modelo guarda las claves y valores de todos los tokens anteriores de cada conversación:

`KV por token = 2 × capas × cabezas KV × dimensión por cabeza × bytes`

La caché crece con la longitud del contexto **y** con el número de usuarios simultáneos. Con contextos largos y mucha concurrencia, suele ocupar más que los propios pesos.

**Las técnicas principales:**

| Técnica | Qué mejora | Cuidado con |
|---|---|---|
| **Cuantización** de pesos (FP8, INT4) | Memoria y velocidad de decodificación | Validar la calidad con tus tareas; el formato depende del hardware |
| **Cuantización de la caché KV** (FP8) | Memoria por usuario | Pequeñas pérdidas en contextos muy largos |
| **Atención de consultas agrupadas** (GQA) | Varias cabezas de consulta comparten claves y valores: la caché KV se reduce | Es una decisión de arquitectura del modelo |
| **Atención paginada** (vLLM) | Gestiona la caché KV en bloques, sin fragmentación | Servidor de inferencia especializado |
| **Batching continuo** | Mete y saca peticiones del lote en cada paso: más rendimiento total | Ajustar el tamaño máximo de lote |
| **Caché de prefijos** | Reutiliza la caché KV de un prompt de sistema común | Solo con prefijos idénticos |
| **Decodificación especulativa** | Un modelo pequeño propone tokens y el grande los verifica en una pasada | La ganancia depende de cuántos se aceptan; el resultado es el mismo |
| **Mezcla de expertos** (MoE) | Cada token activa solo algunos expertos: menos cómputo por token | En memoria hay que cargar **todos** los expertos |

## Ejemplo trabajado

**Paso 1. Pesos.** 8 000 millones × 2 bytes (bf16) = **16 GB**.

**Paso 2. Caché KV por token.** El modelo tiene 32 capas, 8 cabezas KV gracias a GQA y 128 dimensiones por cabeza: `2 × 32 × 8 × 128 × 2 bytes = 131 072 bytes`, unos **128 KiB por token**. Sin GQA, con 32 cabezas, serían 512 KiB.

**Paso 3. Caché KV del piloto.** 50 médicos × 8 000 tokens de contexto = 400 000 tokens × 131 072 bytes ≈ **52,4 GB**. Con los pesos suman 68,4 GB, más la memoria de trabajo: el servidor de 80 GB se queda sin margen y empieza a rechazar o encolar peticiones.

**Paso 4. Optimizar sin comprar hardware.** Con pesos en FP8 (8 GB) y caché KV en FP8 (26,2 GB), el total baja a unos **34 GB**. Un servidor de inferencia con atención paginada y batching continuo atiende a los 50 usuarios en el mismo lote. La caché de prefijos reutiliza el prompt de sistema común.

**Paso 5. Velocidad.** Con un ancho de banda de 3,35 TB/s, leer 16 GB por paso limita a unos 210 tokens/s por secuencia. Con 8 GB en FP8, la cota sube a unos 420. Los 15 tokens/s del piloto se debían a la cola, no al modelo. Antes de abrirlo a todo el hospital, se valida la calidad del modelo cuantizado con el conjunto de evaluación clínico y se hace una prueba de carga midiendo TTFT y tokens/s.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Dimensionar solo por el tamaño de los pesos | Falta de memoria al subir usuarios o contexto | Calcular la caché KV para la concurrencia y el contexto objetivo |
| Servir con un bucle propio en lugar de un servidor de inferencia | Bajo rendimiento y memoria desperdiciada | Usar vLLM u otro servidor con atención paginada y batching continuo |
| Cuantizar sin evaluar | Degradación sutil en tareas críticas | Comparar con el conjunto de evaluación propio |
| Probar con un solo usuario | Todo va bien hasta el día del lanzamiento | Prueba de carga con concurrencia real |
| Creer que un MoE ocupa solo sus parámetros activos | El modelo no cabe en la GPU prevista | Dimensionar memoria por parámetros totales |
| Ventanas de contexto máximas para todos | La caché KV se come la memoria | Limitar el contexto según el caso de uso |

## Criterio profesional

- **Calcula antes de comprar.** Pesos más caché KV para tu concurrencia y contexto dicen cuánta memoria necesitas de verdad.
- **Distingue latencia de rendimiento.** Un usuario quiere un TTFT bajo y tokens rápidos; el negocio quiere muchos usuarios por GPU. El tamaño de lote equilibra ambos.
- **Cada optimización pasa por evaluación.** La cuantización y los cambios de servidor pueden afectar a la calidad.
- **Usa el software especializado.** Los servidores de inferencia modernos ya implementan estas técnicas: configurarlos bien vale más que reinventarlos.

## Checklist

- [ ] Calculé la memoria de pesos según la precisión.
- [ ] Calculé la caché KV para la concurrencia y el contexto objetivo.
- [ ] Uso un servidor de inferencia con atención paginada y batching continuo.
- [ ] Validé la calidad del modelo cuantizado con mis tareas.
- [ ] Hice una prueba de carga midiendo TTFT, tokens/s y errores.
- [ ] Limité el contexto máximo a lo que el caso de uso necesita.

:::callout[Idea clave]{type="key"}
En inferencia, la memoria se va en pesos y en caché KV, y la velocidad de decodificación la marca el ancho de banda. Calcula ambas cosas antes de comprar hardware, y combina cuantización, caché KV eficiente, batching continuo y decodificación especulativa, validando siempre la calidad.
:::
