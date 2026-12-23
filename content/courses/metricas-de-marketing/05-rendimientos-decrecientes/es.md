---
title: Rendimientos decrecientes y modelos de mix de marketing
slug: rendimientos-decrecientes-y-mmm
objective: Repartir el presupuesto entre canales según el costo marginal de cada cliente y explicar cuándo usar un modelo de mix de marketing.
minutes: 50
---

## Situación real

Mónica dirige el marketing de una marca de zapatillas para correr. El buscador tiene un CAC promedio de 37,50 USD y redes sociales, de 33 USD. El año pasado, el equipo triplicó la inversión en buscador porque «era el canal más eficiente», y el CAC total subió en lugar de bajar. Ahora le piden decidir cómo repartir 40 000 USD al mes y justificar el reparto ante dirección. El promedio de cada canal no le dice lo que necesita saber: cuántos clientes más trae el **siguiente** dólar que invierta en cada uno.

## El concepto

**Rendimientos decrecientes.** En casi todos los canales, cada dólar adicional trae menos clientes que el anterior: primero se alcanza a las personas más interesadas y después hay que llegar a públicos menos receptivos o repetir anuncios a las mismas personas. Por eso el CAC de los clientes adicionales sube cuando aumenta la inversión.

**CAC promedio frente a CAC marginal:**

```text
CAC promedio = inversión total ÷ clientes totales
CAC marginal = inversión adicional ÷ clientes adicionales
```

El CAC promedio describe el pasado; el **CAC marginal** es el que importa para decidir dónde poner el siguiente dólar. Un canal puede tener un buen promedio y un CAC marginal altísimo porque ya está saturado.

**Regla de reparto.** El presupuesto está bien repartido cuando el CAC marginal (o el retorno marginal) es parecido en todos los canales. Si un canal trae el siguiente cliente a 65 USD y otro a 38 USD, mover dinero del primero al segundo mejora el resultado.

**Modelos de mix de marketing (MMM).** Son modelos estadísticos que relacionan las ventas semanales con la inversión en cada canal, controlando la estacionalidad, los precios, las promociones y otros factores. Estiman dos efectos clave:

- **Arrastre** (*adstock*): parte del efecto de un anuncio llega días o semanas después.
- **Saturación:** la curva de rendimientos decrecientes de cada canal.

No dependen de cookies ni de la atribución de cada plataforma, porque usan datos agregados. Existen herramientas de código abierto, como Meridian, de Google, disponible para todos desde enero de 2025, y Robyn, de Meta. Necesitan al menos dos años de datos semanales y variación real en la inversión, y sus estimaciones conviene **calibrarlas con experimentos** de incrementalidad.

## Ejemplo trabajado

Mónica reúne datos de meses con distintos niveles de inversión y estima cuántos clientes trae cada tramo de 10 000 USD:

| Inversión mensual | Buscador: clientes | CAC marginal | Redes: clientes | CAC marginal |
|---|---|---|---|---|
| 10 000 | 400 | 25 | 300 | 33,3 |
| 20 000 | 650 | 40 | 560 | 38,5 |
| 30 000 | 800 | 66,7 | 760 | 50 |

El reparto actual es 30 000 en buscador y 10 000 en redes: 800 + 300 = **1 100 clientes** (CAC de 36,4 USD). El último tramo de buscador trae clientes a 66,7 USD, mientras que el segundo tramo de redes los traería a 38,5.

Con 20 000 en cada canal: 650 + 560 = **1 210 clientes**, un 10 % más con el mismo presupuesto (CAC de 33,1 USD). Mónica propone ese reparto, lo aplica de forma gradual y lo valida con una prueba geográfica de dos meses. También inicia un proyecto de MMM con dos años de datos semanales para revisar el reparto cada trimestre.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Invertir más en el canal con mejor CAC promedio | El promedio esconde la saturación | Decidir con el CAC marginal |
| Suponer que duplicar inversión duplica clientes | Los rendimientos son decrecientes | Medir cuántos clientes trae cada tramo adicional |
| Cambiar todo el reparto de golpe | No se sabe qué causó el resultado | Mover presupuesto por incrementos y medir |
| Usar un MMM sin variación en la inversión | El modelo no puede separar el efecto de cada canal | Introducir variaciones planificadas o pruebas |
| Confiar en un MMM sin calibrarlo | Puede atribuir mal el efecto entre canales | Contrastarlo con experimentos de incrementalidad |
| Ignorar el efecto retardado de los anuncios | Se infravaloran los canales de marca | Medir ventanas de varias semanas |

## Criterio profesional

Una directora de marketing con criterio decide el presupuesto con el costo del siguiente cliente, no con el promedio del pasado. Busca o provoca variación en la inversión para conocer la curva de cada canal, y mueve dinero por incrementos, midiendo el resultado. Usa los modelos de mix de marketing como una herramienta más, no como un oráculo: los alimenta con datos de calidad, entiende sus supuestos y los calibra con experimentos. Combina tres fuentes de evidencia, modelo, experimentos y ventas reales, y explica a dirección el reparto en términos sencillos: cuántos clientes más trae cada dólar en cada canal.

## Checklist

- [ ] Calculé el CAC marginal de cada canal, no solo el promedio.
- [ ] Identifiqué los canales que muestran saturación.
- [ ] Comparé el reparto actual con alternativas usando datos de cada tramo.
- [ ] Muevo el presupuesto por incrementos y mido el efecto.
- [ ] Valido los cambios importantes con pruebas de incrementalidad.
- [ ] Si uso un MMM, tengo datos semanales suficientes y variación en la inversión.
- [ ] Calibro el modelo con experimentos y lo reviso cada trimestre.

:::callout[Idea clave]{type="key"}
Cada dólar adicional trae menos clientes que el anterior. Reparte el presupuesto según el costo marginal de cada cliente, mueve el dinero por incrementos y usa modelos de mix de marketing calibrados con experimentos para conocer la curva de cada canal.
:::
