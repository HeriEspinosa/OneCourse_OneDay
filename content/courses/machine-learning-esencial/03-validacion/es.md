---
title: Validación y fugas de datos
slug: validacion-y-fugas-de-datos
objective: Diseñar la validación de un modelo con particiones adecuadas, validación cruzada y controles contra fugas de datos.
minutes: 45
---

## El error que hace brillar a un modelo inútil

Una **fuga de datos** (*data leakage*) ocurre cuando el modelo ve durante el entrenamiento información que **no tendrá** en el momento de predecir. Las métricas salen espectaculares y el modelo fracasa en producción.

| Fuga | Ejemplo |
|---|---|
| **Del objetivo** | Para predecir si un cliente cancelará, usar «motivo de la baja» o «fecha de cancelación» |
| **Temporal** | Mezclar al azar datos de 2024 y 2026: el modelo «ve el futuro» al predecir el pasado |
| **De preprocesado** | Calcular la media para rellenar nulos o escalar con **todos** los datos antes de dividir |
| **Por entidad** | Fotos del mismo paciente en entrenamiento y en validación |

Pregunta clave para cada variable: **«¿conoceré este dato en el instante exacto en que tenga que predecir?»**. Si no, fuera.

## Particiones correctas

- **Aleatoria estratificada:** para datos independientes, manteniendo la proporción de cada clase en cada parte.
- **Temporal:** para todo lo que evoluciona en el tiempo (demanda, fraude, cancelaciones). Se entrena con el pasado y se valida con el periodo siguiente.
- **Agrupada:** todos los registros de un mismo cliente o paciente van al mismo lado.

## Validación cruzada

Con pocos datos, una sola división es ruidosa. La **validación cruzada k-fold** divide los datos en *k* partes, entrena *k* veces dejando fuera una parte distinta y promedia los resultados. Da una estimación más estable y una idea de la variación entre particiones. Para series temporales se usa la variante que siempre valida con periodos posteriores.

## Pipelines: el preprocesado dentro de la validación

En scikit-learn, un `Pipeline` encadena preprocesado y modelo para que cada paso se **ajuste solo con los datos de entrenamiento** de cada partición. Es la forma más sencilla de evitar las fugas de preprocesado.

:::callout[Si es demasiado bueno para ser verdad…]{type="warning"}
Un 99 % de AUC en el primer intento en un problema difícil casi siempre es una fuga. Revisa qué variables tienen más importancia: suelen delatar el dato que no debería estar.
:::
