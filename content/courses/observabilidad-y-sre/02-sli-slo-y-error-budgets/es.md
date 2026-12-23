---
title: SLI, SLO y presupuestos de error
slug: sli-slo-y-error-budgets
objective: Calcular SLIs, presupuestos de error en 30 días y tasas de quemado para decidir políticas de lanzamiento en SRE.
minutes: 50
---

## Situación real

Diego lidera el equipo de la API de pagos de una fintech. Producto quiere publicar varias veces por semana; operaciones pide congelar cambios después de cada incidente. Las reuniones terminan siempre igual: cada parte trae anécdotas y nadie tiene un criterio común. El panel principal muestra «CPU media del 45 %» y «servidores arriba: 12 de 12», pero los comercios se quejan de pagos rechazados que esos indicadores nunca reflejan.

El contrato con los comercios (SLA) promete un 99,5 % de disponibilidad mensual con penalizaciones. Diego necesita medir lo que sienten los clientes, fijar un objetivo realista y acordar de antemano qué pasa cuando la fiabilidad se deteriora, para que la decisión de lanzar o frenar deje de depender de quién grita más.

## El concepto

**SLI: lo que siente el usuario.** Un indicador de nivel de servicio es una proporción de eventos buenos sobre eventos válidos, medida lo más cerca posible del usuario:

`SLI = eventos buenos / eventos válidos`

Para una API, los eventos válidos suelen ser las peticiones recibidas, excluyendo las que fallan por culpa del cliente (errores 4xx). Un evento es bueno si no devolvió un error 5xx y, para un SLI de latencia, si respondió por debajo de un umbral, por ejemplo 300 ms. La CPU, la memoria o el número de servidores activos no son SLI: son causas posibles, no la experiencia del usuario.

**SLO: el objetivo.** Un objetivo de nivel de servicio fija el valor aceptable del SLI en una ventana, normalmente móvil de 30 días: «el 99,9 % de las peticiones válidas a pagos tienen éxito». Nunca es el 100 %: perseguirlo congela la innovación y es imposible, porque redes, dispositivos y proveedores fallan. El **SLA** es el compromiso contractual con consecuencias económicas, y el SLO interno debe ser más estricto que el SLA para tener margen antes de pagar penalizaciones.

**Presupuesto de error.** Es lo que el SLO permite fallar: `1 − SLO`. Con 99,9 % en 30 días (43 200 minutos), el presupuesto equivale a 43,2 minutos de caída total; con 99,95 %, a 21,6; con 99,99 %, a solo 4,32. En SLO basados en peticiones se expresa como número de peticiones fallidas permitidas.

| SLO | Presupuesto | Minutos en 30 días |
|---|---|---|
| 99 % | 1 % | 432 |
| 99,9 % | 0,1 % | 43,2 |
| 99,95 % | 0,05 % | 21,6 |
| 99,99 % | 0,01 % | 4,32 |

**Tasa de quemado (*burn rate*).** Mide a qué velocidad se consume el presupuesto: `tasa de error observada / presupuesto`. Un *burn rate* de 1 agota el presupuesto justo al final de la ventana; uno de 10 lo agota en 3 días; uno de 720 lo agotaría en una hora.

**Política de presupuesto de error.** Es el acuerdo, firmado por producto e ingeniería, que dice qué ocurre según el consumo: lanzar con normalidad mientras queda presupuesto, exigir despliegues progresivos o centrar el equipo en fiabilidad cuando se consume demasiado rápido, y congelar los cambios no urgentes cuando se agota.

## Ejemplo trabajado

Diego define dos SLI medidos en el balanceador: disponibilidad (peticiones sin 5xx sobre peticiones válidas) y latencia (peticiones por debajo de 300 ms). Fija un SLO interno de disponibilidad del 99,9 %, más estricto que el 99,5 % del SLA.

La API recibe 3 millones de peticiones al día, 90 millones en 30 días. El presupuesto es el 0,1 %: 90 000 peticiones fallidas. En el día 10 de la ventana, Diego suma lo consumido:

- Ruido de fondo: 0,04 % de errores durante 10 días, 12 000 fallos.
- Incidente de base de datos: 45 minutos al 25 % de errores, con unas 2 083 peticiones por minuto: 23 437 fallos. Su *burn rate* fue de 250.
- Despliegue defectuoso: 3 horas al 5 % de errores, 18 750 fallos, con un *burn rate* de 50.

El total es 54 187 fallos: el **60,2 %** del presupuesto consumido con solo un tercio de la ventana transcurrida. El ritmo medio es de 1,8 veces lo sostenible; si sigue así, el presupuesto se agota hacia el día 16.

La política acordada lo deja claro, sin discusión: si se ha consumido más del 50 % antes de la mitad de la ventana, los lanzamientos siguen solo con despliegue canario y reversión automática, y el siguiente sprint prioriza las dos causas detectadas: un índice que faltaba y la ausencia de pruebas de carga en el despliegue. Si el presupuesto llegara a agotarse, solo se publicarían correcciones de fiabilidad y de seguridad. Producto acepta porque la regla se pactó en frío, antes del incidente.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Usar CPU o servidores activos como SLI | Indicadores verdes con clientes afectados | SLI basados en peticiones vistas por el usuario |
| SLO del 100 % | Cero margen para cambios; objetivo imposible | SLO realista con presupuesto de error |
| SLO interno igual al SLA | Penalizaciones sin aviso previo | SLO más estricto que el contrato |
| Contar los 4xx como fallos del servicio | Errores del cliente que consumen tu presupuesto | Excluirlos de los eventos válidos |
| Política de presupuesto sin acordar | Debates emocionales tras cada incidente | Política firmada antes de necesitarla |

## Criterio profesional

Elige pocos SLI y que reflejen recorridos que importan al negocio: pagar, iniciar sesión, buscar. Mídelos donde los ve el cliente, no en el interior de un servidor, y revisa periódicamente que siguen representando la experiencia real.

El valor del SLO es una decisión de negocio, no técnica. Cada nueve adicional multiplica el coste y frena la entrega; pregunta cuánto vale para los clientes antes de prometerlo. Un SLO que siempre se cumple con holgura probablemente es demasiado laxo o mide lo que no importa.

El presupuesto de error convierte la fiabilidad en un recurso que se gasta: si sobra, se puede arriesgar más; si falta, se invierte en estabilidad. Lo que lo hace funcionar no es la fórmula, sino la política acordada de antemano y respaldada por la dirección.

## Checklist

- [ ] Cada SLI es una proporción de eventos buenos sobre válidos medida cerca del usuario.
- [ ] El SLO usa una ventana móvil y es más estricto que el SLA.
- [ ] El presupuesto de error se publica en minutos o en peticiones.
- [ ] Se calcula el *burn rate* además del consumo acumulado.
- [ ] Existe una política de presupuesto firmada por producto e ingeniería.

:::callout[Idea clave]{type="key"}
Mide la fiabilidad como la ve el usuario, fija un SLO más estricto que el contrato pero nunca del 100 %, y usa el presupuesto de error y su tasa de quemado con una política pactada de antemano para decidir cuándo acelerar y cuándo frenar.
:::
