---
title: CAC, LTV y periodo de recuperación
slug: cac-ltv-y-periodo-de-recuperacion
objective: Calcular el CAC, el LTV y el periodo de recuperación para decidir si captar clientes por un canal es rentable.
minutes: 45
---

## Cuánto cuesta un cliente

El **CAC** (coste de adquisición de cliente) suma **todo** lo que gastas para conseguir clientes nuevos en un periodo y lo divide entre los clientes nuevos de ese periodo:

```text
CAC = (inversión en marketing + coste de ventas) ÷ clientes nuevos
```

Incluye publicidad, herramientas, salarios y comisiones del equipo comercial. Un CAC calculado solo con la inversión en anuncios parece barato y engaña.

## Cuánto vale un cliente

El **LTV** (*lifetime value*) estima el **margen** que deja un cliente durante toda su relación contigo. En un negocio de suscripción, la versión simplificada más usada es:

```text
LTV = ingreso mensual por cliente × margen bruto ÷ tasa de cancelación mensual
```

Con 50 USD al mes, 80 % de margen y 4 % de cancelación mensual (*churn*): 50 × 0,8 ÷ 0,04 = **1 000 USD**. La vida media del cliente es 1 ÷ churn = 25 meses.

Usa el **margen**, no el ingreso: vender 1 000 USD con un 10 % de margen deja 100 USD para pagar la captación. Recuerda que es una estimación: supone un churn constante y no descuenta el valor del dinero en el tiempo.

## Las dos preguntas de rentabilidad

- **Relación LTV:CAC.** Una referencia muy extendida en SaaS es **3:1** o más. Cerca de 1:1 pierdes dinero al sumar el coste de servir al cliente; muy por encima de 5:1 puede indicar que estás invirtiendo de menos y dejando crecer a la competencia.
- **Periodo de recuperación (*payback*).** Cuántos meses tarda el margen de un cliente en devolver su CAC:

```text
payback (meses) = CAC ÷ (ingreso mensual por cliente × margen bruto)
```

Un payback de 6 meses con clientes que duran 25 es sano; uno de 30 meses compromete la caja, aunque el LTV sea alto.

:::callout[Calcula por canal y por cohorte]{type="tip"}
Un CAC promedio esconde canales que pierden dinero detrás de otros muy rentables. Calcula CAC, LTV y payback por canal y por mes de alta (cohorte) antes de mover presupuesto.
:::
