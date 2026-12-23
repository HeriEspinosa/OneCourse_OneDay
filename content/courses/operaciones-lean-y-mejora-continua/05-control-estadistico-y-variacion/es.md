---
title: 'Control estadístico de procesos: variación, gráficas XmR y OEE'
slug: control-estadistico-y-variacion
objective: Distinguir causas comunes y especiales de variación con gráficas de control XmR y medir el rendimiento de equipos con OEE sin sobreajustar.
minutes: 50
---

## Situación real

Carmen dirige el almacén de Logística Alcora. Cada mañana mira cuántos pedidos salieron con error el día anterior. Si el número sube, convoca una reunión, busca culpables y cambia algo: otra regla de ubicación, un paso más de verificación, un nuevo turno de revisión. Si baja, felicita al equipo. Después de seis meses así, los errores siguen en torno a 13 al día y el equipo está agotado de cambios. Carmen se pregunta si está mejorando el proceso o solo reaccionando al ruido.

## El concepto

**Toda medida varía.** Walter Shewhart, en los laboratorios Bell en los años veinte, distinguió dos tipos de variación, y W. Edwards Deming los difundió en la gestión:

- **Causas comunes:** el ruido propio del sistema. Muchos factores pequeños hacen que cada día sea algo distinto. Para reducirlas hay que cambiar el sistema, y eso es responsabilidad de la dirección.
- **Causas especiales:** algo concreto e identificable que ha pasado, como una máquina averiada, un lote defectuoso o una persona nueva sin formación. Hay que investigarlas y eliminarlas.

Confundirlas cuesta caro. Tratar el ruido como señal lleva al **sobreajuste** (*tampering*): cambiar el proceso por cada dato. Deming lo mostró con el experimento del embudo: ajustar tras cada resultado aumenta la variación en vez de reducirla. El error contrario es ignorar una señal real.

**La gráfica de control XmR.** Para datos individuales, como un valor por día, se usa la gráfica de valores individuales y rangos móviles:

```text
Media             = promedio de los valores
Rango móvil (mR)  = |valor de hoy − valor de ayer|
mR medio          = promedio de los rangos móviles
Límite superior   = media + 2,66 × mR medio
Límite inferior   = media − 2,66 × mR medio
```

La constante 2,66 sale de la teoría de Shewhart: equivale a tres sigmas estimadas a partir del rango móvil. Los límites salen de los datos del propio proceso. **No son objetivos ni límites de especificación**: dicen lo que el proceso produce, no lo que se desea que produzca.

**Reglas de detección.** Las más usadas, que recoge Donald Wheeler, son dos:

1. **Un punto fuera de los límites:** casi seguro que hay una causa especial.
2. **Una racha de 8 o más puntos seguidos del mismo lado de la media:** el proceso ha cambiado de nivel.

Si no salta ninguna regla, el proceso es **estable y predecible**: los próximos días caerán entre los límites. Que sea estable no significa que sea bueno. Si el nivel es inaceptable, hay que mejorar el sistema con un proyecto de mejora, no reaccionar día a día.

**OEE en equipos.** En operaciones con máquinas, la **eficacia global del equipo** (OEE), difundida por Seiichi Nakajima en el mantenimiento productivo total (TPM), resume tres pérdidas:

```text
OEE = disponibilidad × rendimiento × calidad
```

La **disponibilidad** mide el tiempo que el equipo funciona frente al tiempo planificado. El **rendimiento** compara la velocidad real con la ideal. La **calidad** es la proporción de piezas buenas. Con 90 % × 85 % × 98 %, el OEE es de un 75 %. Lo útil es ver cuál de los tres factores pesa más. El OEE también varía: una gráfica de control indica si un mal día es una señal o ruido.

## Ejemplo trabajado

Carmen recoge los pedidos con error de las últimas semanas y calcula la gráfica.

1. **Datos.** Doce días: 12, 15, 11, 14, 13, 16, 12, 14, 13, 15, 11 y 14. La media es 13,33 y el rango móvil medio, 2,73.
2. **Límites.** 13,33 ± 2,66 × 2,73: el límite inferior es 6,08 y el superior, 20,59.
3. **Lectura.** Ningún punto está fuera de los límites ni hay rachas de 8. Los días de 16 que motivaban reuniones son **ruido**: el proceso es estable alrededor de 13.
4. **Decisión.** Carmen deja de reaccionar a cada día y pone la gráfica en el tablero. Las reuniones diarias se sustituyen por una revisión semanal.
5. **Señal.** Dos semanas después aparece un día con 31 errores, por encima del límite. Ahora sí se investiga en el gemba: una persona recién incorporada no había recibido formación en el escáner. Se corrige la acogida de personas nuevas.
6. **Mejora del sistema.** Para bajar el nivel de 13, el equipo hace un proyecto PDCA sobre la causa principal del Pareto, que son ubicaciones con productos parecidos. Si funciona, aparecerá una racha de 8 puntos por debajo de la media, y entonces se recalculan los límites.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Reaccionar a cada dato | Sobreajuste: aumenta la variación | Actuar solo ante señales |
| Comparar con el día anterior o con la media | Todo parece una tendencia | Usar límites naturales |
| Usar objetivos como límites de control | Mezcla la voz del cliente con la del proceso | Calcular los límites con los datos |
| Buscar culpables en un proceso estable | El problema está en el sistema | Mejorar el sistema |
| No recalcular tras un cambio confirmado | Los límites quedan obsoletos | Recalcular con los datos nuevos |
| Mirar solo el OEE total | Oculta qué pérdida domina | Separar sus tres factores |

## Criterio profesional

Quien gestiona con criterio separa el ruido de la señal antes de actuar. Grafica los datos en orden temporal con sus límites naturales, investiga cuando salta una regla y deja tranquilo al proceso cuando no salta. Sabe que mejorar un proceso estable exige cambiar el sistema y lo asume como responsabilidad de la dirección. Usa el OEE para ver dónde se pierde capacidad, no como una cifra para comparar equipos.

## Checklist

- [ ] Los datos están en orden temporal.
- [ ] Se han calculado la media y el rango móvil medio.
- [ ] Los límites salen de los datos, no de objetivos.
- [ ] Se aplican las reglas: puntos fuera y rachas de 8.
- [ ] Solo se investigan las señales.
- [ ] Un proceso estable pero malo se mejora como sistema.
- [ ] Los límites se recalculan tras un cambio confirmado.
- [ ] El OEE se analiza por factores.

:::callout[Idea clave]{type="key"}
No todo cambio es una señal. Con una gráfica XmR, investiga solo las causas especiales y mejora el sistema para reducir las causas comunes; reaccionar al ruido solo añade variación.
:::
