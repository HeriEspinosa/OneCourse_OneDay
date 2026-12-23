---
title: Probabilidad condicional y Teorema de Bayes
slug: probabilidad-y-teorema-de-bayes
objective: Calcular probabilidades posteriores con el Teorema de Bayes y evitar la falacia de la tasa base en alertas y diagnósticos.
minutes: 50
---

## Situación real

Una fintech compra un detector de fraude que, según el proveedor, «detecta el 90 % de los fraudes y solo se equivoca con el 2 % de los pagos legítimos». El director de riesgos lo activa con una regla: toda alerta bloquea el pago. La primera semana, el equipo de atención recibe cientos de llamadas de clientes legítimos con la tarjeta bloqueada y las redes sociales se llenan de quejas. Al revisar, descubren que **más de cuatro de cada cinco alertas eran falsas**. El detector funcionaba exactamente como prometía el proveedor; el error fue no tener en cuenta lo poco frecuente que es el fraude.

## El concepto

**Probabilidad condicional: el orden importa.** `P(A | B)` responde a qué probabilidad tiene `A` **sabiendo que ocurrió `B`**. Confundir `P(A | B)` con `P(B | A)` es la **falacia de la inversión** (o falacia del fiscal) y causa errores graves al evaluar modelos y pruebas diagnósticas.

En un sistema antifraude, `P(alerta | fraude) = 90 %` es la **sensibilidad** (*recall*): de cada 100 fraudes reales, el sistema detecta 90. Pero cuando suena una alerta, la pregunta útil es la inversa: `P(fraude | alerta)`, la **precisión** o valor predictivo positivo. Ambos números pueden diferir en un orden de magnitud.

**La falacia de la tasa base.** Ignorar la frecuencia previa del fenómeno (**tasa base** o *prior*) lleva a sobrestimar los positivos reales cuando el evento es raro. El Teorema de Bayes formaliza el cálculo correcto:

```text
P(A | B) = P(B | A) · P(A) / [ P(B | A) · P(A) + P(B | ¬A) · P(¬A) ]
```

| Término | Nombre | Significado práctico |
|---|---|---|
| `P(A)` | **Prior** (tasa base) | Frecuencia del evento antes de observar la señal |
| `P(B \| A)` | **Sensibilidad** | Proporción de eventos reales que disparan la señal |
| `P(B \| ¬A)` | **Tasa de falsos positivos** | `1 − especificidad`: alarmas sobre casos negativos |
| `P(A \| B)` | **Posterior** (precisión) | Probabilidad de que el evento sea real dada la señal |

**Frecuencias naturales.** En lugar de manipular fórmulas, se fija una cohorte concreta, por ejemplo 10 000 casos, se reparte según la tasa base y se aplican sensibilidad y falsos positivos a cada grupo. Contar `VP / (VP + FP)` evita errores algebraicos y hace visible el peso de la tasa base.

**Bayes es secuencial.** La probabilidad posterior tras una primera señal se convierte en el nuevo *prior* si llega una segunda señal **independiente**, como un dispositivo desconocido o una verificación biométrica fallida.

## Ejemplo trabajado

La fintech procesa 10 000 pagos, de los que el **0,5 % es fraude**. El detector tiene **90 % de sensibilidad** y **98 % de especificidad** (2 % de falsos positivos):

| Grupo real | Casos | Disparan alerta | Sin alerta |
|---|---|---|---|
| **Fraude (0,5 %)** | 50 | **45** (verdaderos positivos) | 5 (falsos negativos) |
| **Legítimo (99,5 %)** | 9950 | **199** (falsos positivos) | 9751 (verdaderos negativos) |
| **Total** | 10 000 | **244 alertas** | 9756 |

De las 244 alertas, solo `45 / 244 = 18,4 %` son fraude. Con la fórmula se obtiene lo mismo: `0,9 × 0,005 / (0,9 × 0,005 + 0,02 × 0,995) = 0,0045 / 0,0244 ≈ 0,184`.

El equipo de riesgos cambia la regla: una alerta sola ya no bloquea, sino que pide una verificación adicional. Si llega una segunda señal independiente con 80 % de sensibilidad y 5 % de falsos positivos, el *prior* pasa a ser 18,4 % y la posterior sube a `0,8 × 0,184 / (0,8 × 0,184 + 0,05 × 0,816) ≈ 78 %`. Solo entonces se bloquea el pago.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Confundir `P(señal \| evento)` con `P(evento \| señal)` | Confianza excesiva en las alertas | Calcular la precisión con Bayes |
| Ignorar la tasa base en eventos raros | La mayoría de alertas son falsas | Frecuencias naturales sobre una cohorte concreta |
| Evaluar clasificadores desbalanceados con exactitud | Un modelo que nunca alerta logra 99,5 % | Sensibilidad, falsos positivos y precisión |
| Encadenar señales sin comprobar su independencia | Posterior inflada artificialmente | Verificar la independencia o calibrar con datos históricos |
| Usar la tasa base de otro contexto | Precisión real muy distinta a la esperada | Medir la prevalencia en tu propia población |

## Criterio profesional

Un profesional nunca acepta la sensibilidad de un detector como respuesta a «¿cuánto me fío de una alerta?». Pregunta siempre **tres números**: la tasa base en su población, la sensibilidad y la tasa de falsos positivos. Con ellos calcula la precisión esperada y el volumen de alertas, y diseña el proceso en consecuencia: revisión humana, verificación adicional o bloqueo automático. Recuerda además que la tasa base cambia: un detector con buena precisión en una campaña de fraude masivo puede generar casi solo falsas alarmas cuando el fraude vuelve a niveles normales. Por eso conviene revisar la precisión real cada mes con los casos confirmados, no solo en la evaluación inicial.

## Checklist

- [ ] Identifiqué qué probabilidad condicional responde a la pregunta de negocio.
- [ ] Obtuve la tasa base de mi propia población.
- [ ] Calculé la precisión esperada con Bayes o con frecuencias naturales.
- [ ] Estimé cuántas alertas falsas generará el sistema.
- [ ] Comprobé la independencia antes de encadenar señales.
- [ ] Planifiqué revisar la precisión real con casos confirmados.

:::callout[Idea clave]{type="key"}
Una señal fiable sobre un evento raro sigue produciendo muchas falsas alarmas: antes de actuar sobre una alerta, combina sensibilidad, falsos positivos y tasa base con Bayes.
:::
