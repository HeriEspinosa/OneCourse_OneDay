---
title: Diseño de experimentos, OEC y cálculo de MDE
slug: diseno-de-experimentos-y-mde
objective: Diseñar experimentos A/B con hipótesis falsable, métrica OEC, barreras de seguridad y duración calculada según MDE y tráfico.
minutes: 50
---

## Situación real

Marina es responsable de experimentación en Compraplus, una tienda online de electrónica. El equipo de producto lanzó un test del nuevo proceso de pago «para ver qué pasaba». Tras cinco días, alguien vio que los clics en «Comprar» habían subido un 6 % y pidió lanzarlo. Nadie había definido qué métrica decidía, cuánto debía mejorar ni cuánto tiempo debía durar el test. Además, el error se calculó por página vista, aunque la asignación era por usuario. Dos semanas después del lanzamiento, las compras completadas estaban igual y los fallos de pago habían subido.

Un test A/B es fiable cuando se diseña antes de abrir el tráfico.

## El concepto

**Hipótesis falsable.** Un buen test empieza con una frase que puede resultar falsa: «Si [cambio] en [segmento], entonces [métrica principal] cambiará al menos [MDE] en [ventana], porque [mecanismo]». Por ejemplo: «Reducir el pago de 4 a 2 pasos subirá las compras completadas al menos un 5 % relativo en 14 días, porque elimina el registro obligatorio, sin aumentar los fallos de pago».

**Tres papeles para las métricas:**

| Papel | Función | Ejemplos |
|---|---|---|
| **Métrica principal (OEC)** | Criterio único de éxito, alineado con el valor a largo plazo (*Overall Evaluation Criterion*) | Compras completadas, ingreso neto por usuario, retención a 14 días |
| **Métricas barrera (*guardrails*)** | Límites que bloquean el lanzamiento si empeoran, aunque gane la OEC | Latencia, errores, reembolsos, contactos con soporte |
| **Métricas de diagnóstico** | Explican por qué se movió la OEC; nunca la sustituyen | Clics, abandono por paso, tiempo en pantalla |

**Unidad de aleatorización y de análisis.** La **unidad de aleatorización** decide a quién se asigna cada variante (normalmente el usuario o la cuenta, para que vea siempre lo mismo). La **unidad de análisis** es sobre la que se calcula la métrica. Si se asigna por usuario pero se calcula el error por página vista, se tratan como independientes observaciones que no lo son: el error se subestima y aparecen falsos positivos. La solución es agregar por usuario o usar el **método delta** (se verá en el concepto 5).

**Absoluto frente a relativo.** Si el control convierte un 4,0 % y la variante un 4,4 %, la diferencia absoluta es de **0,4 puntos porcentuales** y el **levantamiento relativo** es (4,4 − 4,0) ÷ 4,0 = **+10 %**.

**Efecto mínimo detectable (MDE).** Es el efecto más pequeño que compensa el coste de construir y mantener el cambio, y el que el test debe poder detectar. Para una proporción, con α = 0,05 bilateral y una potencia del 80 %, una aproximación habitual es:

```text
n por variante ≈ 16 × p₀ × (1 − p₀) ÷ Δ²      con Δ = p₀ × MDE relativo
días = redondear hacia arriba(n × número de variantes ÷ tráfico diario elegible)
```

Como Δ va al cuadrado, **reducir el MDE a la mitad multiplica por cuatro la muestra**. Y aunque salgan pocos días, el test dura **semanas completas** (7 o 14 días como mínimo) para cubrir el comportamiento de cada día de la semana.

**Prerregistro.** Hipótesis, OEC, barreras, unidad, MDE, muestra y duración se escriben antes de empezar y no se cambian durante el test.

## Ejemplo trabajado

Marina rediseña el test del proceso de pago:

1. **Hipótesis:** «Reducir el pago de 4 a 2 pasos subirá las compras completadas al menos un 10 % relativo, sin aumentar los fallos de pago ni la latencia».
2. **Métricas.** OEC: compras completadas por usuario expuesto. Barreras: fallos de pago y latencia del pago. Diagnóstico: abandono en cada paso.
3. **Unidad:** usuario, tanto para asignar como para analizar.
4. **Tamaño.** La tasa base es del 4 % y el MDE del 10 %, así que Δ = 0,04 × 0,10 = 0,004.
   - n ≈ 16 × 0,04 × 0,96 ÷ 0,004² = **38 400 usuarios por variante**.
   - Con dos variantes y 6 000 usuarios elegibles al día: 76 800 ÷ 6 000 = 12,8 → 13 días → se amplía a **14 días**.
5. **¿Y con un MDE del 5 %?** La muestra se multiplica por cuatro: 153 600 por variante, 52 días, que se redondean a 8 semanas. El equipo decide que no merece la pena esperar tanto y mantiene el 10 %.

Todo queda escrito en una ficha de prerregistro antes de exponer al primer usuario.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| «Probar a ver qué mejora» | Se elige la métrica que sale bien | Hipótesis y OEC antes de empezar |
| Decidir por clics | Mide interés, no valor | OEC alineada con el resultado de negocio |
| Calcular el error por página vista | Falsos positivos | Agregar por usuario o método delta |
| Confundir puntos con porcentaje | Muestras mal dimensionadas | Distinguir absoluto y relativo |
| Test de 5 días | No cubre todos los días de la semana | Semanas completas |
| Cambiar el MDE a mitad | Se «rescata» un resultado | Prerregistro sin cambios |

## Criterio profesional

Quien diseña experimentos con criterio escribe primero la hipótesis y la métrica que decidirá, y la elige por su relación con el valor a largo plazo, no por lo fácil que es moverla. Protege el lanzamiento con métricas barrera. Comprueba que la unidad de análisis coincide con la de asignación. Calcula la muestra y la duración antes de empezar y acepta que un MDE pequeño exige mucho tráfico. Y deja todo por escrito para que nadie, ni siquiera el propio equipo, pueda cambiar las reglas a mitad del test.

## Checklist

- [ ] La hipótesis es falsable e incluye el mecanismo.
- [ ] Hay una única métrica principal (OEC).
- [ ] Las métricas barrera están definidas.
- [ ] La unidad de análisis coincide con la de aleatorización.
- [ ] El MDE está justificado por el coste del cambio.
- [ ] La muestra y la duración están calculadas.
- [ ] La duración cubre semanas completas.
- [ ] El diseño está prerregistrado.

:::callout[Idea clave]{type="key"}
Un test A/B se decide antes de empezar: hipótesis, una métrica principal, barreras, unidad, MDE y duración por escrito. Reducir el MDE a la mitad cuadruplica la muestra necesaria.
:::
