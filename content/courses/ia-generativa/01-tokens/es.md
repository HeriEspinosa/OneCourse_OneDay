---
title: Tokens, contexto y costes
slug: tokens-contexto-y-costes
objective: Calcular el coste y el presupuesto de contexto de una funcionalidad con LLM a partir de sus tokens de entrada y salida.
minutes: 40
---

## Qué hace realmente un LLM

Un modelo de lenguaje grande (**LLM**) recibe texto y genera la continuación más probable, **token a token**. Un token es un fragmento de texto: una palabra corta, parte de una palabra larga o un signo. Como regla aproximada, en inglés 1 token ≈ ¾ de palabra; el español y el código suelen necesitar **más** tokens por palabra. Cada proveedor ofrece un *tokenizador* o una API para contarlos con exactitud.

## La ventana de contexto

Cada petición tiene un límite de tokens, la **ventana de contexto**, que incluye **todo**: instrucciones del sistema, historial de la conversación, documentos que adjuntas **y** la respuesta que el modelo va a generar.

- Las APIs **no recuerdan** nada entre peticiones: el «chat» funciona reenviando el historial cada vez, así que cada turno cuesta más que el anterior.
- Si la suma excede la ventana, la petición falla o hay que recortar. Por eso se resume el historial y se envían solo los fragmentos relevantes (RAG).

## Cómo se cobra

Los proveedores cobran por **millón de tokens**, con precio distinto para entrada y salida; los de salida suelen costar varias veces más. Los precios cambian a menudo y varían por modelo: consúltalos siempre en la página oficial.

```text
coste = (tokens_entrada × precio_entrada + tokens_salida × precio_salida) / 1 000 000
```

Con 2 000 tokens de entrada a 3 USD/M y 500 de salida a 15 USD/M: (6 000 + 7 500) / 1 000 000 = **0,0135 USD** por petición. Con 40 000 peticiones al día son 540 USD diarios: el coste unitario pequeño se vuelve una partida importante a escala.

## Palancas para controlar calidad y coste

- **`max_tokens`** limita la longitud (y el coste) de la respuesta.
- **Temperatura** baja → respuestas más deterministas, adecuadas para extraer datos; alta → más variedad.
- **Caché de prompts:** muchos proveedores abaratan el prefijo repetido (instrucciones largas, documentos fijos).
- **Salida estructurada** con JSON Schema para que tu código no dependa de interpretar texto libre.
- **Elegir el modelo adecuado:** uno pequeño y rápido para clasificar; uno grande para razonar.

:::callout[El modelo no sabe que no sabe]{type="warning"}
Un LLM puede inventar datos con total seguridad (**alucinación**). Nunca uses su salida para decisiones críticas sin fundamentarla en fuentes y validarla.
:::
