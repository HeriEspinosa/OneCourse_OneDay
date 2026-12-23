---
title: Calificación MEDDPICC y salud de las oportunidades
slug: calificacion-meddpicc-y-salud-de-oportunidades
objective: Calificar oportunidades enterprise con MEDDPICC, detectar señales de riesgo objetivas y asignar categorías de forecast con reglas comunes.
minutes: 50
---

## Situación real

En la revisión semanal de AtlasGrid, cada ejecutivo defiende sus oportunidades con argumentos distintos: «el cliente está muy contento», «tenemos buena relación con TI», «firman este mes seguro». Sonia, directora de ventas, no tiene forma de comparar. Cuando pregunta quién es el comprador económico de una oportunidad de 150.000 USD en *Commit*, el silencio dura diez segundos. Sonia quiere un lenguaje común para calificar y unas reglas que digan qué entra en cada categoría del forecast.

## El concepto

**Qué es MEDDPICC.** Es un marco de calificación para ventas complejas, derivado de MEDDIC, que nació en la empresa de software PTC en los años noventa. Cada letra es una pregunta que el equipo debe poder responder con evidencias del comprador:

| Letra | Elemento | Pregunta clave |
|---|---|---|
| M | *Metrics* (métricas) | ¿Qué impacto económico medible espera el cliente? |
| E | *Economic buyer* (comprador económico) | ¿Quién aprueba el presupuesto y lo hemos visto? |
| D | *Decision criteria* (criterios de decisión) | ¿Con qué criterios comparará las opciones? |
| D | *Decision process* (proceso de decisión) | ¿Qué pasos y personas intervienen hasta el sí? |
| P | *Paper process* (proceso de contratación) | ¿Qué pasa con seguridad, legal y compras hasta la firma? |
| I | *Identify pain* (dolor identificado) | ¿Qué problema urgente justifica actuar ahora? |
| C | *Champion* (campeón) | ¿Quién vende por nosotros dentro y lo ha demostrado? |
| C | *Competition* (competencia) | ¿Contra quién competimos, incluido «no hacer nada»? |

**Puntuar con evidencias.** Un sistema sencillo da a cada elemento 0 (desconocido), 1 (parcial, según nuestra interpretación) o 2 (verificado por el comprador, por ejemplo por escrito o en una reunión con la persona adecuada). El total va de 0 a 16. La clave está en el 2: «creemos que el comprador económico es Carlos» vale 1; «Carlos validó el retorno en una reunión» vale 2.

**Señales de riesgo objetivas.** Algunas señales predicen problemas aunque la puntuación sea alta:

- **Hilo único:** menos de 3 contactos activos.
- **Sin comprador económico** o **sin campeón**.
- **Oportunidad estancada:** más del doble del ciclo medio sin cerrarse.
- **Fecha que se desliza:** la fecha de cierre se ha movido dos veces o más.

**Reglas comunes de forecast.** Las categorías se asignan con reglas, no con intuición. Por ejemplo:

1. Si la oportunidad está estancada, pasa a **Omitted**.
2. Es **Commit** solo en etapa ejecutiva o de negociación, con comprador económico y campeón verificados y sin ninguna señal de riesgo.
3. Es **Best case** si ha pasado el descubrimiento y su puntuación es suficiente.
4. En otro caso, **Pipeline**.

Las reglas no sustituyen al juicio, pero obligan a explicar cada excepción.

**Calificar también es descalificar.** El mayor valor de MEDDPICC es detectar pronto las oportunidades que no van a cerrarse y liberar tiempo para las que sí. Una oportunidad sin dolor identificado ni comprador económico después de dos meses es una candidata a cerrarse como perdida.

**Usarlo en las conversaciones.** En las revisiones, las preguntas cambian de «¿cómo lo ves?» a «¿qué evidencia tenemos del proceso de contratación?». Los huecos de la puntuación se convierten en el plan de la semana.

## Ejemplo trabajado

Sonia revisa con el equipo cinco oportunidades.

1. **Meridian (240.000 USD).** Negociación, 4 contactos, comprador económico y campeón verificados, sin alertas: 14 puntos y **Commit**.
2. **Nortia (120.000 USD).** Etapa ejecutiva y 11 puntos, pero el comprador económico solo está identificado, no verificado: **Best case**. Plan: reunión con su director financiero.
3. **Ibercargo (90.000 USD).** Un solo contacto, sin comprador económico y la fecha movida dos veces: tres alertas, 7 puntos y **Pipeline**. Plan: conseguir acceso al comprador económico en dos semanas o descalificar.
4. **Solvia (150.000 USD).** 13 puntos, pero creada hace 275 días con un ciclo medio de 100: **Omitted**. El ejecutivo descubre que el proyecto se aplazó al año siguiente.
5. **Almacor (60.000 USD).** 12 puntos, pero aún en descubrimiento: **Pipeline**.

El *Commit* baja de 600.000 a 240.000 USD. Es menos cómodo, pero al final del trimestre el resultado se desvía solo un 6 %.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Puntuar con la intuición del vendedor | Todo parece verificado | 2 solo con evidencia del comprador |
| *Commit* con señales de riesgo | Sorpresas al cierre | Reglas comunes de categoría |
| Ignorar el proceso de contratación | Retrasos de seguridad y legal | Puntuar el *paper process* desde la evaluación |
| No contar «no hacer nada» como competencia | Se sobrestima la urgencia | Incluir el statu quo |
| Mantener oportunidades estancadas | Pipeline inflado | Pasarlas a *Omitted* o cerrarlas |
| Usar MEDDPICC como formulario | Nadie actúa | Convertir los huecos en el plan |

## Criterio profesional

Quien califica oportunidades con criterio exige evidencias del comprador antes de dar un elemento por verificado, vigila señales objetivas de riesgo y aplica las mismas reglas de forecast a todo el equipo. Usa la calificación para descalificar pronto y para decidir el siguiente paso de cada oportunidad, no para rellenar el CRM.

## Checklist

- [ ] Cada oportunidad tiene los 8 elementos puntuados.
- [ ] Un 2 exige evidencia del comprador.
- [ ] Se vigilan el hilo único, el comprador y el campeón.
- [ ] Se detectan las oportunidades estancadas.
- [ ] Se cuentan los deslizamientos de la fecha de cierre.
- [ ] Las categorías de forecast siguen reglas comunes.
- [ ] Los huecos de la puntuación se convierten en acciones.
- [ ] Se descalifica pronto lo que no avanza.

:::callout[Idea clave]{type="key"}
MEDDPICC solo funciona con evidencias del comprador y reglas comunes. Puntúa lo verificado, vigila las señales de riesgo y deja que las reglas, no el optimismo, decidan qué entra en Commit.
:::
