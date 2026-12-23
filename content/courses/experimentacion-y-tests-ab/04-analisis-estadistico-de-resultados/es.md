---
title: Análisis estadístico de resultados, intervalos y potencia
slug: analisis-estadistico-de-resultados
objective: Calcular el intervalo de confianza de una diferencia de proporciones, comprobar el SRM y decidir con el MDE si un resultado merece lanzarse.
minutes: 50
---

## Situación real

Lucas es analista de producto en Mercaplaza, una tienda online. Cada lunes, alguien copia los datos de los tests en una hoja de cálculo, mira si el p-valor es menor que 0,05 y anuncia un ganador. El mes pasado se lanzó una variante con un reparto de usuarios roto, y otra cuyo efecto, aunque «significativo», era tan pequeño que no compensaba el coste de mantenerla. Lucas quiere sustituir la hoja por un análisis automático con reglas claras.

## El concepto

**Tasas y diferencia.** En un test de conversión, cada grupo tiene una tasa p = conversiones ÷ usuarios. La diferencia absoluta es pt − pc (en puntos porcentuales) y el levantamiento relativo, (pt − pc) ÷ pc.

**Error estándar de la diferencia.** Para dos proporciones independientes y muestras grandes:

```text
se = √( pc(1 − pc)/nc + pt(1 − pt)/nt )
```

**Intervalo de confianza del 95 %.** diferencia ± 1,96 × se. Se interpreta como el rango de efectos compatibles con los datos. Es más útil que el p-valor solo, porque muestra a la vez el tamaño del efecto y la incertidumbre:

- Si todo el intervalo está por encima de 0, el efecto es positivo con una confianza del 95 %.
- Si incluye el 0, el resultado no es concluyente.
- Si está entero por debajo de 0, la variante empeora.

**P-valor.** Es la probabilidad de ver una diferencia igual o mayor si en realidad no hubiera efecto. **No** es la probabilidad de que la variante sea mejor ni mide la importancia del efecto. Con z = diferencia ÷ se, el p-valor bilateral es erfc(|z| ÷ √2).

**Potencia.** Es la probabilidad de detectar el efecto si existe. Con poca potencia, un resultado «no significativo» no demuestra nada y los resultados significativos tienden a exagerar el efecto. Por eso se calcula la muestra con el MDE antes de empezar (concepto 1).

**Significación frente a relevancia.** Con mucho tráfico, un efecto mínimo puede ser significativo. La regla práctica: se lanza si el intervalo está por encima de 0 **y** el efecto alcanza el MDE, que es el mínimo que compensa el cambio.

**Primero, el SRM.** Antes de cualquier cálculo, se comprueba que el reparto de usuarios coincide con el previsto (concepto 2). Con dos grupos al 50/50, χ² = Σ (observado − esperado)² ÷ esperado, y su p-valor con un grado de libertad es erfc(√(χ²/2)). Si es menor que 0,001, el resultado no es válido.

**Enfoque bayesiano.** Algunas plataformas informan de la «probabilidad de que B sea mejor». Es una forma válida de comunicar, pero depende de los supuestos previos y no elimina los problemas de mirar y parar ni del SRM.

## Ejemplo trabajado

Lucas analiza dos tests con un MDE del 10 %.

**Test 1: nueva ficha de producto.** 20 000 usuarios por grupo; control 800 compras (4,0 %), variante 920 (4,6 %).

1. **SRM:** grupos iguales, χ² = 0, sin problema.
2. **Diferencia:** 0,6 puntos; levantamiento: 0,6 ÷ 4,0 = **15 %**.
3. **Error estándar:** √(0,04 × 0,96 ÷ 20 000 + 0,046 × 0,954 ÷ 20 000) ≈ 0,00203.
4. **Intervalo:** 0,6 ± 1,96 × 0,203 → **[0,20; 1,00] puntos**. Por encima de 0.
5. **P-valor:** z ≈ 2,96, p ≈ 0,003.
6. **Decisión:** positivo y por encima del MDE → **lanzar**.

**Test 2: nuevo texto del botón.** 200 000 usuarios por grupo; 4,00 % frente a 4,15 %.

- Intervalo: **[0,03; 0,27] puntos**, por encima de 0: el efecto es real.
- Levantamiento: 3,8 %, **por debajo del MDE** del 10 %.
- Decisión: **no compensa** el coste de mantener una versión nueva del flujo. Se documenta y se descarta.

Lucas automatiza estas reglas en un script que el equipo ejecuta antes de cada decisión.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Decidir solo por el p-valor | No informa del tamaño del efecto | Mirar el intervalo y el MDE |
| Leer el p-valor como probabilidad de que B gane | Interpretación incorrecta | Explicarlo como compatibilidad con «sin efecto» |
| Leer «no significativo» como «sin efecto» | Puede faltar potencia | Revisar la anchura del intervalo |
| Calcular antes de comprobar el SRM | Se analiza un test inválido | SRM primero |
| Lanzar efectos diminutos significativos | No compensan el coste | Exigir el MDE |
| Usar el error de usuarios para métricas por pedido | Subestima la varianza | Método delta (concepto 5) |

## Criterio profesional

Quien analiza resultados con criterio comprueba primero la validez del test y después calcula el efecto con su intervalo de confianza. Explica el p-valor sin exagerarlo y prefiere hablar de rangos de efecto. Distingue entre un efecto real y uno que merece la pena, usando el MDE acordado. Desconfía de los tests con poca potencia, tanto si salen significativos como si no. Y automatiza los cálculos con reglas escritas para que la decisión no dependa de quién mire la hoja de cálculo.

## Checklist

- [ ] Se comprobó el SRM antes de calcular.
- [ ] Se calcularon las tasas, la diferencia y el levantamiento.
- [ ] Se calculó el intervalo de confianza del 95 %.
- [ ] El p-valor se interpreta correctamente.
- [ ] El efecto se compara con el MDE.
- [ ] Se tiene en cuenta la potencia del test.
- [ ] La decisión sigue reglas escritas.
- [ ] El análisis está automatizado y es reproducible.

:::callout[Idea clave]{type="key"}
Un resultado se lanza cuando el test es válido, el intervalo de confianza está por encima de 0 y el efecto alcanza el MDE. Un p-valor bajo no basta para decidir.
:::
