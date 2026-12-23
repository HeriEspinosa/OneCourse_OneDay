---
title: Pruebas de usabilidad y evaluación de hallazgos
slug: pruebas-de-usabilidad
objective: Diseñar pruebas de usabilidad con tareas realistas, métricas conductuales, escala de severidad y tamaño de muestra adecuado.
minutes: 50
---

## Situación real

Aprobia ha diseñado el flujo de recordatorios de aprobación que salió de las entrevistas. Hugo quiere probarlo «con 5 usuarios, que es lo que dice Nielsen», y ya tiene las tareas escritas: «Entra en Aprobaciones > Pendientes y pulsa "Recordar"». Además, quiere presentar a dirección que «el 80 % de los usuarios lo completa». Noelia ve tres problemas: las tareas dictan los clics, 5 personas no dan para un porcentaje fiable y nadie ha definido qué significa completar la tarea.

## El concepto

**Tareas realistas sin pistas.** Una prueba de usabilidad observa si las personas logran objetivos reales con un prototipo o un producto. El error más común es copiar las etiquetas de la interfaz en la tarea, lo que convierte la prueba en un dictado.

- **Tarea con pistas:** «Entra en Configuración > Facturación y pulsa "Cambiar tarjeta"».
- **Tarea realista:** «La tarjeta de tu equipo caduca esta semana; asegúrate de que el próximo cobro se cargue a la tarjeta terminada en 4821».

Cada tarea debe ser realista, accionable y verificable, con un criterio de éxito escrito antes de la sesión. En las pruebas cualitativas se usa el protocolo de **pensar en voz alta**; como hablar altera el ritmo, en los estudios que miden tiempos la ejecución es silenciosa.

**Moderada o no moderada.**

| Criterio | Moderada (en vivo) | No moderada (remota) |
|---|---|---|
| Ideal para | Prototipos tempranos y flujos complejos | Producto en vivo o prototipos estables |
| Profundidad | Permite repreguntar ante un bloqueo | Solo capta lo que pide la tarea |
| Escala | 5–8 sesiones por ronda | 20–50 o más participantes |
| Riesgo | El moderador interviene demasiado pronto | Tareas mal redactadas arruinan la muestra |

**Métricas conductuales.** La norma ISO 9241-11 define la usabilidad por eficacia, eficiencia y satisfacción. Tres métricas básicas:

- **Tasa de éxito:** quienes completan la tarea sin ayuda, dividido entre los intentos.
- **Tiempo en tarea:** la **mediana** o la media geométrica de los intentos con éxito, porque un solo bloqueo largo distorsiona la media aritmética.
- **Errores:** clics equivocados, callejones sin salida o datos rechazados.

**Severidad.** La escala de Nielsen de 0 a 4 combina frecuencia, impacto y persistencia: 0 no es un problema, 1 cosmético, 2 menor, 3 mayor (retrasa o frustra; alta prioridad) y 4 catastrófico (impide completar la tarea; se corrige antes de lanzar).

**El matiz de los 5 usuarios.** El modelo de Nielsen y Landauer (1993) estima la probabilidad de detectar un problema que afecta a una proporción `p` de usuarios con `n` participantes:

```text
P(detectarlo al menos una vez) = 1 - (1 - p)^n
```

Con `p = 0,31`, el promedio de sus estudios, 5 personas detectan alrededor del **84 %** de los problemas frecuentes, dentro de un **perfil homogéneo** y en pruebas **formativas** que se repiten: probar, corregir, volver a probar. Pero no basta para todo:

- Los problemas poco frecuentes (`p = 0,10`) solo tienen un **41 %** de probabilidad de aparecer con 5 personas.
- Con **perfiles distintos** (quien aprueba y quien administra), hacen falta de 3 a 5 personas por perfil.
- Los **benchmarks cuantitativos** con intervalos de confianza útiles requieren de 20 a 40 participantes o más.

## Ejemplo trabajado

Noelia rediseña la prueba con Hugo.

1. **Tareas.** «Una factura de 2.300 € lleva cinco días sin aprobarse y vence el viernes. Consigue que se apruebe a tiempo». Éxito: se envía un recordatorio a la persona correcta en menos de 3 minutos, sin ayuda.
2. **Ronda 1.** 5 personas que aprueban facturas, moderada, pensando en voz alta. Completan la tarea 3 de 5. Tiempos con éxito: 95, 120 y 140 segundos; mediana, 120.
3. **Hallazgos.** Dos personas no encuentran quién bloquea la factura porque el nombre aparece solo al pasar el ratón (severidad 4). Tres dudan si el recordatorio se envió, porque no hay confirmación (severidad 3).
4. **Corrección y ronda 2.** Con el nombre visible y un mensaje de confirmación, 5 de 5 completan la tarea y la mediana baja a 70 segundos. Aparece un problema nuevo, oculto antes por el bloqueo: el recordatorio no permite añadir una nota (severidad 2).
5. **El dato para dirección.** Noelia no presenta «el 100 %»: con 5 personas el intervalo de confianza es demasiado ancho. Propone una prueba no moderada con 40 participantes para el *benchmark*.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Tareas que dictan los clics | Mide la lectura, no la usabilidad | Objetivos realistas sin etiquetas de la interfaz |
| Éxito sin definir | Cada observador decide distinto | Criterio de éxito escrito antes |
| Media aritmética de tiempos | Un bloqueo la distorsiona | Mediana o media geométrica de los éxitos |
| Porcentajes con 5 personas | Intervalo demasiado ancho | *Benchmark* con 20–40 o más |
| Un solo estudio grande | Los bloqueos ocultan otros problemas | Rondas cortas iterativas |
| Hallazgos sin severidad | No se pueden priorizar | Escala de 0 a 4 |

## Criterio profesional

Quien evalúa usabilidad con criterio escribe tareas que plantean objetivos y no rutas, define el éxito antes de observar y elige entre prueba moderada y no moderada según la pregunta. Usa 5 personas por perfil para encontrar y corregir problemas en rondas, pero no presenta porcentajes con muestras pequeñas: para medir, amplía la muestra y reporta intervalos de confianza.

## Checklist

- [ ] Las tareas son objetivos sin etiquetas de la interfaz.
- [ ] Cada tarea tiene un criterio de éxito escrito.
- [ ] El tipo de prueba encaja con la pregunta.
- [ ] Se mide éxito, tiempo (mediana) y errores.
- [ ] Cada hallazgo tiene severidad de 0 a 4.
- [ ] Hay de 3 a 5 participantes por perfil y por ronda.
- [ ] Los problemas de severidad 3 y 4 se revalidan.
- [ ] Los *benchmarks* usan muestras grandes con intervalos.

:::callout[Idea clave]{type="key"}
Prueba con objetivos reales, no con instrucciones. Cinco personas por perfil bastan para encontrar y corregir problemas en rondas iterativas, pero no para medir: los porcentajes que se presentan a dirección necesitan muestras grandes e intervalos de confianza.
:::
