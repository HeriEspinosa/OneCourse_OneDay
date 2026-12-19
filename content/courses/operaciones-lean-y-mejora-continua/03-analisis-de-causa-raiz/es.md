---
title: 'Análisis de causa raíz: 5 Porqués, Ishikawa, Pareto y Poka-Yoke'
slug: analisis-de-causa-raiz
objective: Diagnosticar causas raíz con 5 Porqués basados en evidencia, diagrama de Ishikawa y Pareto 80/20, y diseñar controles Poka-Yoke.
minutes: 45
---

## Por qué fallan los parches y la culpa individual

Los fallos crónicos —envíos incompletos, errores de dosificación clínica o paros de línea— reaparecen semana tras semana cuando el equipo apaga síntomas o cierra el incidente atribuyéndolo a «error humano». En operaciones Lean, el error humano es un **síntoma de un proceso vulnerable**, nunca una causa raíz válida. El análisis de causa raíz (RCA) riguroso combina priorización cuantitativa, exploración estructurada y rediseño físico o digital a prueba de errores.

## Priorizar con Pareto 80/20 y explorar con Ishikawa

Antes de investigar cada fallo aislado, el **principio de Pareto** (popularizado en gestión de calidad por Joseph Juran) concentra la capacidad de ingeniería sobre los «pocos vitales»: típicamente, alrededor del 20 % de las categorías de defecto explica cerca del 80 % de las incidencias o del costo operativo. Ordena los modos de fallo por **impacto ponderado** (frecuencia × severidad o costo), no solo por conteo bruto, y ataca los dos o tres principales primero.

Con el problema prioritario elegido, el **diagrama de Ishikawa** (espina de pescado) evita la visión de túnel al estructurar hipótesis causales en seis ramas (**6M**): **Mano de obra**, **Maquinaria/Sistemas**, **Método**, **Material**, **Medición** y **Medio ambiente/Entorno**. Un diagrama de Ishikawa nunca demuestra causas por sí solo; genera hipótesis verificables que deben contrastarse con datos reales en el *gemba*.

## 5 Porqués con evidencia (no suposiciones)

Popularizada por Sakichi Toyoda y Taiichi Ohno, la técnica de los **5 Porqués** profundiza más allá del síntoma hasta la falla sistémica. No exige exactamente cinco preguntas —pueden ser tres o siete— y en sistemas complejos suele abrir **ramas causales paralelas** en lugar de una línea única. Su disciplina central es implacable: cada «porque» debe respaldarse con **evidencia verificada** (bitácoras, muestras físicas, auditoría en piso), jamás con conjeturas de oficina.

## Poka-Yoke: diseñar procesos a prueba de fallos

Formalizado por Shigeo Shingo en Toyota, **Poka-Yoke** consiste en introducir mecanismos que vuelvan el error **imposible** (prevención) o lo **detecten al instante** antes de que avance a la siguiente etapa (detección con paro). No todas las contramedidas tienen la misma durabilidad bajo presión operativa:

| Nivel de control | Tipo de contramedida | Ejemplo práctico | Confiabilidad bajo pico de carga |
|---|---|---|---|
| **1. Prevención (Poka-Yoke)** | Hace físicamente o lógicamente imposible el error | Conector asimétrico o bloqueo ERP que impide emitir guía si el código de barras no coincide con el pedido | Muy alta (independiente de la memoria) |
| **2. Detección inmediata (Poka-Yoke)** | Detiene el lote al primer desvío | Báscula en línea que frena la etiqueta de envío cuando falta un cable del kit (±15 g) | Alta (evita propagar el defecto) |
| **3. Control visual / checklist** | Guía el paso correcto y hace visible lo ausente | Tablero de sombras para herramientas o lista de verificación quirúrgica | Media (requiere disciplina sostenida) |
| **4. Recordatorio / reentrenamiento** | Apela a «poner más atención» | Correo de advertencia o cartel sobre la estación de empaque | Baja (se degrada en semanas) |

Compara estos antipatrones frecuentes con un RCA sólido:

- ✗ **Cerrar un incidente en el primer nivel:** «Causa raíz: el operario eligió el frasco equivocado; acción: reentrenar al turno».
- ✓ **Corregir la condición sistémica:** «Los frascos de dos concentraciones comparten anaquel sin código de barras obligatorio; acción: separar ubicaciones y exigir escaneo que bloquee discrepancias».

:::callout[La prueba del «por lo tanto»]{type="tip"}
Al terminar tus 5 Porqués, lee la cadena de abajo hacia arriba cambiando cada «porque» por «por lo tanto». Si la afirmación inversa suena débil o salta pasos lógicos, te falta evidencia directa en el *gemba* o has omitido una causa concurrente.
:::
