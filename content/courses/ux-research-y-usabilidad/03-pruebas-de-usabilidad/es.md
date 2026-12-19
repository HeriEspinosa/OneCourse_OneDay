---
title: Pruebas de usabilidad y evaluación de hallazgos
slug: pruebas-de-usabilidad
objective: Diseñar pruebas de usabilidad con tareas realistas, métricas conductuales, escala de severidad y tamaño de muestra adecuado.
minutes: 50
---

## Tareas realistas sin pistas de interfaz

Una prueba de usabilidad observa si las personas logran completar objetivos reales sobre un prototipo (por ejemplo, en Figma) o un producto en producción. El error más común consiste en redactar instrucciones que copian las etiquetas de la interfaz y convierten la prueba en un dictado.

- ✗ **Tarea con pistas de interfaz:** «Entra en Configuración > Facturación y pulsa "Cambiar tarjeta" para guardar tu nueva Visa».
- ✓ **Tarea realista y neutra:** «La tarjeta corporativa de tu equipo caduca esta semana; asegúrate de que el próximo cobro del plan se cargue a la tarjeta terminada en 4821».

Cada escenario debe ser **realista, accionable y verificable** (con un criterio claro de éxito). En sesiones cualitativas se utiliza el protocolo de **pensar en voz alta** (*think-aloud*) para escuchar qué espera el usuario antes de hacer clic; sin embargo, hablar en voz alta altera el ritmo natural, por lo que en estudios **sumativos** de tiempo exacto la ejecución debe ser silenciosa.

## Pruebas moderadas frente a no moderadas

| Criterio | Moderada (en vivo) | No moderada (remota asíncrona) |
|---|---|---|
| **Prototipos ideales** | Prototipos tempranos en Figma o flujos complejos | Producto en vivo o prototipos estables y autocontenidos |
| **Profundidad** | Permite repreguntar en el momento ante dudas o bloqueos | Solo captura lo que la tarea y el cuestionario piden |
| **Velocidad y escala** | Lenta en agenda; ideal para 5–8 sesiones por ronda | Rápida para 20–50+ participantes y *benchmarks* |
| **Riesgo principal** | Sesgo sutil del moderador si interviene demasiado pronto | Tareas mal redactadas o enlaces rotos arruinan la muestra |

## Métricas conductuales y escala de severidad

Siguiendo la norma **ISO 9241-11** (eficacia, eficiencia y satisfacción), combina tres métricas conductuales básicas:

- **Tasa de éxito (*task completion rate*):** porcentaje de participantes que completan la tarea sin asistencia (`completadas / intentos × 100`), diferenciando éxito directo, éxito con rodeo y fallo.
- **Tiempo en tarea (*time on task*):** calcula la **mediana** (o media geométrica) únicamente sobre tareas completadas, ya que un solo bloqueo atípico distorsiona el promedio aritmético.
- **Tasa de errores:** clics en elementos equivocados, rutas sin salida o entradas rechazadas.

Para priorizar correcciones con ingeniería, clasifica cada hallazgo con la **escala de severidad de Nielsen (0–4)** ponderando frecuencia, impacto y persistencia: **0** no es problema, **1** cosmético, **2** menor, **3** mayor (alta prioridad, retrasa o frustra) y **4** catastrófico (bloquea completar la tarea; corregir antes de lanzar).

## El matiz real de la regla de los 5 usuarios

La célebre fórmula binomial de Jakob Nielsen y Thomas Landauer (1993) modela la probabilidad de detectar un problema que afecta a una proporción `p` de usuarios al probar con `n` personas independientes:

```text
P(detectar al menos una vez) = 1 - (1 - p)^n
```

Con `p = 0,31` (promedio observado en sus estudios originales), 5 usuarios descubren alrededor del **84 %** de los problemas frecuentes **dentro de un único segmento homogéneo** en pruebas **formativas iterativas** (probar 5 → corregir → volver a probar 5). No significa que 5 usuarios basten para todo:

- En **benchmarks cuantitativos** con intervalos de confianza útiles suelen requerirse **20 a 40+ participantes**.
- Si el producto tiene **roles distintos** (por ejemplo, comprador y administrador), necesitas 3 a 5 usuarios **por cada perfil diferenciado**.
- Los fallos poco frecuentes (`p = 0,10`) solo tienen un **41 %** de probabilidad de aparecer con 5 personas.

:::callout[Tres rondas de 5 superan a un estudio único de 15]{type="key"}
En evaluación formativa, divide el presupuesto en rondas cortas: probar con 5 usuarios, corregir los fallos de severidad 3 y 4 y volver a probar valida la corrección y destapa problemas secundarios ocultos tras los primeros bloqueos.
:::
