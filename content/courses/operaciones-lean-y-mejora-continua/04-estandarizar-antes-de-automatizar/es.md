---
title: 'Estandarizar antes de automatizar: trabajo estándar, SOPs y mejora continua'
slug: estandarizar-antes-de-automatizar
objective: Estabilizar una operación saturada mediante límites WIP, SOPs vivos y automatización selectiva sobre el cuello de botella verificado.
minutes: 50
---

## Situación real

Joaquín dirige operaciones de Reparalia Servicios, una empresa de mantenimiento para comunidades de vecinos. Las solicitudes de reparación entran por cuatro canales: correo, teléfono, una hoja de cálculo compartida y mensajería. El 25 % llega con datos incompletos (sin dirección, sin foto, sin contacto) y el plazo medio de asignación es de cuatro días. Un proveedor propone un bot RPA que «lea todos los canales y asigne técnicos automáticamente» por 60.000 € al año. La dirección quiere firmarlo esta semana.

## El concepto

**Automatizar un proceso roto lo empeora.** Una regla atribuida a Bill Gates, coherente con décadas del Sistema de Producción Toyota, resume el riesgo: la automatización aplicada a una operación eficiente amplifica la eficiencia; aplicada a una ineficiente, amplifica el desperdicio. Sin estabilidad ni estándar, un bot procesa excepciones, datos incompletos y traspasos mal diseñados mucho más rápido. Satura el cuello de botella real con retrabajo y exige parches cada vez que cambia algo aguas arriba. Taiichi Ohno lo dijo sin rodeos: **donde no hay estándar, no puede haber kaizen** (mejora continua).

**La secuencia de cuatro pasos.** Antes de escribir código o contratar RPA:

1. **Estabilizar el flujo.** Hacer visibles las colas, frenar la entrada con límites WIP y medir el plazo real.
2. **Eliminar desperdicio y simplificar.** Suprimir canales, firmas redundantes y datos duplicados que revelen el VSM y el Pareto.
3. **Estandarizar.** Acordar con el equipo de primera línea el **trabajo estándar**: el mejor método conocido hoy, con la secuencia, los controles Poka-Yoke, el tiempo objetivo frente al takt y las reglas de escalado. Documentarlo en **SOPs** (procedimientos operativos estándar) visuales de una página y mejorarlo con ciclos PDCA (planificar, hacer, verificar, actuar). Un SOP útil se usa en el gemba; no es un manual de 80 páginas olvidado en la intranet.
4. **Automatizar selectivamente.** Solo cuando las excepciones bajan y la restricción está probada con datos, se automatiza ese paso repetitivo, con supervisión y freno ante anomalías.

**¿Está listo para automatizar?**

| Señal | Estandarizar primero | Listo para automatizar |
|---|---|---|
| Estabilidad del flujo | Plazo errático, WIP sin límite | WIP controlado, plazo predecible |
| Entradas | Varios canales informales, más del 10 % de excepciones | Canal único validado, menos del 5 % |
| Cuello de botella | Basado en opiniones | Confirmado con datos de cola |
| Reglas de decisión | Cada turno resuelve distinto | SOP vigente validado por todos |

**Jidoka.** En Toyota, *jidoka* («automatización con toque humano») prohíbe automatizar a ciegas. Todo flujo automatizado, de una celda industrial a un bot RPA, debe detectar anomalías: si un dato sale de especificación, se detiene solo y escala a una persona, que ataca la causa antes de que se propaguen cientos de errores.

**SOPs vivos.** Un estándar no es una imposición desde un despacho. Lo redacta y lo revisa quien hace el trabajo. Cuando alguien encuentra un método mejor, se prueba, se mide y, si funciona, se convierte en el nuevo estándar. Así el estándar es la base del kaizen y no un freno.

## Ejemplo trabajado

Joaquín pide cuatro semanas antes de firmar.

1. **Estabilizar.** Pone un tablero con las solicitudes abiertas y un límite WIP por técnico. Mide un plazo real de 4,1 días y 140 solicitudes abiertas.
2. **Simplificar.** El Pareto muestra que el 80 % de las excepciones viene del correo y de la hoja compartida. Elimina la hoja y sustituye el correo por un formulario único con dirección, foto y contacto obligatorios (Poka-Yoke).
3. **Estandarizar.** Con los coordinadores, redacta un SOP de una página para clasificar urgencias en tres niveles y asignar por zona. Revisa los desvíos cada viernes.
4. **Medir.** En cuatro semanas, las excepciones bajan del 25 % al 4 % y el plazo de asignación, a 1,5 días.
5. **Automatizar lo verificado.** El paso repetitivo que queda es asignar por zona, ahora con reglas claras. Se automatiza con una regla en la herramienta existente, con una alerta que escala a una persona si falta un dato. El coste es una fracción del bot propuesto.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Automatizar sobre canales desordenados | El bot procesa basura más rápido | Unificar la entrada primero |
| SOPs impuestos desde un despacho | Nadie los sigue | Redactarlos con quien hace el trabajo |
| Manuales de 80 páginas | No se usan en el gemba | Guías visuales de una página |
| Estándar congelado | Bloquea la mejora | Revisarlo con PDCA |
| Automatizar sin detección de anomalías | Los errores se propagan en masa | Aplicar jidoka: parar y escalar |
| Automatizar fuera de la restricción | No mejora el sistema | Confirmar el cuello de botella con datos |

## Criterio profesional

Quien gestiona con criterio no compra tecnología para tapar un proceso inestable. Primero estabiliza, simplifica y estandariza con el equipo, y mide. Después automatiza solo el paso repetitivo que es la restricción verificada, con detección de anomalías. Trata el estándar como la base de la mejora continua y lo actualiza cada vez que aparece un método mejor.

## Checklist

- [ ] El flujo es visible y tiene límites WIP.
- [ ] Se mide el plazo real.
- [ ] La entrada está unificada y validada.
- [ ] Las excepciones están por debajo del 5 %.
- [ ] Existe un SOP de una página acordado con el equipo.
- [ ] El estándar se revisa con PDCA.
- [ ] La restricción está confirmada con datos.
- [ ] La automatización detiene y escala las anomalías.

:::callout[Idea clave]{type="key"}
Estabiliza, simplifica y estandariza antes de automatizar. Sin estándar no hay mejora, y la automatización sin jidoka multiplica los errores.
:::
