---
title: 'Análisis de causa raíz: 5 Porqués, Ishikawa, Pareto y Poka-Yoke'
slug: analisis-de-causa-raiz
objective: Diagnosticar causas raíz con 5 Porqués basados en evidencia, diagrama de Ishikawa y Pareto 80/20, y diseñar controles Poka-Yoke.
minutes: 50
---

## Situación real

Inma dirige la calidad de la línea de acondicionamiento de Laboratorios Ébano, que empaqueta medicamentos genéricos. En el último mes se registraron 180 incidencias: etiquetas con un lote equivocado, prospectos que faltan, blísteres dañados. Cada incidencia se cerró con la misma frase: «error humano, se reentrena al turno». Las incidencias no bajan, una de ellas acabó en una retirada de producto y la auditoría interna llega en seis semanas. Inma tiene que demostrar que esta vez el problema se resuelve de verdad.

## El concepto

Los fallos crónicos reaparecen cuando el equipo apaga síntomas o culpa a una persona. En Lean, el **error humano es el síntoma de un proceso vulnerable**, no una causa raíz válida. Un buen análisis de causa raíz (RCA) sigue cuatro pasos: priorizar con datos, explorar hipótesis, demostrar la causa con evidencia y rediseñar el proceso para que el error no pueda repetirse.

**1. Priorizar con Pareto.** Joseph Juran popularizó en la gestión de la calidad el principio de los «pocos vitales»: unas pocas categorías de defecto suelen explicar la mayor parte de las incidencias o del coste. El 80/20 es una orientación, no una ley exacta. Ordena los modos de fallo por **impacto ponderado** (frecuencia × gravedad o coste), no solo por recuento, y ataca primero los dos o tres principales.

**2. Explorar con Ishikawa.** El diagrama de espina de pescado evita la visión de túnel ordenando las hipótesis en seis ramas, las **6M**:

- **Mano de obra:** formación, carga de trabajo y turnos.
- **Maquinaria/sistemas:** equipos, software e impresoras.
- **Método:** procedimientos, secuencia y cambios de formato.
- **Material:** insumos, envases y etiquetas.
- **Medición:** inspecciones, básculas y escáneres.
- **Medio ambiente:** iluminación, ruido y distribución del espacio.

El diagrama no demuestra nada por sí solo. Genera hipótesis que hay que contrastar con datos en el **gemba**, el lugar donde ocurre el trabajo.

**3. Demostrar con los 5 Porqués.** La técnica, asociada a Sakichi Toyoda y Taiichi Ohno, sigue la cadena desde el síntoma hasta la falla del sistema. No exige cinco preguntas exactas: pueden ser tres o siete. En sistemas complejos se abren **ramas paralelas**. Su disciplina central es que cada «porque» se apoye en **evidencia verificada**: registros, muestras físicas u observación directa, nunca suposiciones de despacho.

**La prueba del «por lo tanto».** Al terminar, lee la cadena de abajo arriba, sustituyendo «porque» por «por lo tanto». Si alguna afirmación suena débil o se salta un paso, falta evidencia o se ha omitido una causa concurrente.

**4. Corregir con Poka-Yoke.** Shigeo Shingo formalizó en Toyota los mecanismos **a prueba de errores**: dispositivos que hacen el error imposible o lo detectan al instante, antes de que avance. No todas las contramedidas resisten igual la presión operativa:

| Nivel | Tipo | Ejemplo | Fiabilidad en picos de carga |
|---|---|---|---|
| 1. Prevención | Hace el error física o lógicamente imposible | El sistema no imprime la etiqueta si el lote no coincide con la orden | Muy alta |
| 2. Detección con paro | Detiene la línea al primer desvío | Báscula que para la línea si falta el prospecto | Alta |
| 3. Control visual o lista | Guía el paso correcto | Tablero de sombras o lista de comprobación | Media |
| 4. Recordatorio | Pide «prestar más atención» | Cartel o correo de aviso | Baja, se degrada en semanas |

## Ejemplo trabajado

Inma aplica los cuatro pasos.

1. **Pareto.** De las 180 incidencias, 72 son etiquetas con lote equivocado y 45 son prospectos que faltan: dos categorías suman el 65 % del total y todo el riesgo de retirada. El resto se reparte entre blísteres dañados (27), recuentos erróneos (18) y otras (18).
2. **Ishikawa.** Para el lote equivocado, el equipo propone hipótesis en las 6M: cansancio del turno (mano de obra), plantillas de impresión (maquinaria), cambio de formato (método), rollos de etiquetas (material), inspección visual (medición) e iluminación (medio ambiente).
3. **5 Porqués con evidencia.**
   - ¿Por qué sale un lote equivocado? Porque la impresora usa los datos del lote anterior. La evidencia: en 61 de 72 casos, la etiqueta muestra el lote previo.
   - ¿Por qué conserva el lote anterior? Porque la plantilla se carga a mano tras el cambio de formato. Así consta en el registro de la impresora.
   - ¿Por qué a mano? Porque se elige en una carpeta compartida con nombres casi idénticos. El equipo lo observó en el gemba.
   - ¿Por qué nadie lo detecta? Porque el único control es una inspección visual al final del turno, como dice el procedimiento vigente.
4. **Prueba del «por lo tanto».** Carpeta con nombres casi idénticos, por lo tanto se carga la plantilla equivocada, por lo tanto se imprime el lote anterior. La cadena se sostiene.
5. **Poka-Yoke.** La impresora toma el lote del sistema al escanear la orden de fabricación. La línea no arranca si el lote de la etiqueta no coincide con el de la orden (nivel 1). Para el prospecto, una báscula detiene la línea cuando falta (nivel 2).

Ocho semanas después, las incidencias de lote bajan de 72 a 3 al mes y las de prospecto de 45 a 6. La auditoría encuentra la causa documentada con evidencia, no un reentrenamiento más.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Cerrar con «error humano» | El proceso sigue igual de vulnerable | Buscar la condición que permitió el error |
| Atacar cada fallo aislado | Se dispersa la capacidad | Priorizar con Pareto ponderado |
| Ishikawa como conclusión | Solo son hipótesis | Contrastar en el gemba |
| Porqués basados en suposiciones | La cadena puede ser falsa | Exigir evidencia en cada paso |
| Forzar una sola línea causal | Se pierden causas concurrentes | Abrir ramas paralelas |
| Responder con carteles y reentrenamiento | Se degrada en semanas | Subir al nivel de prevención o detección |

## Criterio profesional

Quien analiza causas con criterio prioriza con datos ponderados, trata el diagrama de Ishikawa como un mapa de hipótesis y exige evidencia en cada porqué. No acepta el «error humano» como conclusión: pregunta qué condición del proceso lo hizo posible. Elige contramedidas del nivel más alto viable, prevención antes que detección y detección antes que avisos, y verifica con datos que la incidencia baja de verdad.

## Checklist

- [ ] Los modos de fallo están ordenados por impacto ponderado.
- [ ] Se ataca primero a los pocos vitales.
- [ ] Hay hipótesis en las seis ramas del Ishikawa.
- [ ] Las hipótesis se contrastan en el gemba.
- [ ] Cada porqué tiene evidencia.
- [ ] La cadena supera la prueba del «por lo tanto».
- [ ] La contramedida es de prevención o de detección con paro.
- [ ] Se mide el efecto después del cambio.

:::callout[Idea clave]{type="key"}
El error humano es un síntoma, no una causa. Prioriza con Pareto, explora con Ishikawa, demuestra con porqués basados en evidencia y diseña el proceso para que el error no pueda repetirse.
:::
