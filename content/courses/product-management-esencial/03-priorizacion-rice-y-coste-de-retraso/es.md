---
title: Priorización con RICE, Coste de Retraso y WSJF
slug: priorizacion-rice-y-coste-de-retraso
objective: Priorizar iniciativas calculando puntuaciones RICE y WSJF a partir del Coste de Retraso y detectar sesgos de falsa precisión.
minutes: 50
---

## Situación real

El equipo de Agendo tiene capacidad para tres iniciativas este trimestre y hay doce candidatas. Cada reunión de priorización acaba igual: gana quien habla más alto o quien tiene más cargo. Ventas quiere la lista de espera automática, dirección quiere cambiar el diseño del calendario y soporte pide migrar el servicio de envío de mensajes, que se cae cada semana. Además, hay una normativa de facturación con fecha fija. Paula, la product manager, quiere un método que haga explícitos los supuestos de cada propuesta y permita comparar con criterio.

## El concepto

**RICE.** Popularizado por Intercom, ordena opciones dentro de un mismo objetivo:

```text
RICE = (Alcance × Impacto × Confianza) ÷ Esfuerzo
```

- **Alcance (*Reach*):** usuarios o eventos afectados en un periodo fijo, por ejemplo un trimestre, con datos reales.
- **Impacto:** efecto por usuario sobre la métrica objetivo. Escala habitual: 3 masivo, 2 alto, 1 medio, 0,5 bajo, 0,25 mínimo.
- **Confianza:** respaldo de la evidencia: 1 alta, 0,8 media, 0,5 baja. Por debajo de 0,5, la iniciativa necesita discovery antes de desarrollo.
- **Esfuerzo:** trabajo total de producto, diseño e ingeniería en una unidad común, como personas-mes.

**Coste de Retraso.** RICE no recoge la urgencia. Don Reinertsen propone el **Coste de Retraso** (*Cost of Delay*, CoD): cuánto valor se pierde por cada semana que se retrasa una entrega, en ingresos, multas o clientes perdidos. Para secuenciar trabajo se usa el **CD3**:

```text
CD3 = Coste de Retraso por semana ÷ Duración en semanas
```

Primero va el trabajo con mayor CD3: así se minimiza el coste total de retraso.

**WSJF.** Cuando no se puede estimar el coste en dinero, SAFe propone una versión relativa, el *Weighted Shortest Job First*:

```text
WSJF = (Valor de negocio + Criticidad temporal + Reducción de riesgo o habilitación) ÷ Tamaño
```

| Marco | Mejor uso | Captura la urgencia | Riesgo principal |
|---|---|---|---|
| RICE | Comparar mejoras con datos de uso | No directamente | Inflar el impacto o la confianza |
| CD3 / WSJF | Secuenciar trabajo con plazos o habilitadores | Sí | Subestimar la duración o mezclar escalas |

**Cuándo no fiarse de la fórmula.** Una puntuación sirve para **hacer explícitos los supuestos**, no para decidir en automático.

- **Falsa precisión:** subir el impacto de 1 a 2 duplica la puntuación sin evidencia nueva.
- **Trampa de las victorias rápidas:** dividir por esfuerzos diminutos dispara mejoras cosméticas.
- **Trabajo habilitador:** la seguridad, la fiabilidad o la plataforma tienen poco alcance visible, pero desbloquean todo lo demás.
- **Diferencias pequeñas:** si dos puntuaciones están a menos de un 15 %, la diferencia cae dentro del error de estimación. Mejor reducir la incertidumbre con un experimento que discutir decimales.

Por eso primero se filtra por estrategia, se reserva capacidad explícita para salud técnica y discovery, y solo después se compara con fórmulas entre opciones comparables.

## Ejemplo trabajado

Paula prepara la reunión con datos.

1. **Filtro estratégico.** El cambio de diseño del calendario no apoya ningún resultado de la estrategia. Queda fuera.
2. **RICE para las mejoras del objetivo de absentismo.**
   - *Recordatorios con reprogramación:* (1.200 clínicas × 2 × 0,8) ÷ 3 = **640**.
   - *Lista de espera automática:* (800 × 3 × 0,5) ÷ 2 = **600**.
   - *Cambiar los colores de la agenda:* (2.000 × 0,25 × 1) ÷ 0,25 = **2.000**. Es una victoria rápida que no mueve el absentismo; no entra.
3. **Lectura.** Recordatorios y lista de espera están a menos del 15 %. Además, la lista de espera tiene una confianza de 0,5: antes de construirla, un conserje con diez clínicas.
4. **CD3 para secuenciar con fechas.**
   - *Normativa de facturación:* 20.000 € por semana, 4 semanas, CD3 = 5.000.
   - *Recordatorios:* 12.000 € por semana, 6 semanas, CD3 = 2.000.
   - *Informe de ocupación para clínicas:* 3.000 € por semana, 2 semanas, CD3 = 1.500.
5. **Por qué importa el orden.** En el orden del CD3, el coste acumulado de retraso es de 80.000 € + 120.000 € + 36.000 € = **236.000 €**. Si se empieza por los recordatorios, sube a 72.000 € + 200.000 € + 36.000 € = **308.000 €**.
6. **Capacidad reservada.** La migración del servicio de mensajes no compite en el ranking: el 20 % de la capacidad se reserva para fiabilidad y empieza por ella, en paralelo, porque los recordatorios dependen de ese servicio.

La reunión deja de ser un pulso de opiniones: se discuten los supuestos de cada cifra.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Priorizar por la voz más alta | Se pierde el foco | Supuestos explícitos con un marco común |
| Obedecer el ranking a ciegas | Falsa precisión | Usar la puntuación para debatir supuestos |
| Inflar el impacto o la confianza | La puntuación se manipula | Exigir evidencia para cada valor |
| Priorizar victorias rápidas cosméticas | No mueven el resultado | Filtrar antes por estrategia |
| Ignorar el trabajo habilitador | Se acumula deuda y fallos | Reservar capacidad explícita |
| Ignorar la urgencia | Se pierde valor con el tiempo | Usar CD3 o WSJF para secuenciar |

## Criterio profesional

Quien gestiona producto con criterio filtra primero por estrategia y reserva capacidad para la salud técnica. Usa RICE para comparar mejoras dentro de un objetivo y CD3 o WSJF para secuenciar trabajo con urgencia. Trata cada puntuación como una lista de supuestos discutibles, desconfía de las diferencias pequeñas y, cuando la confianza es baja, invierte en reducir la incertidumbre antes de construir.

## Checklist

- [ ] Las iniciativas pasan primero un filtro estratégico.
- [ ] El alcance sale de datos reales.
- [ ] Impacto y confianza tienen evidencia.
- [ ] El esfuerzo usa una unidad común.
- [ ] La urgencia se mide con CD3 o WSJF.
- [ ] Hay capacidad reservada para trabajo habilitador.
- [ ] Las diferencias pequeñas no se deciden por decimales.
- [ ] Las iniciativas con confianza baja pasan antes por discovery.

:::callout[Idea clave]{type="key"}
Una fórmula de priorización hace visibles los supuestos; no decide por ti. Filtra por estrategia, usa RICE para comparar y CD3 para secuenciar, y reserva capacidad para el trabajo habilitador.
:::
