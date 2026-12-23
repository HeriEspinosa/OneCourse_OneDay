---
title: Modelos de cobro y métrica de valor
slug: modelos-y-metrica-de-valor
objective: Elegir la métrica de valor y el modelo de monetización que escalan con el beneficio percibido por el cliente.
minutes: 50
---

## Situación real

Raquel es *product manager* en Reservalia, un software de reservas para restaurantes que cobra 49 € al mes por usuario. Los grupos de restauración, que obtienen mucho más valor, comparten una sola cuenta entre diez encargados para pagar menos. Un bar pequeño con dos camareros paga lo mismo que un grupo de 40 locales con una sola cuenta. Además, el equipo acaba de lanzar un asistente que confirma reservas por teléfono automáticamente: cuanto mejor funciona, menos personas necesita el cliente… y menos usuarios paga. El precio no tiene nada que ver con el valor.

## El concepto

**La métrica de valor** es la unidad por la que se cobra: usuarios activos, contactos, locales, transacciones o resoluciones. Pesa más en la retención neta de ingresos que subir la tarifa un 10 %, porque decide si cada cuenta paga más cuando obtiene más valor. Se evalúa con tres criterios:

1. **Previsibilidad:** el cliente puede estimar su factura antes de firmar.
2. **Alineación con el resultado:** si el cliente obtiene el doble de valor, considera justo pagar más.
3. **Expansión natural:** el ingreso crece con la adopción sin renegociar cada mes.

**Modelos de cobro.**

| Modelo | Cuándo funciona | Riesgo | Ejemplo |
|---|---|---|---|
| Tarifa plana | Producto simple, clientes parecidos, coste marginal bajo | Techo de expansión; las cuentas intensivas pagan poco | Contabilidad para autónomos |
| Por usuario | Cada persona adicional añade valor propio | Cuentas compartidas; erosión si la automatización reduce personal | CRM comercial, herramientas de diseño colaborativo |
| Por uso | Volumen variable con valor unitario claro | Facturas impredecibles que frenan el consumo | Pasarela de pagos, API de envíos |
| Híbrido (base + uso) | Costes fijos más consumo variable o automatización | Complejidad si hay demasiados componentes | Cuota de plataforma más bloques de resoluciones |

En productos con automatización e IA, el **modelo híbrido** suele funcionar mejor que el cobro puro por usuario: la cuota base da previsibilidad a ambas partes y el componente de uso —o de resultado verificable— captura el valor y el coste variable.

**Freemium frente a prueba.** El freemium es un motor de adquisición, no generosidad. Solo es sostenible si el coste de servir cuentas gratuitas es casi nulo, el mercado es amplio y los usuarios gratuitos atraen a otros (invitaciones, enlaces compartidos, marca visible). Si el producto requiere implantación, soporte humano o cómputo caro, conviene una **prueba gratuita** acotada (7–14 días o hasta un hito de valor) o una **prueba inversa** (*reverse trial*): acceso completo al plan de pago durante un periodo y después paso a un plan básico sin perder los datos.

**No cobres por la acción que crea el hábito.** Si cada consulta o mensaje interno cuesta dinero, los usuarios frenan el uso para ahorrar y terminan cancelando.

## Ejemplo trabajado

Raquel analiza 600 clientes y su uso:

1. **Candidatas.** Usuarios, locales y reservas gestionadas. Los usuarios se comparten y bajan con la automatización. Las reservas varían mucho por temporada y harían la factura impredecible. Los **locales activos** son previsibles, crecen con el cliente y se relacionan con el valor: más locales, más reservas.
2. **Modelo.** Híbrido: 79 € al mes por local, con reservas ilimitadas y usuarios ilimitados (eliminar el límite de usuarios acaba con las cuentas compartidas), más el asistente telefónico como complemento de 0,15 € por reserva confirmada automáticamente, con un tope mensual.
3. **Simulación sobre la base actual.** Los bares de un local pagan 79 € en lugar de 98 € (antes, dos usuarios): mejor percepción en el segmento pequeño. El grupo de 40 locales pasa de 49 € a 3 160 € al mes más el asistente, con un descuento por volumen negociado a partir de 10 locales.
4. **Transición.** Los clientes actuales conservan su precio durante 12 meses y reciben una propuesta personalizada con el valor que obtienen.

El ingreso medio por cuenta sube un 34 % en un año y las cuentas compartidas dejan de tener sentido.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Cobrar por usuario en automatización o IA | Los ingresos caen cuando mejor funciona el producto | Modelo híbrido con base y uso o resultado |
| Cobrar por unidades técnicas opacas | El cliente no entiende qué paga | Unidades de negocio que el cliente reconoce |
| Tarifa plana para perfiles muy distintos | Se deja dinero arriba y se expulsa a los pequeños | Métrica que crece con el cliente |
| Cobrar por la acción diaria que crea hábito | Los usuarios frenan el uso | Cobrar por capacidad o por resultados |
| Freemium con alto coste de servir | Consume caja sin convertir | Prueba acotada o prueba inversa |
| Uso sin tope ni visibilidad | Facturas sorpresa y cancelaciones | Topes, alertas y paneles de consumo |

## Criterio profesional

Quien diseña precios con criterio empieza por entender cómo obtiene valor el cliente y busca una unidad que crezca con ese valor, sea fácil de prever y no castigue el uso. Evalúa varias métricas con datos reales de la base y simula el impacto por segmento antes de decidir. Combina base y uso cuando hay automatización o costes variables, y protege al cliente de sorpresas con topes y visibilidad. Y diseña la transición para la base actual con tanto cuidado como el precio nuevo.

## Checklist

- [ ] La métrica de valor es previsible, está alineada con el resultado y crece con el cliente.
- [ ] He evaluado varias métricas con datos reales de uso.
- [ ] El modelo no penaliza la acción que crea el hábito.
- [ ] Si hay automatización o IA, el modelo no depende solo del número de usuarios.
- [ ] El freemium solo se usa si el coste de servir es casi nulo y hay efecto de red.
- [ ] Hay topes o alertas para evitar facturas sorpresa.
- [ ] He simulado el impacto por segmento antes de cambiar.

:::callout[Idea clave]{type="key"}
Cobra por una unidad que crezca con el valor del cliente, sea previsible y no castigue el uso diario. En productos con automatización o IA, combina una base previsible con un componente de uso o de resultado.
:::
