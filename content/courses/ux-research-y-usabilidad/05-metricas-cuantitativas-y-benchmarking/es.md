---
title: Métricas cuantitativas y benchmarking de UX
slug: metricas-cuantitativas-y-benchmarking
objective: Calcular tasas de éxito con intervalos de confianza, comparar resultados con un benchmark y comunicar la incertidumbre a dirección.
minutes: 50
---

## Situación real

Después de las pruebas cualitativas, dirección de Aprobia pide «un número» para saber si el producto es fácil de usar y si mejora de un trimestre a otro. Hugo prepara una diapositiva: «Recordar aprobación: 100 % de éxito». El dato sale de 5 participantes. En la misma diapositiva, otra tarea tiene un 85 % con 40 participantes, y Hugo la marca en rojo porque está «por debajo» de la tarea del 100 %. Noelia sabe que esa comparación no se sostiene: una tasa calculada con 5 personas tiene un margen de error enorme. Necesita medir bien y explicar la incertidumbre sin perder a dirección.

## El concepto

**Para qué sirve medir.** La investigación cualitativa encuentra problemas y explica por qué ocurren. La cuantitativa responde cuánto: qué parte de los usuarios completa una tarea, cuánto tarda y si una versión es mejor que otra. Un *benchmark* de UX mide las mismas tareas de la misma forma cada cierto tiempo para seguir la evolución.

**Las métricas de un benchmark.**

- **Tasa de éxito:** la métrica más importante. Se define el éxito antes de medir.
- **Tiempo en tarea:** solo de los intentos con éxito. Los tiempos tienen una distribución asimétrica, así que se resumen con la media geométrica o la mediana.
- **Facilidad percibida por tarea:** la **SEQ** (*Single Ease Question*) pregunta tras cada tarea «¿Qué tan fácil o difícil fue?» en una escala de 1 a 7. Según MeasuringU, la media de referencia está en torno a 5,5.
- **Usabilidad percibida del producto:** el cuestionario **SUS**, de 0 a 100, con una media de referencia de 68.

**Toda tasa tiene un intervalo.** Una tasa de éxito con una muestra es una estimación de la tasa real. El **intervalo de confianza** da el rango en el que probablemente está. Con muestras pequeñas, el intervalo clásico de Wald falla. Sauro y Lewis (2005) recomiendan el **Wald ajustado**: al 95 %, equivale aproximadamente a sumar dos éxitos y dos fracasos antes de aplicar la fórmula de Wald.

```text
pAdj = (x + z²/2) / (n + z²)
margen = z · √(pAdj · (1 − pAdj) / (n + z²))
z = 1,96 al 95 %; 1,645 al 90 %
```

Algunos ejemplos al 95 %:

| Resultado | Tasa observada | Intervalo |
|---|---|---|
| 1 de 5 | 20 % | 2 %–64 % |
| 5 de 5 | 100 % | 51 %–100 % |
| 34 de 40 | 85 % | 70,5 %–93,3 % |
| 22 de 40 | 55 % | 39,8 %–69,3 % |

El «100 %» de 5 personas es compatible con una tasa real del 51 %.

**Comparar con una referencia.** MeasuringU sitúa la tasa media de éxito en tareas en torno al **78 %** y la propone como referencia cuando no hay otra; en tareas donde fallar es caro, el objetivo debe ser más alto. La comparación honesta usa el intervalo:

- Si el **límite inferior** supera la referencia, la tarea está por encima.
- Si el **límite superior** queda por debajo, está por debajo.
- Si el intervalo contiene la referencia, el resultado **no es concluyente**: hace falta más muestra o aceptar la incertidumbre.

**Tamaño de muestra.** Para un *benchmark* se suelen necesitar de 20 a 40 participantes por tarea o más; cuanto más estrecho quieras el intervalo, más muestra necesitas. Las pruebas remotas no moderadas lo hacen asequible.

**Comunicar la incertidumbre.** Dirección no necesita fórmulas, pero sí entender el rango. Una barra con su intervalo y una frase como «entre el 70 % y el 93 %; no podemos decir que supere la media» evitan decisiones tomadas sobre ruido.

## Ejemplo trabajado

Noelia organiza un *benchmark* trimestral no moderado con 40 participantes por tarea y referencia del 78 %.

1. **Tareas y éxito.** Cuatro tareas críticas con criterio de éxito verificable: recordar una aprobación, cambiar el aprobador de facturas grandes, delegar aprobaciones durante una ausencia y exportar el informe mensual.
2. **Resultados.** Cambiar el aprobador: 34 de 40 (85 %, intervalo 70,5 %–93,3 %), no concluyente. Delegar: 22 de 40 (55 %, intervalo 39,8 %–69,3 %), por debajo. Exportar: 39 de 40 (97,5 %, intervalo 86 %–100 %), por encima.
3. **La tarea de 5 de 5.** Noelia la mantiene fuera de la comparación y la marca como muestra pequeña: su intervalo va del 51 % al 100 %.
4. **SEQ y tiempo.** Delegar obtiene una SEQ media de 4,1 y una media geométrica de 210 segundos, lo que confirma que es la tarea más difícil.
5. **Decisión.** El equipo prioriza rediseñar la delegación y repite el *benchmark* el trimestre siguiente con las mismas tareas: el éxito sube a 34 de 40 (intervalo 70,5 %–93,3 %): ya no está por debajo de la referencia, aunque todavía no se puede afirmar que la supere.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Presentar el 100 % de 5 personas | El intervalo va del 51 % al 100 % | Reportar siempre el intervalo |
| Usar el Wald clásico con muestras pequeñas | Intervalos mal calibrados | Wald ajustado |
| Comparar tasas sin intervalos | Decisiones sobre ruido | Comparar límites con la referencia |
| Media aritmética del tiempo | La asimetría la distorsiona | Media geométrica o mediana |
| Cambiar las tareas entre mediciones | No se puede comparar | Mismas tareas y mismo criterio |
| Llamar «por debajo» a un resultado no concluyente | Exagera la evidencia | Decir «no concluyente» |

## Criterio profesional

Quien mide la experiencia de usuario con criterio nunca reporta una tasa sin su intervalo de confianza. Usa el Wald ajustado con muestras pequeñas, compara con una referencia explícita y distingue entre «por encima», «por debajo» y «no concluyente». Mantiene las mismas tareas entre mediciones y traduce la incertidumbre a un lenguaje que dirección pueda usar para decidir.

## Checklist

- [ ] El éxito de cada tarea se define antes de medir.
- [ ] Las tareas son las mismas en cada medición.
- [ ] Cada tasa lleva su intervalo de confianza.
- [ ] Se usa el Wald ajustado con muestras pequeñas.
- [ ] Hay una referencia explícita (por ejemplo, 78 %).
- [ ] Los resultados no concluyentes se reportan como tales.
- [ ] El tiempo se resume con media geométrica o mediana.
- [ ] Se combinan éxito, tiempo, SEQ y SUS.

:::callout[Idea clave]{type="key"}
Una tasa de éxito sin intervalo es una opinión con decimales. Calcula el intervalo de Wald ajustado, compáralo con una referencia explícita y di «no concluyente» cuando el intervalo contiene la referencia.
:::
