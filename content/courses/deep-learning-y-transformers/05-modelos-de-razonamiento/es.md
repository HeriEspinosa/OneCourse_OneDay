---
title: Modelos de razonamiento
slug: modelos-de-razonamiento
objective: Decidir cuándo usar un modelo de razonamiento y con qué esfuerzo según la calidad, el coste y la latencia medidos en cada tarea.
minutes: 55
---

## Situación real

Tu empresa de software financiero usa LLM en cuatro funciones: clasificar tickets de soporte, extraer datos de facturas, conciliar cuentas que no cuadran y proponer correcciones cuando fallan los tests del código. El director de tecnología ha visto que un nuevo modelo de razonamiento encabeza todas las clasificaciones públicas y quiere migrar las cuatro funciones esta semana, con el esfuerzo máximo. Te pide tu opinión antes de firmar el cambio.

## El concepto

**Cómputo en tiempo de inferencia.** Un modelo de razonamiento genera una cadena interna de razonamiento (*tokens de razonamiento*) antes de responder: plantea el problema, prueba caminos, comprueba resultados y corrige errores. Se entrena con **aprendizaje por refuerzo con recompensas verificables**: en matemáticas, código o lógica, la recompensa depende de si la respuesta es correcta o de si los tests pasan, y el modelo aprende estrategias que lo consiguen.

**El precio de pensar.** Los tokens de razonamiento se cobran como **salida** y añaden **latencia**, aunque el usuario no los vea. Los proveedores ofrecen controles como el **esfuerzo de razonamiento** (bajo, medio, alto), un **presupuesto de tokens** de razonamiento o un modo **adaptativo** en el que el modelo decide cuánto pensar. Importante: en muchas API, el límite máximo de tokens incluye el razonamiento. Si el límite es corto, el modelo puede agotarlo pensando y devolver una respuesta vacía o cortada.

**Cuándo compensa:**

| Tarea | ¿Razonamiento? |
|---|---|
| Problemas de varios pasos con respuesta comprobable (cálculos, conciliaciones, planificación) | Sí, con el esfuerzo que diga la evaluación |
| Código: depurar, corregir, refactorizar | Sí, mejor con los tests como verificador |
| Agentes con muchas herramientas y decisiones encadenadas | A menudo |
| Clasificar, extraer, convertir formatos, chat sencillo | No: un modelo estándar es igual de bueno, más rápido y más barato |

**Otras formas de gastar cómputo en inferencia.** **Autoconsistencia:** generar varias respuestas y quedarse con la mayoritaria. **Mejor de n con verificador:** generar varias candidatas y elegir la que supera una comprobación automática, como los tests. Para medir la fiabilidad conviene distinguir **pass@k** (al menos un acierto en `k` intentos) de **pass^k** (aciertan los `k` intentos).

**Cómo pedirle las cosas.** Con estos modelos funciona mejor dar el **objetivo**, las **restricciones** y el **criterio de éxito** que dictar cada paso. Pedir «piensa paso a paso» es redundante.

**El razonamiento no es una explicación fiable.** El texto del razonamiento puede no reflejar cómo se llegó realmente a la respuesta. Sirve para depurar, pero no como justificación ante usuarios ni como evidencia de auditoría.

## Ejemplo trabajado

**Paso 1. Evaluar por tarea.** Con el conjunto de evaluación de cada función:

| Tarea | Modelo estándar | Razonamiento, esfuerzo alto |
|---|---|---|
| Clasificar tickets | 96 % · 0,4 s | 96 % · 7 s |
| Extraer facturas | 97 % · 1,1 s | 97 % · 9 s |
| Conciliar cuentas (12 pasos) | 58 % · 3 s | 89 % · 25 s |
| Corregir tests que fallan | 41 % · 6 s | 78 % · 40 s |

**Paso 2. Calcular el coste del razonamiento.** Una conciliación produce 300 tokens visibles y 4 000 de razonamiento. Con la salida a 15 USD por millón: `4 300 × 15 ÷ 10⁶ = 0,0645 USD`, frente a `300 × 15 ÷ 10⁶ = 0,0045 USD` sin razonar. Es **14 veces más** en salida, justificado solo donde la calidad sube de verdad.

**Paso 3. Decidir.** Clasificación y extracción se quedan en el modelo estándar. La conciliación pasa al modelo de razonamiento con esfuerzo **medio**, que en la evaluación da un 87 % con la mitad de tokens que el alto. Las correcciones de código usan esfuerzo alto y generan tres candidatas: los tests eligen la buena.

**Paso 4. Configurar con seguridad.** El límite de tokens cubre el razonamiento y la respuesta, y se vigila la tasa de respuestas cortadas por el límite. Hay un tiempo máximo con un mensaje de progreso para el usuario.

**Paso 5. Explicar con evidencia.** Cada conciliación devuelve los apuntes emparejados y las diferencias encontradas, que se pueden comprobar. El razonamiento interno se registra solo para depuración.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Usar razonamiento en todo | Coste y latencia disparados en tareas simples sin mejora | Enrutar por tarea según la evaluación |
| Límite de tokens que no cubre el razonamiento | Respuestas vacías o cortadas | Límite y presupuesto separados; vigilar los cortes por límite |
| Prompts que dictan cada paso | Peor resultado que con un objetivo claro | Objetivo, restricciones y criterio de éxito |
| Mostrar el razonamiento como explicación | Justificaciones que no cuadran con la respuesta | Explicación basada en evidencia comprobable |
| Evaluar con un solo intento | Resultados que cambian entre ejecuciones | Varias ejecuciones y medir pass^k |
| Elegir modelo por un ranking público | No mejora con tus casos | Evaluación propia por tarea |

## Criterio profesional

- **Razonar es una herramienta, no un modelo por defecto.** Se paga en coste y latencia, y solo compensa donde la evaluación muestra la mejora.
- **Ajusta el esfuerzo con datos.** A menudo el esfuerzo medio da casi la misma calidad que el alto con la mitad de coste.
- **Combínalo con verificadores.** Tests, cuadres contables o validaciones de esquema convierten el cómputo extra en fiabilidad medible.
- **Diseña la experiencia para la espera.** Las respuestas de decenas de segundos necesitan progreso visible o procesamiento en segundo plano.

## Checklist

- [ ] Evalué calidad, coste y latencia por tarea con y sin razonamiento.
- [ ] Solo uso razonamiento donde la mejora lo justifica.
- [ ] Ajusté el esfuerzo según la evaluación, no al máximo por defecto.
- [ ] El límite de tokens cubre razonamiento y respuesta, y vigilo los cortes.
- [ ] Uso verificadores automáticos cuando existen.
- [ ] No presento el razonamiento interno como explicación ni como evidencia.

:::callout[Idea clave]{type="key"}
Un modelo de razonamiento cambia tokens, tiempo y dinero por calidad en problemas de varios pasos. Úsalo donde la evaluación lo demuestra, ajusta su esfuerzo, apóyalo en verificadores y no confundas su razonamiento interno con una explicación.
:::
