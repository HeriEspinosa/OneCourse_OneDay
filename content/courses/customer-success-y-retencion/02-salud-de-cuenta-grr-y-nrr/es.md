---
title: Modelos de salud de cuenta, señales de churn, GRR y NRR
slug: salud-de-cuenta-grr-y-nrr
objective: Diseñar un puntaje de salud con señales tempranas de riesgo y calcular Churn, GRR y NRR sobre cohortes instaladas.
minutes: 50
---

## Situación real

Iván lleva las operaciones de Customer Success en Logibox, un SaaS de gestión de almacenes. El panel de salud muestra el 82 % de las cuentas en verde. En el último trimestre, sin embargo, han cancelado nueve cuentas «verdes», entre ellas una de 140 000 € de ARR que tenía un uso diario altísimo. Al revisar el caso, Iván descubre que la directora que firmó el contrato se había ido cuatro meses antes, que había dos incidencias críticas abiertas y que el nuevo director había pedido ofertas a la competencia. Los usuarios seguían entrando cada día; quien decidía la renovación, no.

## El concepto

**Indicadores adelantados frente a rezagados.** Un aviso de cancelación a 30 días del vencimiento o una mala encuesta en el mes once son **rezagados**: describen un daño que ocurrió hace meses. Customer Success gestiona con **indicadores adelantados**, que avisan con 60–120 días de margen:

- **Adopción y profundidad:** caída sostenida de licencias activas frente a contratadas (por ejemplo, por debajo del 60 %) o uso limitado a funciones básicas.
- **Patrocinio:** salida o cambio de rol del campeón, ausencias del patrocinador en las revisiones, fusiones o recortes.
- **Fricción:** incidencias críticas sin resolver, incumplimientos del nivel de servicio, escalados repetidos.
- **Desconexión:** reuniones canceladas sistemáticamente o producto desligado de las prioridades actuales del cliente.

**Puntaje de salud con vetos.** Un *health score* (0–100 o verde, ámbar y rojo) combina dimensiones ponderadas según su relación histórica con la renovación —por ejemplo, adopción 35 %, valor logrado 25 %, patrocinio 20 % y fricción 20 %—, pero necesita **reglas de veto**: si el patrocinador se va o hay una incidencia crítica abierta más de 15 días, la cuenta pasa a rojo sea cual sea la media. Sin vetos aparecen las **cuentas sandía**: verdes por fuera, rojas por dentro. Cada alerta ámbar o roja dispara una acción con responsable y plazo, y el modelo se calibra cada semestre comparando sus predicciones con las renovaciones reales.

**Métricas de retención sobre cohortes.** Se calculan solo con la **cohorte de clientes activos al inicio del periodo**; los clientes nuevos nunca entran:

| Métrica | Fórmula | Techo | Qué diagnostica | Referencia SaaS B2B |
|---|---|---|---|---|
| Churn de logos | Cuentas canceladas ÷ cuentas iniciales × 100 | 100 % | Cuántos clientes se pierden | Menos del 5–10 % anual |
| Churn bruto de ingresos | (Contracción + cancelación) ÷ ARR inicial × 100 | 100 % | Fuga de ingresos antes de la expansión | Menos del 5–15 % anual |
| GRR | (ARR inicial − contracción − cancelación) ÷ ARR inicial × 100 | 100 % | Durabilidad del ingreso base | 85–95 % o más |
| NRR | (ARR inicial + expansión − contracción − cancelación) ÷ ARR inicial × 100 | Sin techo | Crecimiento neto de la base | 105–120 % o más |

Leer el NRR sin el GRR es una trampa: un NRR del 115 % puede esconder un GRR del 80 % si pocas cuentas grandes crecen mientras el resto se va.

## Ejemplo trabajado

Iván rehace el modelo con los datos de los dos últimos años:

1. **Qué predijo la cancelación.** Compara 60 cuentas canceladas con 300 renovadas. Las señales con más poder predictivo son la salida del patrocinador (presente en el 70 % de las cancelaciones), la utilización de licencias por debajo del 55 % y las incidencias críticas abiertas más de dos semanas. El número de inicios de sesión casi no predice nada.
2. **Nuevos pesos.** Adopción profunda (uso de los flujos de valor, no inicios de sesión) 35 %, patrocinio 25 %, valor documentado 20 %, fricción 20 %.
3. **Vetos.** Salida del patrocinador sin sustituto en 30 días → rojo. Incidencia crítica abierta más de 15 días → al menos ámbar.
4. **Acciones.** Cada rojo abre automáticamente un plan de rescate con responsable; cada ámbar, una revisión en 10 días.
5. **Retención del año** sobre la cohorte inicial de 12 millones de ARR: cancelaciones 1,2 millones, contracciones 0,6 millones, expansión 2,4 millones. GRR = (12 − 0,6 − 1,2) ÷ 12 = **85 %**. NRR = (12 + 2,4 − 1,8) ÷ 12 = **105 %**.

Con el nuevo modelo, el panel muestra el 61 % de cuentas en verde, menos optimista pero mucho más fiable: en el trimestre siguiente, ocho de las diez cancelaciones estaban marcadas en rojo con más de 90 días de antelación.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Fiarse del instinto del CSM o de la encuesta de satisfacción | El optimismo y los usuarios sin poder de compra esconden el riesgo | Señales objetivas y vetos |
| Promediar sin vetos | Un uso alto compensa la salida del patrocinador | Reglas de veto para señales críticas |
| Medir inicios de sesión en lugar de uso de valor | Los usuarios entran por obligación | Medir los flujos que entregan valor |
| Puntaje sin acciones asociadas | La alerta no cambia nada | Una acción con responsable por alerta |
| No calibrar el modelo | Se queda con pesos que no predicen | Revisarlo cada semestre con datos reales |
| Incluir clientes nuevos en GRR o NRR | Convierte la retención en crecimiento total | Usar solo la cohorte inicial |

## Criterio profesional

Quien gestiona la salud de una cartera con criterio no busca un panel verde, sino uno que acierte. Construye el puntaje con las señales que de verdad predijeron cancelaciones pasadas, añade vetos para los riesgos que ninguna media puede compensar y asocia cada alerta a una acción con dueño. Calibra el modelo con datos, no con opiniones. Calcula GRR y NRR solo sobre la cohorte inicial y los presenta juntos, con la concentración de la expansión, para que una buena cifra no esconda una fuga. Y recuerda que quien renueva es el comprador económico, no el usuario que entra cada día.

## Checklist

- [ ] El puntaje combina adopción, valor, patrocinio y fricción.
- [ ] Los pesos se basan en las cancelaciones y renovaciones reales.
- [ ] Hay vetos para la salida del patrocinador y las incidencias críticas.
- [ ] Cada alerta dispara una acción con responsable y plazo.
- [ ] El modelo se calibra al menos cada semestre.
- [ ] GRR y NRR se calculan solo sobre la cohorte inicial.
- [ ] El NRR se presenta junto al GRR y la concentración de la expansión.

:::callout[Idea clave]{type="key"}
Un buen modelo de salud predice cancelaciones con meses de antelación. Úsalo con señales que realmente predicen, vetos para los riesgos críticos y una acción por alerta, y mide la retención con GRR y NRR solo sobre la cohorte inicial.
:::
