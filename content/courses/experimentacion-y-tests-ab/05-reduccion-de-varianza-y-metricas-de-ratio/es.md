---
title: Reducción de varianza, valores extremos y métricas de ratio
slug: reduccion-de-varianza-y-metricas-de-ratio
objective: Aplicar CUPED, el recorte de valores extremos y el método delta para reducir la varianza y analizar correctamente métricas de ingreso y de ratio.
minutes: 50
---

## Situación real

Teresa es científica de datos en Pedalia, una tienda online de bicicletas. El equipo quiere medir el efecto de un nuevo recomendador sobre el **ingreso por usuario**. El cálculo de muestra pide 160 000 usuarios por variante: siete semanas de tráfico. Además, en el último test, tres clientes que compraron flotas de bicicletas para sus empresas movieron la media del grupo de tratamiento más que todo el cambio. Y el equipo de producto quiere medir el **importe medio por pedido**, pero la asignación es por usuario. Teresa necesita tests más rápidos y métricas bien calculadas.

## El concepto

**Por qué importa la varianza.** El tamaño de muestra necesario es proporcional a la varianza de la métrica. Las métricas de ingreso tienen mucha varianza: la mayoría de los usuarios gasta 0 y unos pocos gastan mucho. Reducir la varianza permite detectar el mismo efecto con menos usuarios o en menos tiempo.

**CUPED.** Propuesto por un equipo de Microsoft en 2013 (*Controlled-experiment Using Pre-Experiment Data*). Usa una variable medida **antes** del test (por ejemplo, el gasto de cada usuario el mes anterior) para descontar la parte de la métrica que ya era predecible:

```text
Y_ajustada = Y − θ × (X − media de X)      con θ = cov(X, Y) ÷ var(X)
```

La varianza se reduce en un factor (1 − ρ²), donde ρ es la correlación entre la variable previa y la métrica. Con ρ = 0,6, la varianza baja un 36 % y la muestra necesaria también. La variable previa **no puede estar afectada por el tratamiento**: por eso se mide antes de empezar. Si un usuario es nuevo y no tiene historial, se usa un valor por defecto. Algunas plataformas usan variantes más avanzadas con varias covariables, como CUPAC.

**Valores extremos.** Unas pocas compras enormes pueden dominar la media. La práctica habitual es **recortar** (*winsorizar*): sustituir los valores por encima de un percentil alto (por ejemplo, el 99,9) por el valor de ese percentil, en ambos grupos por igual y con el umbral definido antes del test. No se eliminan usuarios: se limita su peso.

**Estratificación.** Asignar o analizar por estratos (país, tipo de dispositivo, cliente nuevo o habitual) también reduce la varianza cuando esos estratos explican diferencias en la métrica.

**Métricas de ratio.** Algunas métricas dividen dos sumas: importe por pedido (ingresos ÷ pedidos), clics por página vista. Si la unidad de aleatorización es el usuario, los pedidos de un mismo usuario no son independientes. Calcular la varianza por pedido la subestima. Hay dos soluciones habituales:

- **Método delta:** calcula la varianza del ratio a partir de las medias y varianzas por usuario del numerador y el denominador, y de su covarianza.
- **Bootstrap por usuario:** remuestrear usuarios completos, no pedidos.

**Cuidado con los ratios.** Un ratio puede subir porque baja el denominador. Si el importe medio por pedido sube porque se hacen menos pedidos pequeños, puede ser una mala noticia. Por eso se miran junto a la métrica por usuario.

## Ejemplo trabajado

Teresa prepara el test del recomendador:

1. **CUPED.** El gasto de cada usuario en los 30 días previos tiene una correlación de 0,6 con el gasto durante el test. La varianza baja un 36 %: la muestra pasa de 160 000 a **102 400 usuarios por variante**, de siete a cinco semanas. Los usuarios sin historial reciben un gasto previo de 0.
2. **Recorte.** Antes de empezar, se fija el percentil 99,9 del gasto histórico, 2 400 €, como tope en ambos grupos. Las compras de flotas siguen contando, pero no dominan la media.
3. **Métrica de ratio.** El importe medio por pedido se analiza con el método delta, con el usuario como unidad. Se revisa junto al ingreso por usuario, que es la OEC.
4. **Resultado.** Ingreso por usuario: +4,1 %, intervalo [+1,2 %; +7,0 %]. Importe por pedido: +1,0 %, no concluyente. El recomendador aumenta el número de pedidos, no su importe.

Sin CUPED ni recorte, el mismo test habría necesitado más semanas y su intervalo habría incluido el 0.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Usar como covariable algo medido durante el test | El tratamiento la afecta y sesga el resultado | Solo datos previos al test |
| Eliminar los usuarios con valores extremos | Cambia la población analizada | Recortar con un umbral fijado de antemano |
| Fijar el recorte después de ver los datos | Se puede elegir el umbral que conviene | Prerregistrar el percentil |
| Calcular la varianza de un ratio por pedido | Subestima el error | Método delta o bootstrap por usuario |
| Mirar un ratio sin la métrica por usuario | Puede subir porque baja el denominador | Analizar ambas |
| Ignorar a los usuarios sin historial | Se pierde parte de la población | Valor por defecto en la covariable |

## Criterio profesional

Quien analiza métricas con criterio se pregunta primero cuánta varianza tienen y cómo reducirla antes de pedir más tráfico. Usa CUPED con covariables previas al test y comprueba que el tratamiento no puede afectarlas. Define de antemano cómo tratará los valores extremos y lo aplica por igual a ambos grupos. Analiza las métricas de ratio con la unidad correcta y siempre junto a una métrica por usuario. Y explica estas técnicas en lenguaje sencillo: no cambian el efecto, solo reducen el ruido.

## Checklist

- [ ] Se estimó la varianza de la métrica antes del test.
- [ ] La covariable de CUPED se mide antes del test.
- [ ] Hay un valor por defecto para usuarios sin historial.
- [ ] El umbral de recorte está prerregistrado.
- [ ] El recorte se aplica por igual a ambos grupos.
- [ ] Las métricas de ratio usan el método delta o bootstrap por usuario.
- [ ] Cada ratio se analiza junto a una métrica por usuario.
- [ ] Se documenta cuánto se redujo la varianza.

:::callout[Idea clave]{type="key"}
Reducir la varianza acelera los tests sin cambiar el efecto: CUPED con datos previos, recorte de extremos prerregistrado y el método delta para los ratios. Con ρ = 0,6, CUPED ahorra un 36 % de la muestra.
:::
