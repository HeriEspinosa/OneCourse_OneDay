---
title: Coste y latencia de los LLM
slug: coste-y-latencia-de-llm
objective: Reducir el coste y la latencia de una funcionalidad con LLM con caché de prompts, enrutado entre modelos y procesamiento por lotes sin perder calidad.
minutes: 55
---

## Situación real

Tu empresa vende un asistente legal para despachos. Procesa un millón de peticiones al mes con un modelo grande y la factura del proveedor es de 25 500 USD mensuales, más de lo que pagan los clientes por esa funcionalidad. Además, el p95 de latencia ronda los 10 segundos y los abogados se quejan. La directora financiera pide reducir el coste a la mitad y producto pide que sea más rápido. Alguien propone «cambiar todo al modelo pequeño y listo». Te piden un plan que no estropee la calidad.

## El concepto

**De qué depende el coste.** Los proveedores cobran por millón de tokens, con precios distintos para la entrada y para la salida. La salida suele costar varias veces más que la entrada, y los **tokens de razonamiento** de los modelos que «piensan» se cobran como salida aunque no los veas. El coste por petición es:

`coste = tokens_entrada × precio_entrada + tokens_salida × precio_salida`

**De qué depende la latencia.** Una petición pasa por cola y red, por el **prellenado** (el modelo procesa toda la entrada, que determina el tiempo hasta el primer token, TTFT) y por la **generación**, token a token. La latencia total es aproximadamente el TTFT más los tokens de salida divididos por la velocidad de generación.

**Las palancas principales:**

| Palanca | Qué hace | Cuidado con |
|---|---|---|
| **Caché de prompts** | El prefijo repetido (instrucciones, herramientas, documentos) se cobra a una fracción del precio y se procesa más rápido | Solo funciona si el prefijo es idéntico: lo variable va al final |
| **Enrutado o cascada** | Las peticiones sencillas van a un modelo pequeño y solo las difíciles al grande | Validar la calidad por categoría con el conjunto de evaluación |
| **Procesamiento por lotes** | Las tareas que no son interactivas se envían a la API de lotes, con un descuento habitual del 50 % y resultados en horas | No sirve para usuarios que esperan |
| **Limitar la salida** | Formatos concisos y un máximo de tokens | No recortar información que el usuario necesita |
| **Esfuerzo de razonamiento** | Ajustar cuánto «piensa» el modelo según la tarea | Las tareas simples no necesitan razonamiento profundo |
| **Caché semántica** | Reutilizar respuestas de preguntas casi iguales | Umbral de similitud, aislamiento por cliente e invalidación |
| ***Streaming*** | Mostrar la respuesta mientras se genera | Mejora la latencia percibida, no el coste |
| **Modelo propio** | Servir un modelo abierto con vLLM, cuantizado | Solo compensa con volumen alto y estable, y equipo para operarlo |

## Ejemplo trabajado

**Paso 1. Línea base.** Cada petición usa 6 000 tokens de entrada (5 000 son instrucciones y plantillas fijas) y 500 de salida. El modelo grande cuesta 3 USD por millón de tokens de entrada y 15 por millón de salida:

`6 000 × 3 ÷ 1 000 000 + 500 × 15 ÷ 1 000 000 = 0,018 + 0,0075 = 0,0255 USD` por petición, es decir, **25 500 USD** al mes.

**Paso 2. Caché de prompts.** Mueves la fecha y el nombre del usuario, que estaban al principio, al final del prompt. Ahora los 5 000 tokens fijos se leen de caché al 10 % del precio (0,3 USD por millón):

`1 000 × 3 ÷ 1 000 000 + 5 000 × 0,3 ÷ 1 000 000 + 0,0075 = 0,003 + 0,0015 + 0,0075 = 0,012 USD`. Total: **12 000 USD**, un 53 % menos. El TTFT también baja, porque el prefijo cacheado no se vuelve a procesar.

**Paso 3. Enrutado con puerta de calidad.** El conjunto de evaluación muestra que el 70 % de las consultas (búsquedas de plazos y resúmenes cortos) las resuelve igual de bien un modelo pequeño, de 0,25 y 1,25 USD por millón. Con caché, esas peticiones cuestan 0,001 USD. Un clasificador ligero las enruta, y si la respuesta no supera la validación, la petición se escala al modelo grande:

`0,7 × 0,001 + 0,3 × 0,012 = 0,0043 USD`. Total: **4 300 USD** al mes, un 83 % menos que al principio.

**Paso 4. Lotes para lo que no es interactivo.** El resumen nocturno de expedientes pasa a la API de lotes, con un 50 % de descuento.

**Paso 5. Latencia.** Con *streaming*, el primer párrafo aparece en menos de un segundo; con caché y modelo pequeño, el p95 baja de 9,8 a 4,1 segundos. Cada cambio se desplegó con canario y se vigiló la tasa de validación.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Cambiar todo al modelo más barato sin evaluar | Sube la tasa de reclamaciones o de escalados | Enrutado por categoría con puerta de evaluación |
| Poner contenido variable al principio del prompt | Tasa de acierto de la caché cercana a cero | Prefijo estable primero, variables al final |
| Caché semántica compartida entre clientes | Un cliente ve respuestas basadas en datos de otro | Aislar la caché por cliente y por permisos |
| Ignorar los tokens de salida y de razonamiento | El coste no baja aunque acortes la entrada | Medir y limitar la salida y el esfuerzo |
| Alojar un modelo propio demasiado pronto | GPU ociosas y un equipo dedicado a mantenerlas | Calcular el punto de equilibrio con volumen real |
| Optimizar sin línea base | No sabes si algo mejoró | Medir coste y latencia por funcionalidad antes |

## Criterio profesional

- **Ninguna optimización sin puerta de calidad.** Un ahorro que empeora las respuestas se paga en clientes perdidos.
- **Piensa en coste por tarea resuelta.** Un modelo barato que necesita tres intentos puede salir más caro que uno grande que acierta a la primera.
- **Presupuesto de latencia por etapa.** Reparte el objetivo entre recuperación, prellenado, generación y validación para saber dónde actuar.
- **Latencia percibida frente a real.** El *streaming* y las respuestas parciales cambian la experiencia aunque el tiempo total sea el mismo.
- **Ordena las palancas por impacto y riesgo.** La caché de prompts suele ser el ahorro más seguro; cambiar de modelo, el más arriesgado.

## Checklist

- [ ] Tengo una línea base de coste por petición y de latencia p95 por funcionalidad.
- [ ] El prompt tiene el contenido estable primero y el variable al final.
- [ ] Las tareas no interactivas usan la API de lotes.
- [ ] El enrutado entre modelos está validado con el conjunto de evaluación y escala en caso de duda.
- [ ] La salida y el esfuerzo de razonamiento están limitados según la tarea.
- [ ] Cualquier caché semántica está aislada por cliente y tiene invalidación.

:::callout[Idea clave]{type="key"}
El coste y la latencia se optimizan con palancas medibles: caché del prefijo estable, modelo pequeño para lo sencillo, lotes para lo que no es interactivo y salidas cortas. Cada palanca pasa por la misma puerta de calidad.
:::
