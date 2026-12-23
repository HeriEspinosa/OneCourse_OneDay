---
title: Estados del sistema, feedback y microinteracciones
slug: estados-del-sistema-y-feedback
objective: Diseñar estados de carga, éxito, error y vacío con feedback a tiempo, accesible y proporcionado a la espera y al riesgo.
minutes: 50
---

## Situación real

En PulseFlow, al pulsar «Generar informe» no pasa nada visible durante 12 segundos. La gente vuelve a pulsar y genera informes duplicados. Al guardar una tarea aparece un aviso que desaparece en dos segundos, demasiado rápido para leerlo y para pulsar «Deshacer». Las personas que usan lector de pantalla no saben si el guardado ha funcionado. Y el panel principal muestra una rueda girando durante 4 segundos mientras el resto de la página salta al cargar. Irene y Diego quieren que el producto diga siempre qué está pasando.

## El concepto

**Visibilidad del estado del sistema.** Es la primera heurística de Nielsen: el sistema informa siempre de lo que ocurre, con un feedback adecuado y en un tiempo razonable. Sin feedback, la persona repite acciones, abandona o pierde la confianza.

**Los límites del tiempo de respuesta.** Nielsen resume tres umbrales clásicos:

| Tiempo | Percepción | Feedback necesario |
|---|---|---|
| Hasta 0,1 s | Instantáneo | Ninguno además del resultado |
| Hasta 1 s | Se nota la espera, pero no se pierde el hilo | Un cambio sutil, como el botón en estado «Guardando…» |
| Hasta 10 s | Límite de la atención | Indicador de progreso |
| Más de 10 s | La persona cambia de tarea | Progreso con porcentaje o pasos, tiempo estimado y posibilidad de seguir trabajando |

**Indicadores de carga.**

- **Indeterminados** (una rueda o una barra animada): para esperas cortas de duración desconocida.
- **Determinados** (porcentaje o pasos): para esperas largas; reducen la incertidumbre.
- **Pantallas esqueleto:** muestran la estructura de la página mientras llegan los datos y evitan que el contenido salte al cargar.
- **Trabajo en segundo plano:** para procesos largos, avisar al terminar y dejar seguir trabajando.

**Interfaz optimista.** Para acciones frecuentes y casi siempre exitosas, como marcar una tarea como hecha, se muestra el resultado al instante y se confirma con el servidor después. Si falla, se revierte el cambio y se explica qué ha pasado. No se usa en pagos ni en acciones irreversibles.

**Estados de una pantalla.** Cada componente con datos tiene al menos cinco estados que hay que diseñar: vacío, cargando, parcial, error y correcto. Diseñar solo el correcto deja a la persona sin respuesta en los demás.

**Avisos accesibles.**

- **WCAG 2.2, criterio 4.1.3 (mensajes de estado, nivel AA):** los mensajes de estado que no reciben el foco deben anunciarse a los lectores de pantalla. Se usan `role="status"` o `aria-live="polite"` para los avisos normales y `role="alert"` solo para lo urgente.
- **Tiempo suficiente:** un aviso con una acción, como «Deshacer», no debe desaparecer antes de que se pueda leer y usar; muchas guías proponen al menos 5–10 segundos, o que permanezca hasta que la persona lo cierre.
- **Movimiento reducido:** las animaciones respetan la preferencia `prefers-reduced-motion`.

**Microinteracciones.** Son los pequeños momentos con un único propósito: un interruptor que cambia, un botón que confirma, un contador que se actualiza. Su estructura es disparador, reglas, feedback y bucles. Bien hechas, confirman la acción sin distraer; las animaciones de feedback suelen durar entre 100 y 300 ms.

**Botones que evitan el doble envío.** Mientras se procesa una acción, el botón cambia a «Generando…», se deshabilita o ignora nuevas pulsaciones, y el servidor usa claves de idempotencia para que un reintento no duplique la operación.

## Ejemplo trabajado

1. **Informe.** «Generar informe» pasa a «Generando…» al instante, muestra los pasos («Recopilando datos 2/4») y deja seguir trabajando; al terminar, avisa con un enlace. Diego añade una clave de idempotencia. Los informes duplicados desaparecen.
2. **Guardar tarea.** Interfaz optimista: la tarea se marca al instante. El aviso «Tarea guardada · Deshacer» permanece 8 segundos, se pausa al pasar el ratón o al recibir el foco, y se anuncia con `role="status"`.
3. **Panel.** La rueda se sustituye por una pantalla esqueleto con la misma estructura; la página deja de saltar al cargar.
4. **Estados.** Cada widget del panel recibe su diseño de vacío, error y carga parcial, con texto y una acción.
5. **Revisión.** Con lector de pantalla y con la preferencia de movimiento reducido activada, todos los estados se anuncian y las animaciones se suavizan.

Las consultas del tipo «¿se ha guardado?» bajan un 60 %.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Ningún feedback tras pulsar | Doble envío y abandono | Cambio de estado inmediato |
| Rueda para esperas largas | Incertidumbre | Progreso determinado y segundo plano |
| Avisos que desaparecen en 2 s | No se pueden leer ni usar | 5–10 s o cierre manual |
| Avisos no anunciados | Inaccesibles | `role="status"` o `aria-live` |
| Diseñar solo el estado correcto | Pantallas sin respuesta | Cinco estados por componente |
| Interfaz optimista en pagos | Resultados falsos | Confirmar antes en acciones críticas |

## Criterio profesional

Quien diseña la interacción con criterio hace que el sistema hable siempre: feedback inmediato tras cada acción, indicadores proporcionados a la espera, estados diseñados para cuando algo falla o está vacío, y avisos que todo el mundo puede percibir y usar a tiempo. Usa la interfaz optimista solo donde el éxito es casi seguro y reversible.

## Checklist

- [ ] Cada acción cambia algo visible en menos de 0,1 s.
- [ ] Las esperas de más de 1 s tienen indicador.
- [ ] Las esperas de más de 10 s muestran progreso.
- [ ] Hay pantallas esqueleto donde el contenido tarda.
- [ ] Cada componente tiene sus cinco estados diseñados.
- [ ] Los mensajes de estado se anuncian (4.1.3).
- [ ] Los avisos con acción duran lo suficiente.
- [ ] Los botones evitan el doble envío.

:::callout[Idea clave]{type="key"}
El silencio de la interfaz se interpreta como fallo. Responde al instante, ajusta el indicador a la duración de la espera, diseña todos los estados y asegúrate de que cada aviso se puede percibir y usar a tiempo.
:::
