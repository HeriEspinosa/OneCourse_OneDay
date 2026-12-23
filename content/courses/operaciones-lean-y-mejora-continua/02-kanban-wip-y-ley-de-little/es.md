---
title: Sistemas pull Kanban, límites WIP y Ley de Little
slug: kanban-wip-y-ley-de-little
objective: Configurar límites WIP en un sistema pull Kanban, localizar cuellos de botella y calcular lead time, throughput y WIP con la Ley de Little.
minutes: 50
---

## Situación real

Felipe coordina la unidad de tramitación de siniestros de Segurmax, una aseguradora de hogar. El equipo cierra unos 10 expedientes al día, pero tiene 60 abiertos y los clientes esperan seis días de media. Cuando un expediente se atasca esperando el informe del perito, el equipo abre otro «para no estar parado». La dirección propone contratar a tres personas más para la fase de alta de expedientes, que es la más visible. Felipe sospecha que el problema está en otra parte.

## El concepto

**De empujar a tirar.** En un sistema **push** (empujar), cada etapa libera trabajo según previsiones o disponibilidad propia, sin comprobar si la siguiente puede absorberlo. Aparecen colas invisibles, cambios constantes de tarea y plazos impredecibles. En un sistema **pull** (tirar), como **Kanban**, cada etapa solo empieza un trabajo nuevo cuando tiene capacidad libre.

Un tablero Kanban no es una lista de tareas: tiene **políticas explícitas** para pasar de una columna a otra y **límites de trabajo en curso (WIP)** por etapa. Cuando una columna llega a su límite, no se empieza nada nuevo y el equipo se centra en desbloquear y terminar: «deja de empezar, empieza a terminar».

| Aspecto | Push | Pull (Kanban) |
|---|---|---|
| Qué inicia un trabajo | Previsión o disponibilidad propia | Capacidad libre en la etapa siguiente |
| Colas | Crecen sin límite ante las etapas lentas | Acotadas; la saturación se ve |
| Ante un bloqueo | Se empiezan más trabajos | Se para la entrada y se resuelve el bloqueo |
| Plazo de entrega | Variable y creciente | Predecible |

**La ley de Little.** Formulada por John D. C. Little en 1961, relaciona tres promedios en un sistema estable:

```text
WIP = throughput × lead time
Lead time = WIP ÷ throughput
Throughput = WIP ÷ lead time
```

Con 10 expedientes cerrados al día y 60 abiertos, el plazo medio es de 6 días. Duplicar el trabajo en curso sin ampliar el cuello de botella no duplica la producción: duplica el plazo. Limitar el WIP es la palanca más rápida para reducirlo.

**Supuestos.** La ley se cumple con promedios en **estado estable**: entra más o menos lo mismo que sale, las unidades son coherentes y los trabajos abandonados se contabilizan. Si entra más de lo que sale, el WIP crece sin parar.

**Teoría de las restricciones.** Todo flujo tiene una **restricción** o cuello de botella que limita la producción del sistema. Eliyahu Goldratt, en *La meta*, propuso cinco pasos:

1. **Identificar** la restricción: donde se forma la cola persistente.
2. **Explotarla:** que no pierda tiempo, que reciba trabajo sin defectos y que no haga tareas que otros pueden hacer.
3. **Subordinar** el resto al ritmo de la restricción, con límites WIP antes de ella.
4. **Elevar** su capacidad, invirtiendo solo después de explotarla.
5. **Repetir** cuando la restricción cambie de lugar.

Una hora perdida en la restricción se pierde para todo el sistema; una hora ganada fuera de ella no cambia nada.

## Ejemplo trabajado

Felipe dibuja el tablero con las columnas reales: alta, peritación, valoración, pago.

1. **Datos.** Throughput: 10 expedientes al día. WIP: 60. Plazo: 60 ÷ 10 = **6 días**.
2. **Restricción.** La cola persistente está en valoración: 32 expedientes esperan a las dos personas que valoran daños. El alta, donde se quería contratar, no tiene cola.
3. **Explotar.** Las personas de valoración dejan de atender llamadas de clientes (lo asume el alta) y reciben expedientes con la documentación completa gracias a una lista de comprobación en el alta.
4. **Subordinar.** Límites WIP: 8 en peritación y 10 en valoración. Cuando valoración está llena, el resto ayuda a completar documentación.
5. **Resultado.** El WIP baja a 30 y el throughput sube a 11 al día. Plazo: 30 ÷ 11 ≈ **2,7 días**.

La contratación se reduce a una persona para valoración, que es donde realmente eleva la capacidad del sistema.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Subir el límite WIP cuando una columna se llena | Se pierde la señal de alarma | Ayudar a desbloquear |
| Empezar trabajos nuevos ante un bloqueo | Aumenta el WIP y el plazo | Dejar de empezar, empezar a terminar |
| Invertir fuera del cuello de botella | Solo aumenta el inventario | Identificar la restricción con datos |
| Elevar antes de explotar | Se gasta sin necesidad | Explotar y subordinar primero |
| Aplicar Little con el sistema inestable | El cálculo engaña | Comprobar que entra lo mismo que sale |
| Tablero sin políticas | Cada persona decide distinto | Políticas explícitas por columna |

## Criterio profesional

Quien gestiona el flujo con criterio limita el trabajo en curso y trata el límite como una alarma, no como un obstáculo. Usa la ley de Little para explicar con números por qué menos trabajo abierto significa entregas más rápidas. Encuentra la restricción con datos de las colas, la protege y subordina el resto a ella antes de invertir. Hace visibles las políticas del tablero. Y vuelve a buscar la restricción cada vez que el sistema cambia.

## Checklist

- [ ] El tablero refleja las etapas reales.
- [ ] Cada columna tiene políticas explícitas.
- [ ] Hay límites WIP por etapa.
- [ ] Se miden throughput, WIP y plazo.
- [ ] Se ha comprobado que el sistema es estable.
- [ ] La restricción está identificada con datos.
- [ ] La restricción se explota y se subordina antes de elevarla.
- [ ] Los límites se respetan cuando se llena una columna.

:::callout[Idea clave]{type="key"}
Con la ley de Little, plazo = WIP ÷ throughput: limitar el trabajo en curso es la forma más rápida de acortar los plazos. Invierte solo en la restricción, y después de explotarla.
:::
