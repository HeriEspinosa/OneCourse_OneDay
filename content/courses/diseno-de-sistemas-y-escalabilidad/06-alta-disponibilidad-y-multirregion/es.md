---
title: Alta disponibilidad y arquitecturas multirregión
slug: alta-disponibilidad-y-multirregion
objective: Calcular la disponibilidad de arquitecturas en serie y en paralelo y elegir estrategias multizona y multirregión según RPO y RTO.
minutes: 50
---

## Situación real

Una plataforma de pagos promete a sus clientes un 99,95 % de disponibilidad, pero todo corre en una sola zona de un proveedor de nube. El mes pasado, una caída de esa zona la dejó fuera de servicio 3 horas y la restauración desde copias tardó otras 2, con 40 minutos de transacciones perdidas. Dirección pregunta cuánto costaría sobrevivir a la caída de una zona, o de una región entera, y qué se puede prometer de verdad. Te piden las cuentas y la arquitectura.

## El concepto

**Medir la disponibilidad.** La disponibilidad es la fracción del tiempo en que el servicio funciona. Cada «nueve» divide entre diez la caída permitida:

| Disponibilidad | Caída permitida al año | Al mes (30 días) |
|---|---|---|
| 99 % | ~3,65 días | ~7,2 horas |
| 99,9 % | ~8,8 horas | ~43 minutos |
| 99,95 % | ~4,4 horas | ~22 minutos |
| 99,99 % | ~53 minutos | ~4,3 minutos |

**Serie y paralelo.** Si una petición atraviesa componentes **en serie**, las disponibilidades se **multiplican**: cinco componentes al 99,9 % dan 0,999⁵ ≈ 99,5 %. Cada dependencia síncrona resta. Con componentes **redundantes en paralelo**, el sistema falla solo si fallan todos: dos réplicas independientes al 99 % dan 1 − 0,01² = 99,99 %. La redundancia multiplica los nueves, siempre que los fallos sean realmente independientes. Una dependencia síncrona con un SLA del 99,5 % limita tu disponibilidad a ese valor, salvo que la desacoples con caché, colas o un proveedor alternativo.

**RPO y RTO.** El **RPO** (*Recovery Point Objective*) es la pérdida máxima de datos aceptable; el **RTO** (*Recovery Time Objective*), el tiempo máximo para recuperar el servicio. Ambos se fijan por servicio y deciden la estrategia:

| Estrategia | RTO típico | RPO típico | Coste |
|---|---|---|---|
| Copias de seguridad y restauración | Horas | Horas | Bajo |
| Piloto (*pilot light*): datos replicados, cómputo mínimo | Decenas de minutos | Minutos | Medio |
| Espera en caliente (*warm standby*) | Minutos | Segundos o minutos | Alto |
| Activo-activo multirregión | Segundos | Casi cero | Muy alto |

**Zonas y regiones.** Entre **zonas** de una misma región la latencia es de 1–2 ms, así que se replica de forma **síncrona** y el RPO es cero ante la caída de una zona. Entre **regiones**, la latencia es de decenas de milisegundos y se replica de forma **asíncrona**, con un RPO de segundos. El teorema **PACELC** resume el dilema: ante una partición se elige entre consistencia y disponibilidad, y en funcionamiento normal, entre latencia y consistencia.

**Failover sin cerebro dividido.** Promover una réplica exige **quórum** y **aislar** (*fencing*) al primario antiguo; si no, dos nodos aceptan escrituras y los datos divergen. Si el failover depende del DNS, los TTL deben ser cortos.

**Copias que funcionan.** Copias cifradas, inmutables o en otra cuenta o región, y **restauraciones de prueba periódicas**: una copia que nunca se ha restaurado no es una copia de seguridad.

## Ejemplo trabajado

**Paso 1. Objetivos.** Pagos: RPO 0 ante la caída de una zona y menos de 1 minuto ante la de una región; RTO de 5 minutos. Informes: RPO de 24 horas y RTO de 8 horas.

**Paso 2. Multizona.** La base de datos de pagos pasa a un primario con réplica síncrona en otra zona y failover automático; la API corre en tres zonas detrás del balanceador.

**Paso 3. Multirregión.** Una segunda región en espera en caliente recibe replicación asíncrona; el failover regional está automatizado con un runbook y TTL de DNS de 60 segundos.

**Paso 4. Dependencias.** El proveedor antifraude, con SLA del 99,5 %, pasa a tener un modo degradado con reglas locales para no limitar la disponibilidad de los pagos.

**Paso 5. Ensayo.** Cada trimestre se simula la caída de una zona y, cada semestre, la de una región. El último ensayo regional recupera el servicio en 4 minutos y pierde 12 segundos de datos.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Prometer nueves sin calcularlos | SLA imposibles de cumplir | Calcular serie y paralelo |
| Todo en una zona | Caídas completas por un fallo local | Multizona con failover automático |
| Dependencias síncronas débiles | La disponibilidad cae a la del proveedor | Desacoplar o degradar |
| Failover sin fencing | Dos primarios y datos divergentes | Quórum y aislamiento |
| Copias nunca restauradas | Sorpresas el día del desastre | Restauraciones de prueba periódicas |
| Planes que nadie ensaya | RTO real muy superior al previsto | Ensayos programados |

## Criterio profesional

- **Cada nueve cuesta diez veces más.** Elige la disponibilidad según el impacto real de la caída.
- **Fija RPO y RTO por servicio.** No todo necesita activo-activo.
- **Lo que no se ensaya no funciona.** Los failovers y las restauraciones se practican.
- **Elimina dependencias síncronas débiles.** Tu disponibilidad nunca supera la de lo que llamas en serie.

## Checklist

- [ ] Calculé la disponibilidad de la ruta crítica en serie y en paralelo.
- [ ] Cada servicio tiene un RPO y un RTO definidos.
- [ ] Los componentes críticos están en varias zonas con failover automático.
- [ ] La estrategia multirregión coincide con los objetivos de recuperación.
- [ ] El failover usa quórum y fencing, y los TTL de DNS son cortos.
- [ ] Las copias se restauran y los failovers se ensayan periódicamente.

:::callout[Idea clave]{type="key"}
La disponibilidad se calcula: en serie se multiplica a la baja y en paralelo sube con la redundancia. RPO y RTO deciden la estrategia, desde copias de seguridad hasta activo-activo, y solo los ensayos regulares demuestran que el plan funciona.
:::
