---
title: Observabilidad de aplicaciones con LLM
slug: observabilidad-de-aplicaciones-llm
objective: Construir métricas de observabilidad de cada funcionalidad con LLM (latencia p95, tasa de error y coste) a partir de sus trazas.
minutes: 55
---

## Situación real

Eres ingeniera de plataforma en una empresa de software de recursos humanos. El producto tiene tres funcionalidades con LLM: un **chat** para empleados, el **resumen** de evaluaciones de desempeño y la **extracción** de datos de contratos. Un lunes, soporte recibe quejas de que el chat «se queda pensando» y finanzas pregunta por qué la factura del proveedor subió un 60 % en dos semanas. El panel que tenéis muestra solo el número total de peticiones y la latencia media, que parece normal. Nadie sabe qué funcionalidad gasta más, cuál falla ni por qué. Te piden observabilidad de verdad antes del cierre de mes.

## El concepto

Una aplicación con LLM falla de formas que el monitor de servidores clásico no ve: respuestas lentas pero con código 200, salidas que no cumplen el esquema, límites de cuota del proveedor y costes que crecen con la longitud de los prompts. La **observabilidad** se apoya en tres señales:

1. **Trazas.** Cada petición de usuario genera una traza con un *span* por paso: recuperación de documentos, llamada al modelo, llamada a herramientas y validación. Las convenciones semánticas de **OpenTelemetry para IA generativa** definen atributos estándar como `gen_ai.request.model`, `gen_ai.usage.input_tokens` y `gen_ai.usage.output_tokens`, de modo que cualquier herramienta compatible las entiende.
2. **Métricas** agregadas por funcionalidad, modelo y cliente.
3. **Registros de contenido** (prompts y respuestas) con muestreo, redacción de datos personales y retención limitada.

Las métricas que importan:

| Métrica | Por qué |
|---|---|
| **Latencia p95** (y tiempo hasta el primer token en *streaming*) | La media esconde la cola lenta que sufren los usuarios |
| **Tasa de error por tipo** (*timeout*, límite de cuota, salida inválida) | Cada tipo tiene una corrección distinta |
| **Tokens y coste por funcionalidad y cliente** | Sin desglose no sabes qué optimizar ni a quién facturar |
| **Señales de calidad** (validación a la primera, valoraciones, escalados) | Una respuesta rápida y barata puede ser inútil |

El **percentil 95** por el método de rango más cercano se calcula ordenando las latencias y tomando la que ocupa la posición `techo(0,95 × n)`. Con 20 peticiones, es la posición 19, no la 20.

## Ejemplo trabajado

**Paso 1. Instrumentar.** Cada llamada al modelo crea un *span* con funcionalidad, modelo, latencia, tokens de entrada y salida, estado y tipo de error. Los prompts se guardan solo en el 5 % de las trazas, con datos personales enmascarados.

**Paso 2. Agregar por funcionalidad.** Con una semana de trazas y la tabla de precios por modelo, calculas peticiones, tasa de error, p95 de latencia, coste y error más frecuente de cada funcionalidad. Es lo que implementarás en la práctica.

**Paso 3. Leer el resultado:**

| Funcionalidad | Peticiones | Error | p95 | Coste semanal | Error principal |
|---|---|---|---|---|---|
| chat | 410 000 | 1,2 % | 9 400 ms | 3 900 USD | `rate_limit` |
| resumen | 22 000 | 0,4 % | 6 100 ms | 5 200 USD | `timeout` |
| extracción | 95 000 | 7,8 % | 2 300 ms | 610 USD | `invalid_json` |

Tres hallazgos que la media nunca habría mostrado: el **resumen** es el que más gasta, porque alguien cambió a un modelo mayor sin evaluar el coste; la **extracción** falla casi un 8 % por JSON inválido, que se resuelve con salida estructurada; y el **chat** tiene un p95 de 9,4 segundos por los límites de cuota en hora punta.

**Paso 4. Alertar con objetivos.** Defines objetivos de nivel de servicio por funcionalidad, por ejemplo p95 del chat por debajo de 5 segundos y error de extracción por debajo del 2 %, y alertas cuando el presupuesto de error se consume demasiado rápido.

**Paso 5. Detectar modelos sin precio.** Una funcionalidad empezó a usar un modelo que no está en la tabla de precios: el informe lo señala en lugar de contarlo como coste cero en silencio.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Vigilar solo la latencia media | Quejas de lentitud con un panel «en verde» | Percentiles 95 y 99 por funcionalidad |
| Un único contador de errores | No sabes si fallan las cuotas, la red o el formato | Clasificar por tipo de error |
| Coste total sin desglose | Subidas de factura sin responsable | Coste por funcionalidad, modelo y cliente |
| Guardar todos los prompts sin filtro | Datos personales en los registros | Muestreo, enmascarado y retención limitada |
| Contar como cero el coste de un modelo sin precio | Costes ocultos que aparecen en la factura | Señalar modelos sin precio en el informe |
| Medir solo lo técnico | Respuestas rápidas que no sirven | Añadir señales de calidad a los paneles |

## Criterio profesional

- **Estándares antes que formatos propios.** Instrumentar con OpenTelemetry te permite cambiar de plataforma de observabilidad sin reescribir el código.
- **Muestreo inteligente.** Guarda el contenido completo de todas las trazas con error y de una muestra de las correctas.
- **Coste como métrica de producto.** El coste por tarea completada debe estar en el mismo panel que la latencia y la calidad, porque las decisiones de optimización los equilibran.
- **Trazas para agentes.** En agentes y sistemas multiagente, una traza con un *span* por paso es la única forma de saber por qué se tomó una decisión.

## Checklist

- [ ] Cada llamada al modelo genera un *span* con modelo, tokens, latencia, estado y tipo de error.
- [ ] Mido el p95 de latencia y la tasa de error por funcionalidad, no solo globales.
- [ ] Calculo el coste por funcionalidad con una tabla de precios versionada.
- [ ] Los modelos sin precio aparecen señalados, no como coste cero.
- [ ] El contenido se registra con muestreo, enmascarado y retención limitada.
- [ ] Tengo objetivos de nivel de servicio y alertas por funcionalidad.

:::callout[Idea clave]{type="key"}
Sin trazas por funcionalidad no hay diagnóstico: mide el p95 en lugar de la media, clasifica los errores por tipo y atribuye cada dólar de coste a la funcionalidad que lo genera.
:::
