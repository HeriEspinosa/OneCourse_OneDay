---
title: Migración incremental con Strangler Fig
slug: migracion-incremental-strangler-fig
objective: Planificar la sustitución incremental de un sistema heredado con Strangler Fig, branch by abstraction, tráfico en sombra y retirada controlada.
minutes: 50
---

## Situación real

Gabriela dirige la modernización del sistema de siniestros de una aseguradora: una aplicación PHP de doce años, con una base de datos de 400 tablas y lógica de negocio repartida entre código, procedimientos almacenados y *triggers*. Hace dos años, la empresa intentó reescribirla desde cero. Tras dieciocho meses, la versión nueva todavía no cubría la mitad de los casos y el sistema antiguo había seguido cambiando, así que el proyecto se canceló.

Ahora la dirección quiere intentarlo otra vez, pero sin otro salto al vacío. El sistema no puede detenerse, los peritos lo usan a diario y nadie conoce todas sus reglas. Gabriela necesita un plan que entregue valor cada pocas semanas, que se pueda detener en cualquier momento sin perder lo conseguido y que reduzca el riesgo paso a paso.

## El concepto

**Por qué fallan las reescrituras completas.** Una reescritura de golpe persigue un objetivo móvil: mientras se construye, el sistema original sigue cambiando. No entrega valor hasta el final, acumula riesgo en un único cambio y obliga a descubrir de una vez todas las reglas ocultas.

**Strangler Fig.** El patrón, descrito por Martin Fowler, debe su nombre a una higuera que crece alrededor de un árbol hasta sustituirlo. Se coloca una **fachada** (un *proxy* o pasarela) delante del sistema antiguo. Después, funcionalidad a funcionalidad, se construye la versión nueva y la fachada desvía hacia ella el tráfico correspondiente. Cuando una parte del sistema antiguo deja de recibir tráfico, se retira.

**Técnicas complementarias.**

| Técnica | Para qué sirve |
|---|---|
| **Pruebas de caracterización** | Capturar el comportamiento actual antes de cambiarlo, aunque nadie lo haya documentado |
| **Branch by abstraction** | Introducir una interfaz dentro del código antiguo para cambiar la implementación sin ramas largas |
| **Tráfico en sombra** | Enviar las peticiones reales también al sistema nuevo y comparar respuestas sin afectar al usuario |
| **Despliegue progresivo** | Pasar el tráfico al sistema nuevo por porcentajes, con vuelta atrás inmediata |
| **Capa anticorrupción** | Traducir el modelo del sistema antiguo para que no contamine el nuevo |

**Los datos.** Es la parte más difícil. Mientras conviven ambos sistemas, los datos deben estar sincronizados. Escribir a la vez en las dos bases de datos desde la aplicación reproduce el problema de la doble escritura; es más seguro que uno de los sistemas sea el dueño de cada dato y que el otro reciba los cambios por eventos o por captura de cambios (CDC).

**Priorizar.** Se empieza por funcionalidades con valor visible y riesgo acotado, por ejemplo una consulta de solo lectura con mucho tráfico, y se dejan para después las más entrelazadas.

## Ejemplo trabajado

Gabriela mapea el sistema en doce capacidades y las ordena por valor y riesgo. La primera es la consulta del estado de un siniestro: el 45 % del tráfico, solo lectura y sin dependencias complejas.

Coloca una pasarela delante de la aplicación PHP que, al principio, envía todo al sistema antiguo. Construye el servicio nuevo de consulta, que lee una réplica de los datos alimentada por CDC desde la base de datos antigua. Antes de exponerlo, escribe pruebas de caracterización con 300 siniestros reales.

Durante dos semanas, la pasarela duplica en sombra todas las consultas y compara las respuestas. El 0,4 % no coincide: el sistema antiguo redondea los importes de franquicia de una forma no documentada. El equipo reproduce la regla, la documenta y la diferencia baja a cero. Entonces pasa el tráfico real por fases: 5 %, 25 %, 50 % y 100 %, con vuelta atrás en un clic.

Para la apertura de siniestros, que sí escribe datos, usa branch by abstraction: introduce en el código PHP una interfaz `ClaimRegistration` con la implementación antigua, y después la sustituye por una que llama al servicio nuevo, que pasa a ser el dueño de esos datos y publica eventos hacia la base de datos antigua.

Nueve meses después, el 70 % del tráfico va al sistema nuevo, se han retirado tres módulos del antiguo con sus tablas y cada fase ha entregado mejoras visibles a los peritos. El proyecto se podría detener en cualquier momento sin perder lo logrado.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Reescribir todo de golpe | Años sin valor y riesgo concentrado | Sustitución incremental por capacidades |
| Cambiar sin capturar el comportamiento actual | Reglas ocultas perdidas | Pruebas de caracterización y tráfico en sombra |
| Doble escritura desde la aplicación | Datos desincronizados | Un dueño por dato y sincronización por eventos o CDC |
| Pasar el 100 % del tráfico de una vez | Incidentes sin vuelta atrás | Despliegue progresivo con reversión inmediata |
| No retirar nunca el código antiguo | Dos sistemas que mantener para siempre | Retirada planificada al quedar sin tráfico |

## Criterio profesional

Diseña la migración para que cada paso valga por sí mismo. Si el proyecto se detiene mañana, lo ya migrado debe seguir funcionando y aportando valor; esa es la mejor protección contra los recortes y los cambios de prioridad.

Respeta el sistema antiguo: contiene años de reglas de negocio, muchas sin documentar. Las pruebas de caracterización y el tráfico en sombra son la forma de descubrirlas antes de que lo hagan los usuarios.

Mide el avance por lo retirado, no solo por lo construido. El objetivo no es tener un sistema nuevo, sino dejar de mantener el antiguo; celebra cada módulo apagado.

## Checklist

- [ ] El sistema está dividido en capacidades priorizadas por valor y riesgo.
- [ ] Una fachada controla a qué sistema va cada petición.
- [ ] El comportamiento actual se captura con pruebas de caracterización y tráfico en sombra.
- [ ] Cada dato tiene un único dueño y se sincroniza por eventos o CDC.
- [ ] Hay un plan de retirada para cada parte del sistema antiguo.

:::callout[Idea clave]{type="key"}
Sustituye un sistema heredado poco a poco: una fachada que desvía tráfico capacidad a capacidad, pruebas de caracterización y tráfico en sombra para no perder reglas ocultas, un único dueño por dato y la retirada del código antiguo como medida real de avance.
:::
