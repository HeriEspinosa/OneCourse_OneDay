---
title: Atributos de calidad y fitness functions
slug: fitness-functions-y-reglas-de-dependencia
objective: Definir escenarios de atributos de calidad y automatizarlos como fitness functions en CI que protejan reglas de dependencia, ciclos y presupuestos.
minutes: 50
---

## Situación real

Daniel lidera la arquitectura de una plataforma de reservas. Hace dos años el equipo dibujó un diagrama de capas impecable y lo colgó en la wiki. Hoy, el código cuenta otra historia: el dominio importa el repositorio de PostgreSQL, dos módulos de aplicación se importan mutuamente y un módulo `common` del que dependen catorce módulos depende a su vez de otros nueve. Nadie lo decidió: ocurrió poco a poco, PR a PR.

Al mismo tiempo, la latencia de la búsqueda ha pasado de 180 a 650 ms en un año sin que nadie lo notara hasta que lo dijo un cliente, y el *bundle* de la web ha crecido un 70 %. Daniel quiere que las características importantes de la arquitectura se comprueben solas, igual que las pruebas comprueban el comportamiento.

## El concepto

**Atributos de calidad.** Además de lo que hace, un sistema debe cumplir características como rendimiento, disponibilidad, facilidad de cambio, seguridad o facilidad de despliegue. Mejorar una suele costar en otra: más disponibilidad cuesta dinero, más flexibilidad cuesta simplicidad. La arquitectura consiste en elegir qué priorizar.

**Escenarios medibles.** «El sistema debe ser rápido» no se puede comprobar. Un **escenario de atributo de calidad** sí: describe un estímulo, el entorno, la respuesta esperada y una medida.

| Atributo | Escenario | Medida |
|---|---|---|
| Rendimiento | Con 500 búsquedas por segundo en hora punta | p95 por debajo de 300 ms |
| Facilidad de cambio | Un cambio en las reglas de precios | Afecta solo al módulo `pricing` |
| Disponibilidad | Cae una zona de disponibilidad | El servicio sigue respondiendo en menos de 1 minuto |
| Seguridad | Se añade una dependencia | Ninguna vulnerabilidad crítica conocida |

**Fitness functions.** Una *fitness function* es una comprobación automática que verifica que el sistema mantiene una característica arquitectónica. Pueden ser:

- **Atómicas**, sobre una sola característica, como «el dominio no importa infraestructura», u **holísticas**, que combinan varias, como una prueba de carga con presupuesto de latencia y error.
- **Disparadas** en cada cambio, en el CI, o **continuas**, ejecutadas sobre producción, como la vigilancia de un SLO.

Ejemplos habituales: reglas de capas y ciclos con dependency-cruiser o ArchUnit, presupuestos de tamaño de *bundle*, umbrales de latencia en pruebas de carga, compatibilidad de contratos de API y ausencia de vulnerabilidades críticas.

**Métricas de estructura.** La inestabilidad `I = Ce / (Ca + Ce)` ayuda a detectar módulos peligrosos: un módulo del que dependen muchos (Ca alto) pero que también depende de muchos (Ce alto) transmite cambios en todas direcciones. Los ciclos, detectados como componentes fuertemente conexas del grafo de importaciones, indican módulos que en la práctica son uno solo.

**Empezar con lo que duele.** No hace falta automatizarlo todo. Se eligen los dos o tres atributos que más importan al negocio y las regresiones que ya han dolido, y se protegen primero.

## Ejemplo trabajado

Daniel define cuatro escenarios con el equipo de producto: búsqueda con p95 por debajo de 300 ms a 500 peticiones por segundo; el dominio sin dependencias de infraestructura; ningún ciclo entre módulos; y el *bundle* inicial de la web por debajo de 250 KB comprimido.

Para la estructura, escribe una *fitness function* que recibe el grafo de módulos con su capa y sus importaciones. Comprueba que ningún módulo importa una capa más externa que la suya, detecta importaciones de módulos inexistentes, calcula los ciclos y la inestabilidad de cada módulo. En la primera ejecución sobre los 38 módulos, encuentra tres violaciones de capa, dos ciclos y el módulo `common`, con 14 dependencias entrantes y 9 salientes: inestabilidad de 0,39, demasiado acoplado en ambos sentidos.

El equipo no puede arreglarlo todo de golpe, así que registra las violaciones actuales como línea base y hace que el CI falle solo con violaciones nuevas, mientras corrige las existentes en cuatro sprints. `common` se divide en tres módulos más pequeños que dependen solo del dominio.

Para el rendimiento, añade al *pipeline* nocturno una prueba de carga de diez minutos que falla si el p95 de la búsqueda supera los 300 ms, y un presupuesto de *bundle* en cada PR. La primera noche detecta una consulta sin índice que explicaba la mitad del aumento de latencia.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Atributos de calidad sin medida | Discusiones de opinión | Escenarios con estímulo, respuesta y medida |
| Diagramas como única garantía | Erosión silenciosa de la arquitectura | Fitness functions en el CI |
| Exigir cero violaciones el primer día | Se desactiva la comprobación | Línea base y bloqueo de lo nuevo |
| Medir solo en producción | Las regresiones llegan a los clientes | Comprobaciones disparadas en cada cambio |
| Automatizarlo todo a la vez | Mucho ruido y poco valor | Empezar por los atributos que más importan |

## Criterio profesional

La arquitectura que no se comprueba se degrada. Si una característica es importante para el negocio, merece una prueba automática que avise cuando se pierde, igual que una funcionalidad crítica merece pruebas.

Traduce cada preocupación en un escenario medible antes de discutir soluciones. Un escenario bien escrito resuelve la mitad del debate, porque obliga a decir qué significa «rápido», «flexible» o «seguro» en este sistema.

Introduce las *fitness functions* con pragmatismo: línea base para la deuda existente, bloqueo de las regresiones nuevas y revisión periódica de los umbrales cuando cambian las necesidades.

## Checklist

- [ ] Los atributos de calidad prioritarios tienen escenarios medibles.
- [ ] Las reglas de capas y la ausencia de ciclos se comprueban en el CI.
- [ ] Existen presupuestos de rendimiento y de tamaño con umbrales explícitos.
- [ ] La deuda existente tiene línea base y solo bloquean las violaciones nuevas.
- [ ] Las métricas de inestabilidad se revisan para detectar módulos peligrosos.

:::callout[Idea clave]{type="key"}
Convierte cada atributo de calidad importante en un escenario medible y protégelo con una fitness function automática: reglas de capas, ausencia de ciclos, presupuestos de latencia y de tamaño, con una línea base para la deuda existente y bloqueo de lo nuevo.
:::
