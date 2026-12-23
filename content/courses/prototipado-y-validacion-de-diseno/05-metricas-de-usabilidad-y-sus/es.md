---
title: 'Métricas de usabilidad: éxito, tiempo y SUS'
slug: metricas-de-usabilidad-y-sus
objective: Calcular tasa de éxito, tiempo en tarea y puntuación SUS, e interpretarlas con muestras pequeñas para comparar rondas de diseño.
minutes: 50
---

## Situación real

Tras dos rondas de pruebas de «Repetir pedido», el product manager de Cestia pregunta a Inés: «¿Cuánto ha mejorado, en números?». Inés tiene notas y vídeos, pero cada miembro del equipo calculó las cifras a su manera. Uno hizo la media de todos los tiempos, incluidos los de quienes se rindieron; otra sumó las respuestas del cuestionario SUS sin invertir las preguntas negativas, y un tercero dijo que «un SUS de 51 es un aprobado». Inés quiere métricas calculadas igual en cada ronda e interpretadas con honestidad.

## El concepto

**Por qué medir.** La observación explica el porqué; las métricas permiten comparar rondas, versiones y productos. Juntas convencen mucho más que cualquiera de las dos por separado.

**Éxito en la tarea.** Es la métrica básica: el porcentaje de participantes que completa la tarea sin ayuda. Hay que definir antes qué cuenta como éxito, por ejemplo «el pedido queda en el carrito con la franja elegida».

**Tiempo en la tarea.** Los tiempos suelen tener una cola larga: unas pocas personas tardan muchísimo. Por eso, con muestras pequeñas, la **mediana** representa mejor que la media. Además, conviene calcularla **solo con los intentos con éxito**: el tiempo de quien se rinde mide otra cosa.

**Facilidad percibida.** La pregunta única de facilidad (*Single Ease Question*) se hace después de cada tarea, en una escala del 1 al 7.

**El cuestionario SUS.** La *System Usability Scale*, creada por John Brooke en 1986, tiene diez afirmaciones que se responden del 1 al 5. Alterna afirmaciones positivas (las impares) y negativas (las pares). Se puntúa así:

```text
Preguntas impares: respuesta − 1
Preguntas pares:   5 − respuesta
SUS = suma × 2,5   (de 0 a 100)
```

Dos advertencias:

- **No es un porcentaje.** Un 70 no significa «70 % de usabilidad».
- **La referencia es 68.** Jeff Sauro, con datos de cientos de estudios, sitúa la media en 68. Por debajo, el producto está por debajo de la media; un 51 está lejos de ser un aprobado.

**Muestras pequeñas: honestidad con la incertidumbre.** Con cinco o seis participantes, las cifras son orientativas. Por ejemplo, con 5 éxitos de 5, el intervalo de confianza del 95 % (método de Wald ajustado) va aproximadamente del 51 % al 100 %. Esto significa:

- **Informar siempre del tamaño de la muestra:** «5 de 5», no «100 %» a secas.
- **Usar las métricas para ver la dirección y el tamaño del cambio,** no para afirmar cifras exactas.
- **Si la decisión exige precisión,** como comparar con un competidor, ampliar la muestra con pruebas no moderadas.

**Comparar rondas igual.** Las mismas tareas, el mismo criterio de éxito y el mismo cálculo. Si algo cambia, las cifras no son comparables.

## Ejemplo trabajado

Inés calcula las dos rondas con el mismo método.

1. **Ronda 1, tarea «repetir pedido».** Seis participantes, dos con éxito: un **33,3 %**. Mediana del tiempo de los dos con éxito: 95 y 120 segundos, es decir, **107,5 s**. Si se hubiera hecho la media con todos, incluidos quienes se rindieron, saldrían 139 s, una cifra que mezcla dos cosas.
2. **SUS de la ronda 1.** Cinco personas respondieron al cuestionario. Para p2, con respuestas 4, 2, 4, 2…, cada impar aporta 3 y cada par aporta 3: suma 30 × 2,5 = **75**. La media de la ronda es **51**, por debajo de 68.
3. **Ronda 2.** Cinco de cinco completan la tarea: **100 %**, con un intervalo aproximado del 51 % al 100 %. La mediana del tiempo baja a **47 s** y el SUS medio sube a **87**.
4. **Lectura honesta.** «La tarea pasa de 2 de 6 a 5 de 5 con éxito, el tiempo mediano se reduce a menos de la mitad y el SUS pasa de 51 a 87. Con estas muestras la mejora es clara en dirección y tamaño, aunque las cifras exactas son orientativas».
5. **Seguimiento.** Tras el lanzamiento, la métrica real es el uso de la función, que pasa del 8 % al 27 % de los clientes recurrentes.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Media de tiempos con abandonos | Mezcla éxito y fracaso | Mediana de los intentos con éxito |
| Sumar el SUS sin invertir las pares | Puntuación incorrecta | Aplicar la fórmula completa |
| Leer el SUS como un porcentaje | Interpretación falsa | Compararlo con la media de 68 |
| «100 %» con cinco participantes | Falsa precisión | Informar de «5 de 5» y la incertidumbre |
| Cambiar tareas entre rondas | No son comparables | Mismas tareas y criterios |
| Solo números, sin observación | No se sabe por qué | Combinar métricas y vídeos |

## Criterio profesional

Quien mide la usabilidad con criterio define el éxito antes de empezar, usa la mediana de los intentos con éxito para el tiempo y calcula el SUS con la fórmula completa. Interpreta el SUS frente a la media de 68, informa siempre del tamaño de la muestra y presenta las cifras como orientativas cuando la muestra es pequeña. Compara rondas con el mismo método y acompaña los números con la observación que los explica.

## Checklist

- [ ] El criterio de éxito está definido antes de la prueba.
- [ ] Se informa del éxito como «x de n».
- [ ] El tiempo es la mediana de los intentos con éxito.
- [ ] El SUS invierte las preguntas pares.
- [ ] El SUS se compara con la media de 68.
- [ ] Se comunica la incertidumbre de las muestras pequeñas.
- [ ] Las rondas usan las mismas tareas y cálculos.
- [ ] Las métricas van acompañadas de observaciones.

:::callout[Idea clave]{type="key"}
Mide igual en cada ronda: éxito como «x de n», mediana del tiempo de los intentos con éxito y SUS con la fórmula completa frente a la media de 68. Con muestras pequeñas, mira la dirección y el tamaño del cambio, no las cifras exactas.
:::
