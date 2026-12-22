---
title: Interpretabilidad y equidad de modelos
slug: interpretabilidad-y-equidad
objective: Explicar las predicciones de un modelo con importancia por permutación y valores SHAP y medir su equidad por grupo.
minutes: 55
---

## Situación real

Un banco usa un modelo de gradient boosting para decidir préstamos personales. Una clienta a la que se le ha denegado el crédito reclama y pide saber por qué. Al mismo tiempo, el equipo de riesgos detecta que las solicitudes de algunos barrios se rechazan mucho más que las de otros. La calificación de solvencia es un caso de alto riesgo según el AI Act, y el RGPD da derecho a impugnar decisiones automatizadas. Te piden explicar el modelo, caso a caso y en conjunto, y comprobar si trata de forma justa a todos los grupos.

## El concepto

**Explicaciones globales y locales.** Una explicación **global** dice qué variables pesan más en el modelo en general. Una **local** explica por qué el modelo dio una predicción concreta.

**Importancia por permutación (global).** Se desordena al azar una variable en los datos de validación y se mide cuánto empeora la métrica. Si apenas cambia, el modelo no depende de ella. Funciona con cualquier modelo. Su límite: cuando dos variables están muy correlacionadas, se reparten la importancia y ambas parecen menos relevantes.

**Valores SHAP (locales y globales).** Basados en los valores de Shapley de la teoría de juegos, reparten la predicción entre las variables. Cada valor dice cuánto empuja una variable la predicción respecto al **valor base**, la predicción media. Su propiedad clave es que son **aditivos**: `valor base + Σ SHAP = predicción`. Para modelos de árboles existe un cálculo rápido y exacto, y sumar los valores absolutos de muchos casos da una vista global.

**Lo que no hacen.** Explican el **modelo**, no el mundo: no indican causas. Y una explicación convincente no prueba que el modelo sea justo.

**Equidad por grupo.** Hay varias métricas habituales, y no se pueden cumplir todas a la vez cuando los grupos tienen tasas reales distintas:

| Métrica | Compara entre grupos | Pregunta |
|---|---|---|
| **Paridad de selección** | Tasa de aprobación | ¿Se aprueba en la misma proporción? |
| **Igualdad de oportunidades** | Tasa de verdaderos positivos | ¿Se aprueba igual a quienes sí pagarían? |
| **Probabilidades igualadas** | Verdaderos y falsos positivos | ¿Se acierta y se falla igual? |
| **Calibración** | Probabilidad frente a realidad | ¿Un 20 % de riesgo significa lo mismo en cada grupo? |

Una referencia habitual es la **regla de los cuatro quintos**: un ratio de tasas de selección por debajo de 0,8 merece investigación. Quitar la variable protegida **no basta**, porque otras, como el código postal, pueden actuar como sustitutas. Para medir la equidad hace falta conocer el grupo, con base legal y solo para auditar.

## Ejemplo trabajado

**Paso 1. Explicación local.** La probabilidad media de impago es del **10 %** (valor base) y la de la clienta, del **34 %**. Los valores SHAP en puntos de probabilidad son: ratio deuda/ingresos del 55 %, **+15**; dos impagos en los últimos 12 meses, **+8**; cuatro meses en su empleo actual, **+4**; cliente desde hace ocho años, **−3**. Comprobación: 10 + 15 + 8 + 4 − 3 = **34**.

**Paso 2. Explicación para la clienta.** «Los factores principales fueron su nivel de endeudamiento respecto a sus ingresos y los impagos recientes. Puede aportar información adicional o solicitar la revisión por una persona.»

**Paso 3. Vista global.** La importancia por permutación sitúa en primer lugar el ratio deuda/ingresos y, sorprendentemente, en el cuarto el **código postal**.

**Paso 4. Auditoría de equidad.** Se aprueba al 62 % de las solicitudes del grupo A y al 45 % del grupo B: ratio 45 / 62 ≈ **0,73**, por debajo de 0,8. Entre quienes sí habrían pagado, se aprueba al 85 % del grupo A y al 70 % del grupo B: una brecha de 15 puntos en igualdad de oportunidades.

**Paso 5. Mitigar y volver a medir.** El código postal actuaba como sustituto del grupo. Se sustituye por variables de solvencia directa, se reentrena y se vuelve a medir: la brecha baja a 4 puntos sin pérdida relevante de AUC. Todo queda documentado y la medición por grupo pasa a la monitorización mensual.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Interpretar SHAP como causalidad | «Bajar el código postal reduce el riesgo» | Explicar el modelo, no el mundo |
| Importancia calculada sobre el entrenamiento | Variables sobreajustadas parecen clave | Calcular sobre validación |
| Ignorar las variables correlacionadas | Importancias repartidas que engañan | Agrupar variables correlacionadas al interpretar |
| Quitar la variable protegida y dar el sesgo por resuelto | Brechas por grupo que persisten | Medir por grupo y buscar variables sustitutas |
| Una sola métrica de equidad sin justificar | Conflictos con otras métricas sin explicar | Elegir según el contexto y documentarlo |
| Explicaciones técnicas para el cliente | Valores SHAP que nadie entiende | Motivos principales en lenguaje claro y vía de revisión humana |

## Criterio profesional

- **Explica a cada audiencia lo que necesita.** El regulador quiere método y evidencia; el cliente, motivos claros y cómo recurrir; el equipo, dónde falla el modelo.
- **La equidad se mide, no se supone.** Sin métricas por grupo no puedes afirmar que un modelo es justo.
- **Elige la métrica de equidad con el contexto.** En crédito, igualdad de oportunidades y calibración suelen pesar más; documenta por qué.
- **Monitoriza también la equidad.** La deriva de los datos puede reabrir brechas que estaban cerradas.

## Checklist

- [ ] Calculé la importancia por permutación sobre datos de validación.
- [ ] Puedo explicar cualquier predicción con valores SHAP y comprobar que suman la predicción.
- [ ] No presento las explicaciones como causas.
- [ ] Medí tasas de aprobación y de verdaderos positivos por grupo.
- [ ] Busqué variables sustitutas de atributos protegidos.
- [ ] Documenté la métrica de equidad elegida y la monitorizo en producción.

:::callout[Idea clave]{type="key"}
La importancia por permutación dice en qué se apoya el modelo y los valores SHAP explican cada predicción sumando aportaciones al valor base. Ninguna de las dos indica causas ni garantiza equidad: esa se mide por grupo, se investiga con sus variables sustitutas y se vigila en producción.
:::
