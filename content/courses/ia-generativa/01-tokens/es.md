---
title: Tokens, contexto y costes
slug: tokens-contexto-y-costes
objective: Calcular el coste y el presupuesto de contexto de una funcionalidad con LLM a partir de sus tokens de entrada, de caché, de salida y de razonamiento.
minutes: 50
---

## Situación real

Eres ingeniero de IA en una fintech que ofrece un asistente de soporte dentro de su app. El asistente atiende **40 000 conversaciones al día**, con una media de cuatro turnos cada una. El mes pasado el equipo cambió a un modelo de razonamiento porque resolvía mejor las disputas de cargos, y la factura del proveedor se triplicó aunque las respuestas visibles tenían la misma longitud. La directora financiera te pide para el viernes una estimación mensual defendible y tres medidas concretas para recortar el coste sin perder calidad.

## El concepto

Un modelo de lenguaje lee y escribe **tokens**: fragmentos de texto que pueden ser una palabra corta, parte de una palabra larga o un signo. En inglés, un token equivale a unas tres cuartas partes de una palabra; el español y el código suelen necesitar **más** tokens por palabra. Por eso las estimaciones serias no cuentan palabras: usan el tokenizador del proveedor o el campo `usage` que devuelve cada respuesta.

Cada petición tiene una **ventana de contexto**, el máximo de tokens que el modelo puede manejar a la vez. La ventana incluye **todo**: instrucciones del sistema, definiciones de herramientas, historial, documentos recuperados, la pregunta **y** la respuesta. Además, cada modelo fija un **máximo de tokens de salida**, menor que la ventana.

Los proveedores cobran por millón de tokens y distinguen varios tipos:

| Tipo de token | Qué es | Precio relativo |
|---|---|---|
| **Entrada** | Todo lo que envías en la petición | Referencia |
| **Entrada desde caché** | Un prefijo idéntico a otro enviado hace poco | Una fracción del precio de entrada |
| **Salida** | La respuesta visible | Varias veces el de entrada |
| **Razonamiento** | Lo que un modelo de razonamiento «piensa» antes de responder | **Se factura como salida**, aunque no lo veas |

```text
coste = (entrada × p_entrada + caché × p_caché + (salida + razonamiento) × p_salida) / 1 000 000
```

Dos matices de 2025–2026 que cambian los cálculos:

- **Los tokens de razonamiento** explican la mayoría de las sorpresas en la factura. Muchos proveedores permiten fijar un **esfuerzo de razonamiento** (bajo, medio, alto) o un presupuesto máximo de tokens de pensamiento.
- **Algunas APIs guardan la conversación en el servidor** (por ejemplo, encadenando peticiones con el identificador de la respuesta anterior). Te ahorran reenviar el historial, pero **ese historial sigue contando como tokens de entrada** en cada turno, aunque a menudo se beneficie de la caché.

## Ejemplo trabajado

Precios hipotéticos del modelo de razonamiento: 3 USD por millón de tokens de entrada, 0,30 USD por millón de entrada desde caché y 15 USD por millón de salida.

**Paso 1. Medir un turno típico** con el campo `usage` de 200 conversaciones reales:

- Instrucciones del sistema y herramientas: 3 000 tokens, servidos desde caché.
- Historial medio, documentos recuperados y pregunta: 6 700 tokens de entrada normal.
- Salida: 400 tokens visibles y 1 200 de razonamiento.

**Paso 2. Calcular el coste por turno:**

```text
(6 700 × 3 + 3 000 × 0,30 + 1 600 × 15) / 1 000 000
= (20 100 + 900 + 24 000) / 1 000 000 = 0,045 USD
```

**Paso 3. Escalar:** 40 000 conversaciones × 4 turnos = 160 000 peticiones al día → **7 200 USD diarios**, unos **216 000 USD** en un mes de 30 días. El razonamiento (1 200 tokens × 15 USD/M = 0,018 USD) es el 40 % del coste de cada turno.

**Paso 4. Aplicar una palanca.** El 60 % de las conversaciones son preguntas frecuentes (saldo, horarios, estado de una transferencia). Para esa intención fijas un esfuerzo de razonamiento bajo y el razonamiento cae a 200 tokens: el turno cuesta 0,030 USD. Coste medio: 0,6 × 0,030 + 0,4 × 0,045 = **0,036 USD**, un 20 % menos, sin tocar las disputas de cargos, donde el razonamiento sí aporta.

**Paso 5. Comprobar el presupuesto de contexto.** Con una ventana de 200 000 tokens y 32 000 reservados para la salida (razonamiento incluido), te quedan 168 000 para la entrada. Si las conversaciones largas superan ese límite, resumes el historial antiguo en lugar de recortarlo a ciegas.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Estimar con palabras en lugar de tokens | La factura real supera la estimación un 30–50 % en español | Medir con el tokenizador o con `usage` sobre muestras reales |
| Olvidar los tokens de razonamiento | La factura se dispara al cambiar de modelo con respuestas igual de largas | Leer los tokens de razonamiento en `usage` y limitar el esfuerzo por tarea |
| Romper la caché con un prefijo variable | Tasa de aciertos de caché cercana a cero | Poner lo estable primero (sistema, herramientas, ejemplos) y lo variable al final |
| No reservar espacio para la salida | Respuestas cortadas a mitad, con motivo de parada por longitud | Reservar la salida máxima al calcular el presupuesto de entrada |
| Reenviar el historial completo en cada turno | El coste por turno crece en cada mensaje | Resumir o recortar el historial antiguo |
| Usar el modelo más grande para todo | Coste alto en tareas simples | Enrutar por intención: modelo pequeño para lo simple, grande para lo complejo |

## Criterio profesional

- **Mide, no supongas.** Registra los tokens de cada tipo por funcionalidad y por intención. Una tabla de costes basada en `usage` real es lo que convence a finanzas.
- **Tareas sin prisa, por lotes.** Clasificar dos millones de tickets durante la noche no necesita respuesta inmediata: las APIs por lotes de los principales proveedores cuestan aproximadamente la mitad.
- **Calidad primero, después coste.** Bajar el esfuerzo de razonamiento o cambiar de modelo se valida con un conjunto de evaluación; un 20 % de ahorro no compensa un 5 % más de errores en disputas de cargos.
- **Los precios cambian a menudo.** Guarda los precios en configuración, no en el código, y revísalos cada trimestre en la página oficial del proveedor.

## Checklist

- [ ] Mido los tokens de entrada, caché, salida y razonamiento con datos reales de `usage`.
- [ ] Mi estimación mensual multiplica coste por turno, turnos por conversación y conversaciones por día.
- [ ] El prefijo de mis peticiones es estable para aprovechar la caché.
- [ ] Reservo la salida máxima, razonamiento incluido, al calcular el presupuesto de contexto.
- [ ] Enruto las tareas simples a modelos o esfuerzos de razonamiento más baratos y lo valido con evaluaciones.
- [ ] Tengo alertas de presupuesto por funcionalidad.

:::callout[Idea clave]{type="key"}
El coste de un LLM se calcula, no se adivina: mide los tokens de entrada, caché, salida y razonamiento con datos reales, multiplícalos por su precio y por tu volumen, y actúa sobre la palanca que más pesa.
:::
