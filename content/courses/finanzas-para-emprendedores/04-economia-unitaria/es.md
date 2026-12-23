---
title: Economía unitaria, CAC y LTV
slug: economia-unitaria-cac-y-ltv
objective: Calcular el costo de adquisición, el valor de vida del cliente y el plazo de recuperación del CAC para decidir cuánto invertir en crecer.
minutes: 50
---

## Situación real

Camila lanzó una suscripción mensual de comida natural para perros. En seis meses llegó a 1 200 suscriptores gastando 30 000 USD en anuncios, y un inversionista le dice que «el crecimiento es espectacular». Camila quiere duplicar el presupuesto de anuncios. Su contadora le hace tres preguntas que no sabe responder: cuánto le cuesta conseguir cada cliente, cuánto le deja cada cliente durante toda su relación y cuántos meses tarda en recuperar lo que invirtió en conseguirlo. Si un cliente cuesta más de lo que deja, duplicar los anuncios solo duplica las pérdidas.

## El concepto

La **economía unitaria** analiza el negocio cliente a cliente: cuánto cuesta conseguir uno y cuánto deja. Es especialmente importante en suscripciones, comercio electrónico y cualquier negocio que invierte en marketing para crecer.

**CAC (costo de adquisición de clientes).** Todo lo que gastas en conseguir clientes nuevos en un periodo, dividido entre los clientes nuevos de ese periodo:

> CAC = gasto en marketing y ventas ÷ clientes nuevos

Incluye anuncios, comisiones de venta, herramientas y la parte del sueldo dedicada a captar clientes.

**Churn (tasa de cancelación).** Porcentaje de clientes que cancela cada mes. Con un churn mensual del 5 %, la vida media de un cliente es de 1 ÷ 0,05 = **20 meses**.

**LTV (valor de vida del cliente).** La contribución que deja un cliente durante toda su relación. Una versión sencilla:

> LTV = ingreso mensual por cliente × margen bruto ÷ churn mensual

Usa el **margen**, no el ingreso: un cliente que paga 40 USD al mes con un margen del 30 % deja 12 USD, no 40.

**Relación LTV:CAC.** Cuántas veces recuperas lo invertido en conseguir un cliente. Una regla práctica habitual es apuntar a **3 o más**: por debajo de 1, cada cliente destruye valor.

**Plazo de recuperación del CAC.** Meses que tardas en recuperar el costo de conseguir un cliente:

> recuperación del CAC (meses) = CAC ÷ (ingreso mensual por cliente × margen bruto)

Importa mucho para la caja: aunque el LTV sea alto, si tardas 24 meses en recuperar el CAC, crecer rápido consume mucho efectivo.

**Cohortes.** Agrupar a los clientes por mes de alta y seguir cuántos siguen activos con el tiempo revela si el churn mejora o empeora. Un promedio general puede esconder que los clientes recientes cancelan mucho más.

## Ejemplo trabajado

Camila reúne sus datos de los últimos seis meses:

- **Gasto en anuncios y promociones:** 30 000 USD. **Clientes nuevos:** 1 200. **CAC = 25 USD**.
- **Ingreso mensual por cliente:** 40 USD. **Margen bruto:** 30 % → **12 USD** al mes por cliente.
- **Churn mensual:** 8 % → vida media de 12,5 meses.
- **LTV:** 40 × 0,30 ÷ 0,08 = **150 USD**.
- **LTV:CAC:** 150 ÷ 25 = **6**.
- **Recuperación del CAC:** 25 ÷ 12 = **2,1 meses**.

A primera vista, todo es excelente. Pero al mirar las cohortes, Camila descubre que los clientes captados con el cupón del 50 % cancelan un 20 % al mes, mientras que los que llegan por recomendación cancelan un 3 %. Recalcula: los clientes del cupón tienen un LTV de 40 × 0,30 ÷ 0,20 = 60 USD y un CAC de 45 USD (por el costo del cupón): relación de 1,3. Decide duplicar el presupuesto, pero en el programa de recomendación, y eliminar el cupón del 50 %.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Calcular el LTV con ingresos en lugar de margen | Sobrestima lo que deja cada cliente | Multiplicar siempre por el margen bruto |
| Dejar fuera costos del CAC | Comisiones, herramientas y sueldos de ventas lo inflan | Incluir todo el gasto de captación |
| Usar un churn promedio de todos los clientes | Esconde cohortes que cancelan mucho más | Analizar el churn por cohorte y por canal |
| Mirar solo LTV:CAC e ignorar la recuperación | Un CAC que tarda años en recuperarse agota la caja | Vigilar también el plazo de recuperación |
| Escalar un canal sin medir su CAC marginal | Los primeros clientes son los más baratos | Medir el CAC de cada incremento de presupuesto |
| Confundir crecimiento con salud | Crecer con LTV:CAC bajo destruye valor | Crecer cuando la economía unitaria es sana |

## Criterio profesional

Una emprendedora con criterio calcula la economía unitaria por canal y por cohorte, no solo un promedio, porque las decisiones de inversión se toman canal a canal. Usa el margen, no el ingreso, y es conservadora con el LTV: con poca historia, limita la vida del cliente a un máximo razonable en lugar de suponer que dura para siempre. Mira juntos la relación LTV:CAC y el plazo de recuperación, porque uno habla de valor y el otro de caja. Antes de escalar un canal, prueba con incrementos pequeños y mide si el CAC sube. Y sabe que la mejor palanca suele estar en reducir el churn: un cliente que se queda el doble vale el doble.

## Checklist

- [ ] Calculé el CAC incluyendo todos los costos de captación.
- [ ] Conozco el churn mensual y la vida media de mis clientes.
- [ ] Calculé el LTV con margen bruto, no con ingresos.
- [ ] Conozco mi relación LTV:CAC y mi plazo de recuperación del CAC.
- [ ] Analizo el churn y el CAC por cohorte y por canal.
- [ ] Pruebo con incrementos pequeños antes de escalar un canal.
- [ ] Busco reducir el churn antes de aumentar el gasto en captación.

:::callout[Idea clave]{type="key"}
Crecer solo tiene sentido si cada cliente deja más de lo que cuesta conseguirlo. Calcula CAC, LTV con margen, relación LTV:CAC y plazo de recuperación por canal y por cohorte, e invierte donde la economía unitaria es sana.
:::
