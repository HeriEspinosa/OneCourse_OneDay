---
title: Replicación, consenso y particiones de red
slug: replicacion-consenso-y-particiones
objective: Analizar modelos de consistencia, quórums y consenso para elegir replicación y conmutación por error que resistan particiones de red.
minutes: 50
---

## Situación real

Jorge es arquitecto en una cadena de tiendas que vende también por Internet. El inventario vive en PostgreSQL con un primario y una réplica asíncrona en otra zona. Un *script* vigila el primario y, si no responde en diez segundos, promociona la réplica. Un martes, un fallo de red aísla al primario del *script*, pero no de los servidores de aplicación de su zona. El *script* promociona la réplica y, durante cuatro minutos, hay **dos primarios** aceptando escrituras. Se venden 340 unidades que no existen.

Además, los clientes se quejan de que, tras comprar, la página sigue mostrando el stock antiguo: las lecturas van a la réplica, que lleva unos segundos de retraso. Y al revisar el incidente, el equipo descubre que las escrituras de los últimos ocho segundos antes de la promoción se perdieron, porque no habían llegado a la réplica. Jorge necesita entender qué garantías ofrece su sistema y cuáles debería ofrecer.

## El concepto

**Replicación síncrona y asíncrona.** En la asíncrona, el primario confirma la escritura sin esperar a la réplica: es rápida, pero si el primario cae se pierde lo que la réplica aún no tenía. Ese **retraso de replicación** determina el RPO real. En la síncrona, el primario espera a que al menos una réplica confirme: no se pierde nada confirmado, a cambio de más latencia.

**Modelos de consistencia.** No todos los datos necesitan la misma garantía:

| Modelo | Garantía | Ejemplo de uso |
|---|---|---|
| **Fuerte (linealizable)** | Toda lectura ve la última escritura confirmada | Stock al vender, saldos |
| **Leer lo propio** | Un usuario ve siempre sus propias escrituras | Ver el pedido recién hecho |
| **Lecturas monótonas** | Un usuario nunca ve datos más antiguos que los ya vistos | Historial de pedidos |
| **Eventual** | Las réplicas acaban convergiendo | Contadores de visitas, recomendaciones |

**CAP y PACELC.** Ante una **partición de red**, un sistema distribuido debe elegir entre seguir respondiendo (disponibilidad) o garantizar que no hay datos contradictorios (consistencia): no puede tener ambas. PACELC añade que, incluso sin partición, hay un compromiso entre latencia y consistencia.

**Quórums.** Con N réplicas, si cada escritura se confirma en W y cada lectura consulta R, la condición `R + W > N` garantiza que toda lectura toca al menos una réplica con la última escritura. Con N = 3, W = 2 y R = 2, se cumple: 4 > 3.

**Consenso y elección de líder.** Algoritmos como Raft o Paxos permiten a un grupo de nodos ponerse de acuerdo aunque algunos fallen, siempre que haya **mayoría**. Un clúster de 3 nodos tolera 1 caída; uno de 5, 2. Por eso se usan números impares: 4 nodos toleran lo mismo que 3. Un líder solo actúa como tal mientras la mayoría lo reconoce, y la parte minoritaria de una partición deja de aceptar escrituras.

**Fencing tokens.** Un líder antiguo puede creer que sigue siéndolo, por ejemplo tras una pausa larga. Cada nuevo líder recibe un número creciente (*fencing token*) y el almacenamiento rechaza escrituras con un número menor al último visto. Así, el primario aislado no puede corromper datos aunque siga vivo.

## Ejemplo trabajado

Jorge rediseña el clúster de inventario. Pasa a tres nodos de PostgreSQL en tres zonas, gestionados con Patroni sobre un almacén de consenso (etcd) de tres miembros. Solo puede haber un primario: el que tiene el *lock* de liderazgo en etcd, renovado continuamente. Si el primario queda aislado en una partición minoritaria, pierde el *lock*, deja de aceptar escrituras y se degrada; la mayoría elige un nuevo líder. El doble primario se vuelve imposible.

Para no perder escrituras confirmadas, activa la replicación síncrona con al menos una réplica: cada escritura espera a que otro nodo la tenga. La latencia de escritura sube de 2 a 4 ms, aceptable para el inventario. Antes, con 400 escrituras por segundo y un retraso de 8 segundos, un fallo podía perder unas 3 200 escrituras; ahora, ninguna confirmada.

Para las lecturas, distingue por necesidad: la comprobación de stock al vender va siempre al primario; la página del pedido recién hecho, también, durante unos segundos después de la compra (leer lo propio); el catálogo y las recomendaciones leen de réplicas y toleran unos segundos de retraso.

Por último, el sistema de reservas en caché usa un *fencing token* en cada escritura: un proceso que pierde el liderazgo no puede confirmar reservas antiguas.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Conmutación por error con un *script* de *timeout* | Dos primarios en una partición | Elección de líder por consenso con mayoría |
| Número par de nodos de consenso | Más coste sin más tolerancia | 3 o 5 nodos |
| Leer de réplicas asíncronas datos que exigen frescura | Stock o saldos incorrectos | Leer del primario o con garantías de sesión |
| Ignorar el retraso de replicación | RPO real desconocido | Medirlo y alertar sobre él |
| Líderes sin *fencing* | Un líder antiguo corrompe datos | *Fencing tokens* en cada escritura |

## Criterio profesional

Decide la consistencia dato a dato, no sistema a sistema. El stock al vender y el saldo de una cuenta necesitan garantías fuertes; un contador de visitas no. Pagar latencia por consistencia donde no hace falta es desperdicio; no pagarla donde sí hace falta es un incidente.

Las particiones de red no son hipotéticas: ocurren entre zonas, entre centros de datos y dentro de un mismo clúster. Pregunta siempre qué hace cada componente cuando no puede hablar con los demás, y asegúrate de que la respuesta no sea «seguir como si nada».

Usa herramientas probadas para el consenso en lugar de inventarlo. Patroni, etcd, ZooKeeper, KRaft o las bases de datos distribuidas ya resuelven la elección de líder; tu trabajo es configurarlas bien y probarlas con fallos reales.

## Checklist

- [ ] Cada tipo de dato tiene definido su modelo de consistencia.
- [ ] La conmutación por error usa consenso con mayoría, no solo un *timeout*.
- [ ] Los clústeres de consenso tienen un número impar de nodos.
- [ ] El retraso de replicación se mide y tiene alertas.
- [ ] Los líderes usan *fencing* para impedir escrituras de líderes antiguos.

:::callout[Idea clave]{type="key"}
Elige la consistencia según el dato, usa quórums con `R + W > N` y consenso con mayoría para que una partición nunca produzca dos líderes, añade *fencing* contra líderes antiguos y mide el retraso de replicación para conocer cuánto puedes perder.
:::
