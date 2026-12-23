---
title: 'ADRs y evolución arquitectónica: monolito modular frente a microservicios'
slug: adr-y-evolucion-arquitectonica
objective: Evaluar trade-offs entre monolito modular y microservicios y redactar un ADR defendible con contexto, alternativas y consecuencias.
minutes: 50
---

## Situación real

Raquel es la arquitecta principal de FlowLedger, una fintech de pagos a proveedores que ha pasado de 8 a 25 desarrolladores en un año. El monolito en Node.js tarda 40 minutos en pasar el *pipeline*, se despliega dos veces por semana y cada despliegue es tenso. En una reunión, el director técnico propone dividirlo en doce microservicios «como hacen las grandes». Otros defienden que el problema es la falta de orden interno, no el monolito.

Nadie recuerda por qué se tomaron las decisiones anteriores: por qué hay dos colas distintas, por qué los informes leen de una réplica o por qué se abandonó GraphQL. Cada discusión empieza de cero. Raquel necesita decidir con criterio y dejar escrito el porqué, para que la decisión se pueda revisar con datos en lugar de opiniones.

## El concepto

**Monolito modular y microservicios.** Un **monolito modular** se despliega como una unidad pero está dividido internamente en módulos con fronteras estrictas. Los **microservicios** son unidades desplegables por separado, cada una con sus datos. Ninguna opción es mejor en abstracto:

| Aspecto | Monolito modular | Microservicios |
|---|---|---|
| Despliegue | Uno para todo | Independiente por servicio |
| Consistencia | Transacciones locales | Consistencia eventual y sagas |
| Operación | Una aplicación que observar | Muchas, con red, colas y trazas |
| Autonomía de equipos | Limitada por el despliegue común | Alta si las fronteras son buenas |
| Coste de un error de frontera | Bajo: se mueve código | Alto: se mueven datos y contratos |

Los microservicios compensan cuando hay necesidades reales de despliegue independiente, de escalado distinto por parte o de autonomía de muchos equipos. Si las fronteras internas no están claras, repartir el código en servicios solo convierte llamadas a funciones en llamadas de red: un **monolito distribuido**.

**Ley de Conway.** Los sistemas tienden a reflejar la estructura de comunicación de los equipos que los construyen. Las fronteras de la arquitectura y las de los equipos deben diseñarse juntas.

**Architecture Decision Records.** Un ADR es un documento breve que registra una decisión importante:

- **Título y estado:** propuesto, aceptado, sustituido.
- **Contexto:** el problema, las fuerzas y las restricciones, con datos.
- **Alternativas consideradas:** con sus pros y contras.
- **Decisión:** qué se hará.
- **Consecuencias:** lo que se gana, lo que se pierde y qué se vigilará.

Los ADR se guardan junto al código y no se reescriben: si una decisión cambia, un ADR nuevo sustituye al anterior.

**Reversibilidad.** Algunas decisiones son puertas de doble sentido (fáciles de deshacer) y otras de un solo sentido. Las segundas merecen más análisis y conviene retrasarlas hasta tener evidencia.

## Ejemplo trabajado

Raquel recoge datos antes de decidir. El *pipeline* tarda 40 minutos porque toda la suite de pruebas se ejecuta en cada cambio; los despliegues fallan sobre todo por migraciones de base de datos que afectan a tablas compartidas por varios equipos; y solo el módulo de notificaciones tiene un patrón de carga distinto, con picos diez veces mayores a fin de mes.

Escribe el ADR-012, «Evolución de FlowLedger: monolito modular con extracción selectiva»:

- **Contexto:** 25 desarrolladores en cuatro equipos, 2 despliegues por semana, *pipeline* de 40 minutos y el 60 % de los fallos de despliegue causados por migraciones compartidas.
- **Alternativas:** doce microservicios; monolito tal como está; monolito modular.
- **Decisión:** reorganizar en cinco módulos alineados con los cuatro equipos y un módulo de plataforma, con esquemas de base de datos propios por módulo y reglas de dependencias en el CI; ejecutar solo las pruebas de los módulos afectados; extraer notificaciones como primer servicio independiente.
- **Consecuencias:** se mantiene la consistencia transaccional en pagos; se acepta el coste de operar un servicio adicional; se revisará en seis meses con frecuencia de despliegue, tiempo de entrega y tasa de fallos de cambio.

Seis meses después, el *pipeline* tarda 12 minutos, se despliega a diario y los fallos de despliegue han bajado a la mitad. El siguiente candidato a extraer se decidirá con un ADR nuevo y con datos.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Microservicios por moda | Monolito distribuido, más lento y frágil | Decidir por necesidades medidas |
| Dividir sin fronteras internas claras | Servicios acoplados por llamadas síncronas | Modularizar antes de distribuir |
| Base de datos compartida entre servicios | Despliegues acoplados por el esquema | Datos propios por módulo o servicio |
| Decisiones sin registrar | Debates repetidos y pérdida de contexto | ADR breves junto al código |
| ADR sin alternativas ni consecuencias | Decisiones que no se pueden revisar | Contexto con datos, opciones y criterios de revisión |

## Criterio profesional

Parte del problema, no de la solución. «Necesitamos microservicios» no es un problema; «los despliegues fallan por migraciones compartidas» sí lo es, y admite varias soluciones de coste muy distinto.

Prefiere las decisiones reversibles y pospone las irreversibles hasta tener evidencia. Modularizar un monolito es barato de ajustar; deshacer una mala división en servicios no lo es.

Escribe ADR cortos y honestos. Su valor está en el contexto y en las consecuencias aceptadas: dentro de un año, alguien sabrá por qué se decidió así y qué datos debería mirar para cambiarlo.

## Checklist

- [ ] El problema está descrito con datos antes de elegir arquitectura.
- [ ] Se han comparado al menos tres alternativas.
- [ ] Las fronteras de módulos y equipos se han diseñado juntas.
- [ ] El ADR registra contexto, decisión, consecuencias y criterio de revisión.
- [ ] Las decisiones irreversibles se toman con evidencia.

:::callout[Idea clave]{type="key"}
Decide la arquitectura por los problemas que mides, no por la moda: modulariza antes de distribuir, extrae servicios solo donde hay una necesidad real y registra cada decisión en un ADR con contexto, alternativas, consecuencias y cuándo revisarla.
:::
