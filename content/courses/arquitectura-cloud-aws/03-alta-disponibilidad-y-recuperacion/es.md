---
title: Alta disponibilidad, SLA, RPO y recuperación ante desastres
slug: alta-disponibilidad-y-recuperacion
objective: Calcular disponibilidad en serie y paralelo, presupuesto de indisponibilidad por SLA y diseñar recuperación Multi-AZ o Multi-Región según RPO y RTO.
minutes: 50
---

## Situación real

Marina es arquitecta en una plataforma de telemedicina que acaba de firmar con una red de hospitales un SLA del 99,95 % para la reserva de consultas. El contrato también exige no perder más de 5 minutos de datos clínicos (RPO) y recuperar el servicio en menos de una hora ante un desastre regional (RTO).

La arquitectura actual no se diseñó con esos números en mente: la API corre en una sola zona de disponibilidad, la base de datos es una instancia RDS sin Multi-AZ y la reserva espera de forma síncrona la confirmación de un proveedor externo de videollamadas con un SLA del 99,9 %. El mes pasado, una caída de la zona dejó el servicio fuera de línea 50 minutos, más del doble de lo que el nuevo contrato permitirá. Marina necesita demostrar con cálculos que el nuevo diseño cumple, y no solo confiar en que «AWS es muy fiable».

## El concepto

**Disponibilidad compuesta.** Combinar componentes cambia el resultado según dependan entre sí o se respalden:

- **En serie:** la petición falla si cae **cualquiera**. Se multiplican las disponibilidades: `A = A₁ × A₂ × … × Aₙ`. Dos servicios del 99,9 % en serie dan 99,80 %. Cada dependencia síncrona obligatoria resta disponibilidad.
- **En paralelo:** el sistema solo cae si caen **todos** a la vez: `A = 1 − (1 − A₁) × (1 − A₂)`. Dos nodos independientes del 99 % dan 99,99 %.

**Presupuesto de indisponibilidad.** Un SLA se traduce en minutos multiplicando la fracción de indisponibilidad por 43 200 minutos al mes (30 días) o 525 600 al año:

| SLA | Caída máxima al mes | Caída máxima al año |
|---|---|---|
| 99 % | 432 min (~7,2 h) | ~3,65 días |
| 99,9 % | 43,2 min | ~8,76 h |
| 99,95 % | 21,6 min | ~4,38 h |
| 99,99 % | 4,32 min | ~52,6 min |
| 99,999 % | ~26 s | ~5,26 min |

El SLA de AWS cubre su infraestructura, no tu aplicación: un despliegue defectuoso o una migración que bloquea tablas tumban tu servicio sin que AWS incumpla nada.

**RPO, RTO y estrategias.** El **RPO** es la pérdida máxima tolerable de datos, medida en tiempo, y dicta el tipo de replicación. El **RTO** es el tiempo máximo para volver a operar y dicta cuánta infraestructura mantienes preparada. **Multi-AZ** permite replicación síncrona con RPO cercano a cero frente a fallos de un centro de datos. **Multi-Región** protege de una caída regional completa, pero la distancia obliga a replicación asíncrona (Aurora Global Database, replicación entre regiones de S3, DynamoDB Global Tables).

| Estrategia | RTO típico | RPO típico | Coste continuo |
|---|---|---|---|
| Backup & Restore | Horas | Horas | Mínimo |
| Pilot Light | Decenas de minutos | Minutos | Bajo: datos replicados y cómputo apagado |
| Warm Standby | Minutos | Segundos a minutos | Medio: entorno reducido siempre activo |
| Multi-Site Active-Active | Casi cero | Casi cero | Máximo |

## Ejemplo trabajado

Marina modela la ruta crítica de una reserva como cuatro componentes en serie. Con el diseño propuesto, la API corre en dos AZ con una disponibilidad de 99,5 % por zona, lo que en paralelo da `1 − 0,005² = 99,9975 %`. Con el ALB (99,99 %), RDS Multi-AZ (99,95 %) y el proveedor de vídeo (99,9 %), el total es `0,9999 × 0,999975 × 0,9995 × 0,999 ≈ 99,84 %`, por debajo del 99,95 % contratado.

El cálculo señala dónde actuar. Primero, la videollamada no tiene por qué bloquear la reserva: la cita se confirma y el enlace de vídeo se genera de forma asíncrona, con un segundo proveedor de respaldo. Con dos proveedores en paralelo, ese componente pasa a `1 − 0,001² = 99,9999 %`. Aun así, el total queda en 99,94 %: ahora el límite es la base de datos. Al migrar a Aurora, con un SLA del 99,99 %, la cadena llega a `0,9999 × 0,999975 × 0,9999 × 0,999999 ≈ 99,977 %`. Eso equivale a unos 10 minutos de caída al mes, por debajo de los 21,6 permitidos, con margen para despliegues.

Para el desastre regional, un RPO de 5 minutos y un RTO de una hora apuntan a **Pilot Light**: Aurora Global Database replica en segundos a la región secundaria, la infraestructura está definida en código y desplegada con cero réplicas, y un runbook ensayado cada trimestre escala el cómputo y cambia el DNS. En el primer simulacro, la recuperación completa tarda 34 minutos.

## Errores frecuentes y antipatrones

| Antipatrón | Consecuencia | Alternativa profesional |
|---|---|---|
| Desplegar en una sola AZ | La caída de una zona tumba el servicio | Al menos dos AZ para cómputo y datos |
| Sumar en lugar de multiplicar disponibilidades en serie | Se promete un SLA que la arquitectura no alcanza | Calcular la cadena completa de dependencias síncronas |
| Dependencias externas síncronas en la ruta crítica | El SLA del proveedor limita el tuyo | Procesamiento asíncrono, degradación o proveedor redundante |
| Active-active multirregión para un RTO de horas | Coste muy superior al necesario | Elegir la estrategia que cumple exactamente RPO y RTO |
| Plan de recuperación nunca ensayado | El RTO real es desconocido hasta el desastre | Simulacros periódicos con tiempos medidos |
| Confundir el SLA de AWS con el de tu aplicación | Caídas propias que nadie había contemplado | Presupuesto de errores que incluya despliegues y cambios |

## Criterio profesional

Calcula antes de prometer. La disponibilidad de un sistema es una propiedad de su arquitectura, y se puede estimar con aritmética sencilla. Ese cálculo te dice qué componente limita el resultado y dónde invertir: a veces es más barato quitar una dependencia síncrona que duplicar infraestructura.

Cada nueve adicional multiplica coste y complejidad. Pacta con negocio el nivel que realmente necesita y puede pagar, y traduce el SLA en minutos para que todo el equipo entienda el presupuesto de errores, incluidos los despliegues y migraciones.

Elige la estrategia de recuperación por los objetivos de RPO y RTO, no por moda, y ensáyala. Un plan de recuperación que no se ha probado no es un plan: es una hipótesis.

## Checklist

- [ ] He calculado la disponibilidad compuesta de la ruta crítica.
- [ ] La arquitectura cumple el SLA con margen para despliegues y cambios.
- [ ] Ninguna dependencia externa síncrona limita el SLA sin alternativa.
- [ ] El RPO y el RTO están acordados por escrito y justifican la estrategia elegida.
- [ ] La recuperación se ensaya periódicamente y su tiempo real está medido.

:::callout[Idea clave]{type="key"}
En serie se multiplican las disponibilidades; en paralelo se multiplican las probabilidades de fallo. Calcula la ruta crítica antes de firmar un SLA, elimina dependencias síncronas innecesarias y elige la estrategia de recuperación que cumple exactamente el RPO y el RTO.
:::
