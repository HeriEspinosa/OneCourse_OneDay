---
title: Embeddings, atención y transformers
slug: embeddings-atencion-y-transformers
objective: Explicar cómo un transformer convierte tokens en embeddings y usa la atención con softmax para predecir el siguiente token.
minutes: 45
---

## Del texto a vectores

Un modelo de lenguaje no lee letras: divide el texto en **tokens** y convierte cada uno en un **embedding**, un vector aprendido de cientos o miles de números. Palabras que se usan en contextos parecidos terminan con vectores parecidos. Como el transformer procesa todos los tokens a la vez, se le añade información de **posición** para que distinga «el perro muerde al hombre» de «el hombre muerde al perro».

## La atención: cada token mira a los demás

En «el banco cerró porque el **río** se desbordó», el significado de «banco» depende de «río». La **autoatención** (*self-attention*) permite que cada token pondere a todos los demás:

1. Cada token genera tres vectores: **consulta** (*query*), **clave** (*key*) y **valor** (*value*).
2. La consulta de un token se compara (producto escalar) con las claves de todos los demás: sale una puntuación por pareja.
3. **Softmax** convierte esas puntuaciones en pesos positivos que suman 1.
4. La nueva representación del token es la media de los valores ponderada por esos pesos.

```text
softmax(zᵢ) = e^zᵢ / Σⱼ e^zⱼ
```

Con dos puntuaciones, 2 y 0: e² / (e² + e⁰) ≈ 7,389 / 8,389 ≈ **0,8808**. El primer token recibe el 88 % de la atención.

Varias **cabezas de atención** en paralelo capturan relaciones distintas (sintaxis, correferencias, temas), y decenas de capas apiladas refinan la representación.

## De la arquitectura a un LLM

El transformer se presentó en 2017 («Attention Is All You Need»). Los LLM actuales son, en su mayoría, transformers **solo decodificador**: en cada paso calculan una distribución de probabilidad sobre el vocabulario y eligen el **siguiente token**, que se añade a la entrada para generar el siguiente.

Dos consecuencias prácticas:

- El coste de la atención crece aproximadamente con el **cuadrado** de la longitud del contexto: ventanas enormes son caras y por eso existen variantes y optimizaciones de atención.
- El modelo genera texto **probable**, no necesariamente verdadero: de ahí las alucinaciones.

:::callout[Temperatura y softmax]{type="tip"}
La temperatura divide las puntuaciones antes del softmax: por debajo de 1 concentra la probabilidad en los tokens más probables y por encima la reparte. Es el mismo parámetro que ajustas al llamar a una API.
:::
