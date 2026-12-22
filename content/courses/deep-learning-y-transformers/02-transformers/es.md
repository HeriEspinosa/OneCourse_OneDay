---
title: Embeddings, atención y transformers
slug: embeddings-atencion-y-transformers
objective: Explicar cómo un transformer convierte tokens en embeddings y usa la atención con softmax para predecir el siguiente token.
minutes: 50
---

## Situación real

Tu equipo construye un asistente que responde preguntas sobre contratos de 200 páginas. Producto hace tres preguntas que nadie sabe contestar: por qué duplicar el contexto encarece tanto las peticiones, por qué el modelo pasa por alto cláusulas que están en mitad del documento y por qué la misma pregunta, con temperatura 0, no siempre da la misma respuesta. Para decidir con criterio, necesitas saber qué ocurre dentro de un transformer.

## El concepto

**Del texto a vectores.** El modelo divide el texto en **tokens** y convierte cada uno en un **embedding**, un vector aprendido de miles de números. Los tokens que se usan en contextos parecidos acaban con vectores parecidos. Como el transformer procesa todos los tokens a la vez, necesita información de **posición**. Los modelos actuales usan sobre todo **RoPE**, que rota los vectores según la posición para codificar distancias relativas.

**La atención: cada token mira a los demás.** En «el río se desbordó junto al banco», el significado de «banco» depende de «río». En la **autoatención**:

1. Cada token genera una **consulta** (*query*), una **clave** (*key*) y un **valor** (*value*).
2. La consulta de un token se multiplica por las claves de los demás y se divide entre `√d` (la raíz de la dimensión) para que las puntuaciones no crezcan con el tamaño del vector.
3. **Softmax** convierte las puntuaciones en pesos positivos que suman 1: `softmax(zᵢ) = e^zᵢ / Σⱼ e^zⱼ`.
4. La nueva representación del token es la media de los valores ponderada por esos pesos.

Varias **cabezas de atención** trabajan en paralelo y capturan relaciones distintas, como sintaxis, referencias o temas. Cada capa combina atención con una pequeña red densa, y decenas de capas apiladas refinan la representación.

**De la arquitectura a un LLM.** Los LLM actuales son, en su mayoría, transformers **solo decodificador**. Una **máscara causal** impide que cada token mire a los posteriores, y en cada paso el modelo produce una distribución de probabilidad sobre el vocabulario. El siguiente token se elige con **temperatura** y **top-p**: la temperatura divide las puntuaciones antes del softmax, y top-p limita la elección a los tokens más probables hasta sumar una probabilidad `p`.

Tres consecuencias prácticas:

- La atención estándar compara cada token con todos los demás, así que su coste crece con el **cuadrado** de la longitud. Las optimizaciones como FlashAttention reducen la memoria y el tiempo, pero los contextos largos siguen siendo caros.
- Con contextos muy largos, la información en mitad del texto se aprovecha peor que la del principio o el final.
- El modelo genera texto **probable**, no necesariamente verdadero.

## Ejemplo trabajado

**Paso 1. Puntuaciones.** El token «banco» atiende a tres tokens: «el», «río» y él mismo. Con vectores de dimensión 4, los productos escalares de su consulta con las claves son `[0, 4, 2]`.

**Paso 2. Escalado.** Se divide entre `√4 = 2`: `[0, 2, 1]`.

**Paso 3. Softmax.** `e⁰ = 1`, `e² ≈ 7,389` y `e¹ ≈ 2,718` suman 11,107. Los pesos son **0,090** para «el», **0,665** para «río» y **0,245** para «banco». Dos tercios de la atención van a «río»: el modelo ha resuelto que se trata de la orilla, no de una entidad financiera.

**Paso 4. Mezcla de valores.** La nueva representación de «banco» es `0,090 · v_el + 0,665 · v_río + 0,245 · v_banco`.

**Paso 5. Aplicarlo a las tres preguntas de producto.** Duplicar el contexto de 100 000 a 200 000 tokens multiplica por unas 4 las comparaciones de la atención. Las cláusulas de mitad del contrato reciben menos atención útil, así que conviene recuperar solo los fragmentos relevantes. Y con temperatura 0 el modelo elige el token más probable, pero el procesamiento en lotes y la aritmética de las GPU pueden introducir pequeñas diferencias.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Enviar el documento entero «por si acaso» | Coste y latencia altos, respuestas que omiten datos | Recuperar los fragmentos relevantes y ordenarlos |
| Suponer que el modelo lee todo el contexto por igual | Falla con datos situados en mitad del texto | Poner lo importante al principio o al final y evaluar con contexto largo |
| Creer que temperatura 0 garantiza respuestas idénticas | Diferencias entre ejecuciones | Validar la salida y no depender de la repetición exacta |
| Temperatura alta en tareas de extracción | Datos inventados o variables | Temperatura baja y salida estructurada |
| Confundir la ventana de contexto con memoria | El modelo «olvida» conversaciones antiguas | Gestionar el historial y la memoria fuera del modelo |
| Tratar un embedding como una palabra | Búsquedas que fallan con sinónimos o contexto | Entender que el vector depende del contexto de entrenamiento |

## Criterio profesional

- **El contexto es un recurso caro.** Cada token de entrada pasa por todas las capas: selecciona lo que el modelo necesita en lugar de enviarlo todo.
- **Mide con tus datos.** La ventana de contexto anunciada no garantiza que el modelo use bien cada parte; pruébalo con documentos de tu dominio.
- **Ajusta el muestreo a la tarea.** Temperatura baja para extraer y clasificar; más alta solo cuando buscas variedad.
- **Conoce la arquitectura para estimar costes.** Longitud, número de capas y tipo de atención explican la latencia y el precio.

## Checklist

- [ ] Sé explicar consulta, clave, valor y softmax con un ejemplo numérico.
- [ ] Entiendo por qué la atención escala con el cuadrado de la longitud.
- [ ] Envío al modelo solo el contexto relevante y bien ordenado.
- [ ] Elijo temperatura y top-p según la tarea.
- [ ] Evalúo con documentos largos reales antes de confiar en la ventana de contexto.
- [ ] No asumo que una salida probable sea verdadera.

:::callout[Idea clave]{type="key"}
Un transformer convierte tokens en vectores y, capa a capa, deja que cada token pondere a los demás con atención y softmax. Por eso el contexto largo es caro, la posición importa y lo que genera es probable, no necesariamente cierto.
:::
