---
title: Métricas de clasificación
slug: metricas-de-clasificacion
objective: Calcular exactitud, precisión, recall y F1 a partir de la matriz de confusión y elegir la métrica según el coste de cada error.
minutes: 50
---

## Situación real

El equipo antifraude de un banco digital presenta su nuevo modelo: «99 % de exactitud». Sin embargo, las pérdidas por fraude no han bajado y atención al cliente recibe cada vez más quejas de tarjetas bloqueadas sin motivo. La directora de riesgos te pide una evaluación independiente: qué detecta de verdad el modelo, cuánto molesta a los clientes buenos y dónde poner el umbral de bloqueo.

## El concepto

**La matriz de confusión.** Un clasificador binario puede acertar o fallar de dos maneras. Contarlas da la matriz de confusión:

| | Predice positivo | Predice negativo |
|---|---|---|
| **Es positivo** | Verdadero positivo (**VP**) | Falso negativo (**FN**) |
| **Es negativo** | Falso positivo (**FP**) | Verdadero negativo (**VN**) |

**Las cuatro métricas básicas:**

```text
exactitud = (VP + VN) / total
precisión = VP / (VP + FP)   → de lo que marqué como positivo, ¿cuánto lo era?
recall    = VP / (VP + FN)   → de todos los positivos reales, ¿cuántos encontré?
F1        = 2 · precisión · recall / (precisión + recall)
```

Si un denominador es 0, por ejemplo porque el modelo nunca predice positivo, la métrica se define como 0.

**Por qué la exactitud engaña.** Con clases **desbalanceadas**, la exactitud premia predecir siempre la clase mayoritaria. Con un 1 % de fraude, decir siempre «no es fraude» da un 99 % de exactitud y un recall de 0.

**El umbral es una decisión de negocio.** Los modelos devuelven una **probabilidad** y tú eliges a partir de qué valor dices «positivo». Bajar el umbral sube el recall y baja la precisión. El umbral correcto es el que minimiza el **coste real** de los errores. Para comparar modelos sin fijar umbral, se usa el área bajo la curva precisión-recall, más informativa que la curva ROC cuando los positivos son pocos.

**Varias clases.** En problemas multiclase, las métricas se calculan por clase y se promedian: la media **macro** trata todas las clases por igual; la **ponderada** pesa cada clase por su frecuencia.

## Ejemplo trabajado

**Paso 1. Los datos.** 10 000 transacciones de validación, 100 de ellas fraudulentas. Un fraude no detectado cuesta 500 € de media y un bloqueo injustificado, 5 € entre revisión manual y molestia al cliente.

**Paso 2. Umbral 0,5.** VP = 60, FN = 40, FP = 140, VN = 9 760.

- Exactitud = (60 + 9 760) / 10 000 = **98,2 %**, menos que la línea base que nunca bloquea (99 %).
- Precisión = 60 / 200 = **30 %**. Recall = 60 / 100 = **60 %**. F1 = 2 · 0,3 · 0,6 / 0,9 = **0,40**.
- Coste = 40 × 500 + 140 × 5 = **20 700 €**.

**Paso 3. Umbral 0,3.** VP = 80, FN = 20, FP = 420, VN = 9 480. Precisión **16 %**, recall **80 %**. Coste = 20 × 500 + 420 × 5 = **12 100 €**.

**Paso 4. Comparar con la línea base.** No bloquear nunca cuesta 100 × 500 = **50 000 €**. El modelo aporta mucho valor aunque su exactitud sea peor que la de la línea base.

**Paso 5. Decidir.** El umbral 0,3 ahorra 8 600 € más que el 0,5 por cada 10 000 transacciones, a cambio de más bloqueos. Se acompaña de una verificación rápida en la aplicación para reducir la molestia de los falsos positivos.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Reportar solo la exactitud con clases desbalanceadas | La línea base trivial saca casi lo mismo | Precisión, recall, F1 y área bajo la curva precisión-recall |
| Usar el umbral 0,5 por defecto | Nadie sabe por qué se eligió | Elegirlo con el coste de cada error |
| Calcular métricas sobre el entrenamiento | Cifras optimistas que no se repiten | Siempre sobre validación o prueba |
| Confundir precisión y recall | Decisiones al revés | Precisión mira las alarmas; recall, los casos reales |
| Promediar clases sin decir cómo | Métricas multiclase incomparables | Indicar si es media macro o ponderada |
| No dividir por segmentos | Un grupo de clientes sufre todos los bloqueos | Calcular las métricas por segmento |
| Tratar las probabilidades como exactas sin comprobarlo | Costes esperados que no se cumplen | Revisar la calibración y recalibrar con validación |

## Criterio profesional

- **Traduce los errores a dinero o a personas.** Un falso negativo y un falso positivo casi nunca cuestan lo mismo.
- **Compara siempre con la línea base.** Una métrica solo significa algo frente a la alternativa más simple.
- **Separa elegir modelo de elegir umbral.** Primero compara modelos con métricas independientes del umbral y después fija el umbral con el coste.
- **Revisa la calibración.** Si el modelo dice un 30 % de riesgo, alrededor de 30 de cada 100 casos así deberían ser positivos. Una probabilidad bien calibrada permite calcular el coste esperado y elegir umbrales con confianza; si no lo está, se recalibra con datos de validación.
- **Comunica en el idioma del negocio.** «Detectamos 8 de cada 10 fraudes y bloqueamos por error a 4 de cada 100 clientes» se entiende mejor que «F1 = 0,27».

## Checklist

- [ ] Calculé la matriz de confusión sobre datos que el modelo no vio.
- [ ] Comparé con la línea base trivial.
- [ ] Reporto precisión, recall y F1, no solo exactitud.
- [ ] Elegí el umbral con el coste real de cada tipo de error.
- [ ] Revisé las métricas por segmento.
- [ ] Expliqué los resultados en términos de negocio.

:::callout[Idea clave]{type="key"}
La exactitud engaña cuando una clase domina. La matriz de confusión, la precisión y el recall muestran qué detecta el modelo y a quién molesta, y el umbral se elige con el coste real de cada error.
:::
