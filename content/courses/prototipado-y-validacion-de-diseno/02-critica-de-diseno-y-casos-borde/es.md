---
title: Crítica de diseño estructurada y especificación de casos borde
slug: critica-de-diseno-y-casos-borde
objective: Conducir críticas de diseño basadas en objetivos y documentar especificaciones con casos borde de texto, errores, permisos y latencia.
minutes: 50
---

## Situación real

El equipo de Cestia revisa el nuevo selector de franjas de entrega. En la reunión de crítica, el director de marketing dice que el verde «no transmite frescura», otra diseñadora propone pasar a un calendario mensual y un ingeniero rediseña la pantalla en la pizarra. Inés, la diseñadora, sale con veinte comentarios contradictorios y ninguna decisión. Dos semanas después, ya en desarrollo, llegan las preguntas que nadie hizo: ¿qué pasa si no quedan franjas?, ¿y si la dirección tiene 80 caracteres?, ¿y si el pago falla después de reservar? Inés quiere críticas útiles y especificaciones completas.

## El concepto

**Crítica, no votación de gustos.** Una crítica de diseño es una inspección estructurada para comprobar si una propuesta cumple un objetivo de usuario y de negocio dentro de restricciones reales. Sin reglas, gana quien habla más alto y el diseño se fragmenta.

**Tres papeles explícitos.** Una sesión eficaz de 30 minutos separa:

- **Presentador:** en dos minutos enmarca el problema, el usuario, la métrica o restricción principal, la fase de fidelidad y las preguntas concretas en las que necesita ayuda.
- **Críticos:** primero hacen preguntas aclaratorias y después señalan riesgos ligados a objetivos, heurísticas, accesibilidad o evidencia. No opinan sobre gustos ni rediseñan en directo.
- **Facilitador:** protege el tiempo, aparca las ideas fuera de alcance y reconduce los comentarios que imponen una solución hacia el problema de fondo.

**Comentar el problema, no recetar la solución.**

- Opinión prescriptiva: «No me gusta ese botón verde; yo pondría un menú arriba a la derecha».
- Crítica basada en el objetivo: «El objetivo es que el cliente confirme la franja sin errores, pero "cancelar pedido" tiene el mismo peso visual que "confirmar". ¿Cómo evitamos toques accidentales en una pantalla de 360 px?».

La segunda forma evita la actitud defensiva y deja la solución en manos de quien diseña.

**Crítica según la fase.** En un wireframe se discuten flujo, jerarquía y comprensión. Antes de pasar a desarrollo se revisan el contraste (WCAG 2.2 AA), el orden del foco con teclado, que el foco no quede tapado por elementos fijos y la cobertura de casos borde.

**Casos borde obligatorios.** Diseñar solo el camino feliz traslada decisiones de experiencia de usuario a ingeniería en mitad del sprint. Toda especificación lista para desarrollo cubre cinco dimensiones:

| Dimensión | Qué falla en producción | Qué especificar |
|---|---|---|
| Textos largos e idiomas | Nombres largos y traducciones rompen botones y tablas | Truncado con texto completo accesible, saltos de línea, límites |
| Estados de datos | Pantallas vacías, búsquedas sin resultados, listas enormes | Estado vacío útil, un solo elemento, paginación |
| Errores y recuperación | Mensajes genéricos que borran lo escrito | Causa y corrección, conservar los datos, conflictos |
| Permisos y roles | Botones rotos, sesiones caducadas que pierden el avance | Ocultar o deshabilitar con motivo, volver al flujo tras identificarse |
| Carga lenta | Saltos de diseño y dobles envíos | Esqueletos con altura reservada, botón bloqueado al enviar |

**Dónde vive la especificación.** Junto al diseño, en el mismo lugar que inspecciona ingeniería, con los casos borde, los textos y los criterios de aceptación. Nunca dispersa en hilos de chat. Antes de pasar a desarrollo, conviene una revisión de diez minutos con ingeniería y producto.

## Ejemplo trabajado

Inés rediseña la siguiente crítica y la especificación.

1. **Encuadre.** «Objetivo: que el 90 % de los clientes elija franja en menos de 30 segundos. Fase: prototipo navegable. Necesito ayuda con dos cosas: la claridad de las franjas agotadas y el riesgo de toques accidentales».
2. **Facilitación.** Cuando marketing dice que el verde «no transmite frescura», la facilitadora pregunta qué objetivo pone en riesgo. No hay ninguno: se aparca para la revisión de marca. La propuesta del calendario mensual se anota fuera de alcance: el 95 % de los pedidos se programa para los tres días siguientes.
3. **Crítica útil.** Un ingeniero señala que las franjas agotadas solo se distinguen por el color, lo que falla para personas daltónicas. Se añade el texto «Completa».
4. **Casos borde.**
   - *Texto:* las direcciones de hasta 80 caracteres se muestran en dos líneas.
   - *Datos:* si no quedan franjas en tres días, aparece la primera franja disponible y la opción de avisar al cliente.
   - *Errores:* si el pago falla, la franja se mantiene reservada 10 minutos.
   - *Permisos:* si la sesión caduca, el cliente vuelve al mismo paso tras identificarse.
   - *Carga:* esqueleto con altura reservada y botón bloqueado mientras se confirma.
5. **Revisión final.** Diez minutos con ingeniería y producto confirman que no quedan preguntas abiertas.

En desarrollo no aparece ninguna duda nueva de diseño, y la sesión de crítica dura 30 minutos en lugar de una hora.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Crítica sin encuadre | Comentarios dispersos | Problema, objetivo y preguntas concretas |
| Opiniones de gusto | No se ligan a objetivos | Preguntar qué objetivo arriesgan |
| Rediseñar en directo | Quita la responsabilidad a quien diseña | Señalar el problema, no la solución |
| Criticar el acabado en un wireframe | Se pierde la conversación importante | Ajustar la crítica a la fase |
| Solo el camino feliz | Ingeniería decide sobre la marcha | Cubrir las cinco dimensiones |
| Especificación dispersa en chats | Se pierde información | Junto al diseño, con criterios de aceptación |

## Criterio profesional

Quien diseña con criterio enmarca cada crítica con un objetivo y preguntas concretas, separa papeles y convierte las opiniones en riesgos ligados a objetivos. Ajusta la profundidad de la crítica a la fase del diseño. Antes de pasar a desarrollo, cubre textos largos, estados de datos, errores, permisos y carga lenta, y deja todo documentado donde ingeniería trabaja.

## Checklist

- [ ] La crítica empieza con problema, objetivo y preguntas.
- [ ] Hay presentador, críticos y facilitador.
- [ ] Los comentarios se ligan a objetivos o evidencia.
- [ ] Las ideas fuera de alcance se aparcan.
- [ ] La crítica se ajusta a la fase de fidelidad.
- [ ] Están especificados los cinco tipos de casos borde.
- [ ] La especificación está junto al diseño.
- [ ] Ingeniería y producto la revisan antes de desarrollar.

:::callout[Idea clave]{type="key"}
Una buena crítica discute riesgos para el objetivo, no gustos. Y un diseño está listo para desarrollo solo cuando cubre textos largos, estados vacíos, errores, permisos y carga lenta.
:::
