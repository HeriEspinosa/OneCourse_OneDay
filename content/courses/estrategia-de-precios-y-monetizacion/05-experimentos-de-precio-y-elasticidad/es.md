---
title: Experimentos de precio y elasticidad de la demanda
slug: experimentos-de-precio-y-elasticidad
objective: Diseñar experimentos de precio éticos y calcular elasticidad e ingreso por visitante para decidir cambios de precio con datos.
minutes: 50
---

## Situación real

Nerea es responsable de crecimiento en Lectora, una app de suscripción de libros digitales a 6,99 € al mes. La dirección quiere subir a 8,99 €. Un analista propone una prueba A/B: la mitad de los usuarios verá 6,99 € y la otra mitad 8,99 €, también los clientes actuales al renovar. A los dos días, un usuario publica capturas de las dos tarifas en redes sociales y pregunta por qué paga más que su pareja. Además, la prueba se detuvo a la semana con un «ganador» por conversión, sin mirar qué pasaba con las renovaciones.

## El concepto

**Elasticidad precio de la demanda.** Mide cuánto cambia la cantidad demandada cuando cambia el precio:

> elasticidad = variación % de la cantidad ÷ variación % del precio

Si su valor absoluto es menor que 1, la demanda es **inelástica**: subir el precio aumenta los ingresos. Si es mayor que 1, es **elástica**: subir el precio reduce los ingresos. La elasticidad cambia por segmento, canal y nivel de precio.

**La métrica correcta.** La conversión sola engaña: un precio más alto casi siempre convierte menos. Se comparan:

- **Ingreso por visitante** (RPV) = precio × tasa de conversión.
- **Retención y reembolsos** a 30, 60 y 90 días.
- **Ingreso por visitante acumulado** en un horizonte que incluya renovaciones.

**Diseño ético y fiable.**

- **Probar con clientes nuevos**, nunca cambiar el precio a clientes actuales como parte de un experimento.
- **Separar por mercado, canal o periodo** cuando mostrar precios distintos a personas similares al mismo tiempo pueda percibirse como injusto o chocar con la normativa de consumo; también se puede probar la presentación (planes, anclas, periodicidad) en lugar del precio.
- **Tamaño de muestra y duración** calculados antes de empezar, incluyendo al menos un ciclo de renovación.
- **Una sola variable** cada vez y un criterio de decisión escrito de antemano.

**Otras técnicas.** El **análisis conjunto** (*conjoint*) mide cuánto valoran los clientes cada atributo de un plan; el método **Gabor-Granger** pregunta la intención de compra a distintos precios. Son útiles antes de un experimento, pero miden intención, no compra.

## Ejemplo trabajado

Nerea detiene la prueba y la rediseña:

1. **Población.** Solo usuarios nuevos de un país, durante seis semanas; en el resto de países se mantiene 6,99 €. Los clientes actuales no participan.
2. **Hipótesis y criterio.** «Subir a 8,99 € aumenta el ingreso por visitante a 90 días al menos un 5 % sin subir los reembolsos más de un punto».
3. **Resultados de conversión.** 4,0 % a 6,99 € frente a 3,4 % a 8,99 €. La conversión cae un 15 % con un precio un 28,6 % mayor: elasticidad ≈ −0,52, demanda **inelástica**.
4. **Ingreso por visitante.** 6,99 × 0,040 = 0,280 € frente a 8,99 × 0,034 = 0,306 €: +9,3 %.
5. **Horizonte de 90 días.** Con retenciones del 80 % y 70 % en los meses 2 y 3 a 6,99 €, y del 78 % y 66 % a 8,99 €, el ingreso acumulado por visitante es 0,699 € frente a 0,746 €: **+6,7 %**, por encima del umbral. Los reembolsos suben 0,4 puntos.

Decisión: aplicar 8,99 € a los clientes nuevos en todos los países, con un plan anual a 79,99 € como alternativa, y comunicar a los clientes actuales una subida, con aviso previo, en su próxima renovación.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Cambiar el precio a clientes actuales en un experimento | Daño a la confianza y posibles problemas legales | Probar solo con clientes nuevos |
| Mostrar precios distintos a personas similares a la vez | Se percibe como injusto | Separar por mercado, canal o periodo |
| Decidir solo por la conversión | Ignora el precio cobrado | Ingreso por visitante |
| Parar la prueba antes de las renovaciones | Se ignora la retención | Incluir al menos un ciclo de renovación |
| Cambiar varias cosas a la vez | No se sabe qué causó el efecto | Una variable por experimento |
| Tratar encuestas de intención como compras | Las personas declaran algo distinto de lo que hacen | Validar con comportamiento real |

## Criterio profesional

Quien experimenta con precios con criterio recuerda que el precio es una promesa a los clientes, no solo una variable. Diseña pruebas que no traicionan esa promesa: clientes nuevos, separación por mercado o por periodo y nunca cambios encubiertos a quien ya paga. Define la hipótesis, la muestra, la duración y el criterio de decisión antes de empezar. Mide el ingreso por visitante y la retención en un horizonte que incluya renovaciones, no solo la conversión del primer día. Y usa encuestas y análisis conjunto para orientar, pero decide con comportamiento real.

## Checklist

- [ ] El experimento solo afecta a clientes nuevos.
- [ ] La separación (mercado, canal o periodo) evita precios distintos para personas similares a la vez.
- [ ] Hipótesis, muestra, duración y criterio están escritos antes de empezar.
- [ ] Mido el ingreso por visitante, no solo la conversión.
- [ ] El horizonte incluye al menos un ciclo de renovación.
- [ ] Calculo la elasticidad por segmento.
- [ ] Cambio una sola variable en cada prueba.

:::callout[Idea clave]{type="key"}
Un experimento de precio responde a una pregunta de negocio sin romper la confianza: prueba con clientes nuevos, compara ingreso por visitante y retención en un horizonte con renovaciones, y decide con un criterio fijado de antemano.
:::
