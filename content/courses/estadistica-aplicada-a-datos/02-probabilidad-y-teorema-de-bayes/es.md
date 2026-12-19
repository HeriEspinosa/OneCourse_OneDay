---
title: Probabilidad condicional y Teorema de Bayes
slug: probabilidad-y-teorema-de-bayes
objective: Calcular probabilidades posteriores con el Teorema de Bayes y evitar la falacia de la tasa base en alertas y diagnósticos.
minutes: 45
---

## Probabilidad condicional: el orden importa

La probabilidad condicional `P(A | B)` responde cuánto probable es `A` **sabiendo que ocurrió `B`**. Confundir `P(A | B)` con `P(B | A)` es la **falacia de la inversión** (o del fiscal) y causa errores graves al evaluar modelos y pruebas médicas.

En un sistema antifraude, `P(alerta | fraude) = 90 %` mide la **sensibilidad** (*recall*): de cada 100 fraudes reales, el sistema detecta 90. Sin embargo, cuando suena una alerta en operaciones, la pregunta útil es la inversa: `P(fraude | alerta)` —la **precisión** o valor predictivo positivo—. Ambos números pueden diferir en un orden de magnitud.

## La falacia de la tasa base

Ignorar la frecuencia previa del fenómeno (**tasa base** o *prior*) lleva a sobrestimar los positivos reales en eventos raros. Supón una pasarela con 10 000 pagos donde el **0,5 % es fraude** (50 fraudes y 9 950 pagos legítimos). Tu detector tiene **90 % de sensibilidad** y **98 % de especificidad** (2 % de falsos positivos sobre pagos legítimos):

| Grupo real | Casos | Disparan alerta | Sin alerta |
|---|---|---|---|
| **Fraude (0,5 %)** | 50 | **45** (verdaderos positivos) | 5 (falsos negativos) |
| **Legítimo (99,5 %)** | 9 950 | **199** (falsos positivos) | 9 751 (verdaderos negativos) |
| **Total** | 10 000 | **244 alertas** | 9 756 |

De las 244 alertas generadas, solo `45 / 244 = 18,4 %` son fraude real. Más de **cuatro de cada cinco alertas son falsos positivos**, pese a un detector con 90 % de sensibilidad y 98 % de especificidad.

## El Teorema de Bayes paso a paso

El Teorema de Bayes formaliza exactamente ese conteo mediante probabilidades:

```text
P(A | B) = [ P(B | A) · P(A) ] / [ P(B | A) · P(A) + P(B | ¬A) · P(¬A) ]
```

| Término | Nombre | Significado práctico |
|---|---|---|
| `P(A)` | **Prior** (tasa base) | Prevalencia previa del evento antes de observar la señal |
| `P(B \| A)` | **Sensibilidad** (*recall*) | Tasa de verdaderos positivos cuando el evento ocurre |
| `P(B \| ¬A)` | **Tasa de falsos positivos** | `1 − especificidad`; alarmas sobre casos negativos |
| `P(A \| B)` | **Posterior** (precisión) | Probabilidad actualizada de que el evento sea real dada la señal |

Además, Bayes es **secuencial**: la probabilidad posterior tras una primera señal (`18,4 %`) se convierte en el nuevo *prior* si llega una segunda señal independiente (por ejemplo, dispositivo desconocido o validación biométrica fallida).

## Antipatrones en diagnóstico y alertas

- **✗ Evaluar clasificadores desbalanceados con exactitud global (*accuracy*).** Con 0,5 % de fraude, un modelo que dice «legítimo» siempre logra 99,5 % de exactitud y detecta cero fraudes.
- **✓ Reportar sensibilidad junto con tasa de falsos positivos y prevalencia**, o traducirlo directamente a precisión esperada (`VP / (VP + FP)`).
- **✗ Encadenar actualizaciones bayesianas asumiendo independencia sin comprobarla.** Si dos reglas dependen de la misma IP o puntaje, la posterior queda inflada artificialmente.
- **✓ Verificar independencia condicional** o calibrar la verosimilitud conjunta sobre datos históricos.

:::callout[Atajo mental: frecuencias naturales]{type="tip"}
Ante cualquier problema de Bayes, fija una cohorte concreta de 10 000 casos, divídela según la tasa base y aplica sensibilidad y falsos positivos a cada grupo. Contar `VP / (VP + FP)` elimina errores algebraicos y hace intuitiva la influencia de la tasa base.
:::
