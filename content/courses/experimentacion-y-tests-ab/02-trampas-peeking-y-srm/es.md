---
title: 'Trampas reales: peeking, SRM, novedad e interferencia'
slug: trampas-peeking-y-srm
objective: Detectar fallos de validez interna como peeking, SRM, efecto novedad, interferencia de red y comparaciones múltiples en tests A/B.
minutes: 50
---

## Situación real

Andrés es analista de datos en Tiquet, una aplicación de venta de entradas para conciertos. El equipo revisa cada mañana el panel del test de la nueva ficha de evento. El cuarto día, el p-valor baja de 0,05 y alguien propone parar y lanzar. Andrés se fija en otra cosa: el test estaba configurado al 50/50, pero hay 50 850 usuarios en control y 49 150 en la variante. Además, el equipo ha revisado 20 segmentos y celebra que «en Android de gama baja sube un 12 %». El resultado parece demasiado bueno.

## El concepto

**Peeking: mirar y parar.** Las pruebas estadísticas clásicas (prueba *z*, *t*) garantizan un 5 % de falsos positivos **solo si se mira el resultado una vez**, al alcanzar la muestra prevista. Si se revisa cada día y se para en cuanto aparece p < 0,05, el ruido tiene muchas oportunidades de cruzar el umbral: con revisiones diarias durante semanas, los falsos positivos pueden pasar del 5 % al 20–30 % o más, y el efecto anunciado se exagera.

Si hace falta poder parar antes, se usan métodos pensados para mirar a menudo: **pruebas secuenciales por grupos** con fronteras de gasto de alfa (O'Brien-Fleming, Pocock) o **p-valores siempre válidos** (mSPRT, secuencias de confianza).

**SRM: el reparto no cuadra.** Hay *Sample Ratio Mismatch* cuando el reparto real de usuarios difiere del configurado más de lo que explica el azar. Se comprueba con la prueba chi-cuadrado:

```text
χ² = Σ (observado − esperado)² ÷ esperado
```

Con dos grupos, se suele usar un umbral estricto de p < 0,001, que equivale a χ² > 10,83. Un SRM casi nunca es mala suerte: indica un fallo de asignación o de medición. Causas típicas:

- Redirecciones que fallan en una variante.
- Errores de JavaScript antes de registrar la exposición.
- Caché o CDN que sirve la variante equivocada.
- Filtrado de bots distinto en cada grupo.
- La exposición se registra después de un evento que el propio cambio afecta.

Con SRM, el resultado **no es válido**. No se arregla recortando al azar el grupo grande: hay que encontrar la causa, corregirla y repetir el test.

**Efecto novedad o primacía.** Los usuarios habituales pueden hacer clic por curiosidad (novedad) o rechazar el cambio al principio (primacía), y el efecto cambia con los días. Se detecta separando usuarios nuevos y recurrentes y mirando la evolución del efecto durante dos a cuatro semanas.

**Interferencia entre grupos.** Si el tratamiento afecta al control —repartidores o inventario compartido en un *marketplace*, redes sociales, presupuestos de puja—, se rompe el supuesto de independencia (SUTVA). Se usa **aleatorización por grupos** (ciudad, mercado) o diseños **switchback**, que alternan ventanas de tiempo.

**Comparaciones múltiples.** Mirar muchas métricas o segmentos multiplica los falsos positivos: la probabilidad de al menos uno es 1 − 0,95^m. Con 20 comparaciones, un **64 %**. Se mantiene una sola OEC prerregistrada y en los análisis exploratorios se corrige con **Bonferroni** (α ÷ m) o **Benjamini-Hochberg**, y se replica lo que se encuentre.

**Ley de Twyman:** cualquier cifra que parezca interesante o sorprendente probablemente es un error.

## Ejemplo trabajado

Andrés para la discusión y revisa en orden:

1. **SRM.** Esperado: 50 000 por grupo. χ² = (850² + 850²) ÷ 50 000 = **28,9**, muy por encima de 10,83 (p < 0,001). El resultado no es válido.
2. **Causa.** Al desglosar por dispositivo, faltan unos 1 700 usuarios de la variante en Android antiguo: la nueva ficha lanza un error de JavaScript antes de registrar la exposición. Esos usuarios, probablemente los que peor convierten, desaparecen del análisis y la variante parece mejor.
3. **Peeking.** Aunque no hubiera SRM, parar el cuarto día por p < 0,05 no es válido: el plan era de 14 días.
4. **Segmentos.** El «+12 % en Android de gama baja» es uno de 20 cortes. Con Bonferroni, el umbral sería 0,05 ÷ 20 = 0,0025, y el segmento no lo supera.

El equipo corrige el error, hace un **test A/A** de una semana para comprobar que el reparto es correcto y relanza el experimento con revisión al final de las dos semanas. El efecto real es de +2 %, dentro del ruido.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Parar en cuanto p < 0,05 | Falsos positivos muy por encima del 5 % | Muestra fija o métodos secuenciales |
| Ignorar el SRM | Se decide con datos sesgados | Comprobar el SRM antes de leer resultados |
| Recortar el grupo grande | No elimina el sesgo | Encontrar la causa y repetir |
| Medir solo los primeros días | El efecto novedad engaña | Observar 2–4 semanas y separar nuevos y recurrentes |
| Aleatorizar por usuario con recursos compartidos | El control también se ve afectado | Grupos o switchback |
| Buscar el segmento ganador | Comparaciones múltiples | OEC prerregistrada y correcciones |

## Criterio profesional

Quien analiza experimentos con criterio comprueba primero que el test es válido y solo después mira el efecto. Trata un SRM como un fallo técnico que invalida el resultado. Respeta la duración prevista o usa métodos secuenciales cuando necesita parar antes. Sospecha de los resultados demasiado buenos, separa usuarios nuevos y recurrentes, y elige la unidad de aleatorización pensando en la interferencia. Y trata los hallazgos en segmentos como hipótesis para un nuevo test, no como conclusiones.

## Checklist

- [ ] El test se revisa al final o con un método secuencial.
- [ ] Se comprueba el SRM antes de leer resultados.
- [ ] Un SRM lleva a investigar y repetir, no a corregir los datos.
- [ ] Se hizo un test A/A cuando la configuración era nueva.
- [ ] Se separan usuarios nuevos y recurrentes.
- [ ] La unidad de aleatorización evita la interferencia.
- [ ] Hay una sola OEC prerregistrada.
- [ ] Los segmentos exploratorios se corrigen y se replican.

:::callout[Idea clave]{type="key"}
Antes de leer el efecto, comprueba que el test es válido: sin SRM, sin mirar y parar, sin interferencia y sin buscar el segmento ganador. Un resultado sorprendente suele ser un error.
:::
