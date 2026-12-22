---
title: Validación y fugas de datos
slug: validacion-y-fugas-de-datos
objective: Diseñar la validación de un modelo con particiones adecuadas, validación cruzada y controles contra fugas de datos.
minutes: 55
---

## Situación real

Una operadora de telefonía quiere predecir qué clientes cancelarán el mes siguiente para ofrecerles una promoción. El primer modelo del equipo obtiene un AUC de 0,99 y la dirección ya habla de presentarlo al consejo. Tienes datos de enero de 2024 a octubre de 2026, y cada mes cancela el 6 % de los clientes. Antes de que nadie prometa nada, te piden confirmar que ese resultado se repetirá en producción.

## El concepto

**Fuga de datos** (*data leakage*): el modelo ve durante el entrenamiento información que **no tendrá** en el momento de predecir. Las métricas salen espectaculares y el modelo fracasa en producción.

| Fuga | Ejemplo |
|---|---|
| **Del objetivo** | Usar «llamadas al departamento de bajas», que solo existen cuando el cliente ya decidió irse |
| **Temporal** | Mezclar al azar meses de 2024 y 2026: el modelo «ve el futuro» al predecir el pasado |
| **De preprocesado** | Rellenar nulos, escalar o codificar con estadísticas de **todos** los datos antes de dividir |
| **Por entidad** | El mismo cliente o paciente en entrenamiento y en validación |

La pregunta para cada variable es: **«¿conoceré este dato en el instante exacto en que tenga que predecir?»**.

**Particiones según los datos:**

- **Aleatoria estratificada:** para ejemplos independientes, manteniendo la proporción de cada clase.
- **Temporal:** para todo lo que evoluciona en el tiempo. Se entrena con el pasado y se valida con el periodo siguiente.
- **Agrupada:** todos los registros de un mismo cliente, paciente o tienda van al mismo lado.

**Validación cruzada.** Con *k* particiones, se entrena *k* veces dejando fuera una parte distinta y se promedian los resultados. Da una estimación más estable y muestra la **variación** entre particiones. Debe respetar la estructura de los datos: estratificada, agrupada o temporal, validando siempre con periodos posteriores. La validación cruzada **no detecta fugas**: si la variable con fuga está en todas las particiones, todas darán resultados espectaculares.

**El preprocesado va dentro de la validación.** Un *pipeline* encadena preprocesado y modelo para que cada paso se ajuste **solo con los datos de entrenamiento** de cada partición. Los hiperparámetros se ajustan con validación, y el conjunto de prueba se usa una sola vez al final.

## Ejemplo trabajado

**Paso 1. Sospechar.** Un AUC de 0,99 en un problema difícil es una alarma. La variable más importante es `llamadas_al_departamento_de_bajas`: fuga del objetivo. Se elimina y se revisan todas las demás con la pregunta clave. El AUC baja a **0,81**.

**Paso 2. Partición temporal.** Se entrena con enero de 2024 a junio de 2026 y se valida con julio a octubre de 2026. La validación cruzada temporal, con cuatro cortes sucesivos, da un AUC de **0,80 ± 0,02**. Con una partición aleatoria salía 0,83: esa diferencia era el futuro filtrándose.

**Paso 3. Preprocesado sin fugas.** La codificación de la tarifa por su tasa media de bajas se calculaba con todos los datos. Se mete en el *pipeline* para que use solo el periodo de entrenamiento de cada corte.

**Paso 4. Métrica para la decisión.** Marketing puede llamar a 2 000 clientes al mes. La promoción cuesta 15 USD y perder un cliente, 400 USD. Se ordenan los clientes por probabilidad y se mide la precisión en los 2 000 primeros. Con un **25 %** de precisión, hay 500 cancelaciones potenciales en la lista. Si la promoción retiene a uno de cada cinco, se salvan 100 clientes, es decir, 40 000 USD, frente a 30 000 USD de coste.

**Paso 5. Comunicar con rangos.** El beneficio depende de la eficacia real de la promoción, que nadie conoce todavía. Se propone un piloto con grupo de control para medirla.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Celebrar un resultado casi perfecto | AUC de 0,99 al primer intento | Revisar la importancia de las variables y su disponibilidad |
| Partición aleatoria con datos temporales | La validación supera mucho al piloto | Partición y validación cruzada temporales |
| Preprocesar antes de dividir | Pequeñas mejoras que no se repiten | Preprocesado dentro de un *pipeline* |
| El mismo cliente a ambos lados | Resultados inflados por memorización | Partición agrupada por entidad |
| Ajustar mirando la prueba | La prueba deja de ser independiente | Ajustar con validación; prueba una vez |
| Comunicar un único número | Promesas que no se cumplen | Rango de variación y supuestos explícitos |

## Criterio profesional

- **Valida como vas a usar el modelo.** La partición debe imitar la situación real de predicción: con qué datos y en qué momento.
- **Desconfía de lo espectacular.** Los resultados demasiado buenos se investigan antes de presentarse.
- **Mide la variación, no solo la media.** Un modelo que oscila mucho entre periodos es un riesgo aunque su media sea buena.
- **Cierra el ciclo con un experimento.** La validación estima; un piloto con grupo de control mide el impacto real.

## Checklist

- [ ] Revisé cada variable con la pregunta «¿la conoceré al predecir?».
- [ ] La partición respeta el tiempo y las entidades.
- [ ] La validación cruzada respeta la estructura de los datos.
- [ ] Todo el preprocesado se ajusta dentro de cada partición.
- [ ] El conjunto de prueba se usó una sola vez.
- [ ] Comuniqué el resultado con su variación y sus supuestos.

:::callout[Idea clave]{type="key"}
Una validación solo vale si imita cómo se usará el modelo: sin información del futuro, con particiones que respetan el tiempo y las entidades, y con el preprocesado dentro de cada partición. Un resultado demasiado bueno casi siempre es una fuga.
:::
