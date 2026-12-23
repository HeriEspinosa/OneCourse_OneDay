---
title: CAC, LTV y periodo de recuperación
slug: cac-ltv-y-periodo-de-recuperacion
objective: Calcular el CAC, el LTV y el periodo de recuperación para decidir si captar clientes por un canal es rentable.
minutes: 50
---

## Situación real

Pablo es responsable de crecimiento de una aplicación de clases de yoga por suscripción. Su equipo celebra un CAC de 18 USD en redes sociales, frente a los 45 USD del buscador, y propone mover todo el presupuesto a redes. Pero ese CAC solo incluye el gasto en anuncios, no la agencia ni las herramientas, y nadie ha mirado cuánto tiempo se quedan los suscriptores de cada canal. Si los clientes de redes cancelan al segundo mes, el canal «barato» puede ser el más caro. Pablo necesita comparar los canales con números completos antes de mover un solo dólar.

## El concepto

**CAC (costo de adquisición de cliente).** Suma todo lo que gastas para conseguir clientes nuevos en un periodo y lo divide entre los clientes nuevos de ese periodo:

```text
CAC = (inversión en marketing + costo de ventas) ÷ clientes nuevos
```

Incluye publicidad, agencias, herramientas, salarios y comisiones dedicados a captar. Un CAC calculado solo con la inversión en anuncios parece barato y engaña. Conviene distinguir dos versiones:

- **CAC pagado:** gasto en un canal ÷ clientes atribuidos a ese canal.
- **CAC combinado** (*blended*): gasto total de captación ÷ todos los clientes nuevos, incluidos los que llegan solos. Es menos preciso por canal, pero no depende de cómo cada plataforma se atribuye las ventas.

**LTV (valor de vida del cliente).** Estima el **margen** que deja un cliente durante toda su relación contigo. En suscripciones, la versión simplificada más usada es:

```text
LTV = ingreso mensual por cliente × margen bruto ÷ tasa de cancelación mensual
```

Con 50 USD al mes, 80 % de margen y 4 % de cancelación mensual (*churn*): 50 × 0,8 ÷ 0,04 = **1 000 USD**. La vida media es 1 ÷ churn = 25 meses. Es una estimación: supone un churn constante y no descuenta el valor del dinero en el tiempo.

**Las dos preguntas de rentabilidad:**

- **Relación LTV:CAC.** Una referencia extendida en suscripciones es **3:1** o más. Cerca de 1:1 pierdes dinero al sumar el costo de servir al cliente; muy por encima de 5:1 puede indicar que inviertes de menos.
- **Periodo de recuperación** (*payback*): meses que tarda el margen de un cliente en devolver su CAC.

```text
payback (meses) = CAC ÷ (ingreso mensual por cliente × margen bruto)
```

Un payback de 6 meses con clientes que duran 25 es sano; uno de 30 meses compromete la caja, aunque el LTV sea alto.

## Ejemplo trabajado

Pablo recalcula los dos canales con el costo completo y el churn de cada uno. La suscripción cuesta 15 USD al mes con un 80 % de margen: 12 USD de margen mensual por cliente.

| | Redes sociales | Buscador |
|---|---|---|
| Gasto total (anuncios + agencia + herramientas) | 27 000 USD | 31 500 USD |
| Clientes nuevos | 1 000 | 700 |
| **CAC** | **27 USD** | **45 USD** |
| Churn mensual | 15 % | 4 % |
| **LTV** (12 ÷ churn) | **80 USD** | **300 USD** |
| **LTV:CAC** | **3,0** | **6,7** |
| **Payback** | 2,3 meses | 3,8 meses |

El canal «barato» tiene un CAC real de 27 USD, no de 18, y sus clientes cancelan casi cuatro veces más rápido. Ambos canales son rentables, pero el buscador genera más del doble de valor por dólar. Pablo no apaga las redes: redistribuye presupuesto poco a poco hacia el buscador, vigila si su CAC sube al aumentar la inversión y prueba en redes un mensaje orientado a practicantes habituales, para atraer clientes que se queden más.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Calcular el CAC solo con anuncios | Parece barato y lleva a malas decisiones | Incluir agencia, herramientas y salarios de captación |
| Calcular el LTV con ingresos en lugar de margen | Sobreestima lo que deja cada cliente | Multiplicar por el margen bruto |
| Usar un churn promedio para todos los canales | Esconde canales que atraen clientes poco fieles | Calcular churn y LTV por canal y por cohorte |
| Mirar solo el CAC más bajo | Un cliente barato que se va pronto vale poco | Comparar LTV:CAC y payback |
| Mover todo el presupuesto de golpe | El CAC de un canal sube al invertir más | Reasignar por incrementos y medir |
| Fiarse solo del CAC atribuido por cada plataforma | Cada una se atribuye ventas con sus reglas | Contrastar con el CAC combinado |

## Criterio profesional

Un profesional del crecimiento con criterio calcula el CAC completo y el LTV con margen, por canal y por cohorte, antes de mover presupuesto. Mira juntos la relación LTV:CAC, que habla de valor, y el payback, que habla de caja. Contrasta el CAC de cada plataforma con el CAC combinado del negocio para no creerse atribuciones infladas. Es prudente con el LTV cuando hay poca historia y lo limita a un horizonte razonable. Y reasigna el presupuesto por incrementos, midiendo si el CAC marginal sube, en lugar de apostar todo al canal que hoy parece mejor.

## Checklist

- [ ] El CAC incluye todos los costos de captación, no solo anuncios.
- [ ] Calculé el LTV con margen bruto y el churn de cada canal.
- [ ] Conozco la relación LTV:CAC y el payback de cada canal.
- [ ] Contrasté el CAC por plataforma con el CAC combinado.
- [ ] Analicé cohortes para ver si el churn cambia con el tiempo.
- [ ] Reasigno presupuesto por incrementos y mido el CAC marginal.
- [ ] Documenté los supuestos del LTV y su horizonte.

:::callout[Idea clave]{type="key"}
Un canal no es bueno por tener el CAC más bajo, sino por la relación entre lo que cuesta conseguir un cliente y lo que ese cliente deja. Calcula CAC completo, LTV con margen y payback por canal antes de mover presupuesto.
:::
