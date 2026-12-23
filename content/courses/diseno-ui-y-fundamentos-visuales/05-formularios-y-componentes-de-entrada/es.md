---
title: Formularios y componentes de entrada accesibles
slug: formularios-y-componentes-de-entrada
objective: Diseñar formularios con etiquetas visibles, controles adecuados a cada dato y mensajes de error accesibles que reduzcan errores y abandonos.
minutes: 50
---

## Situación real

Lola es diseñadora en Seguros Alba. El formulario para pedir presupuesto de un seguro de hogar tiene 22 campos en tres columnas, etiquetas que desaparecen al escribir porque son solo *placeholder*, un desplegable con 52 provincias y otro con «Sí / No». Al enviarlo, los errores aparecen todos juntos arriba en rojo, sin decir qué campo falla. El campo de teléfono rechaza los espacios sin avisar y el de contraseña bloquea el pegado. El 68 % de quienes empiezan el formulario lo abandonan, y el centro de llamadas recibe a diario a personas que «no consiguen enviarlo».

## El concepto

**Etiquetas visibles y persistentes.** Cada campo tiene una etiqueta encima, visible siempre. El *placeholder* no sustituye a la etiqueta: desaparece al escribir, suele tener poco contraste y obliga a recordar qué se pedía. Las ayudas («Como aparece en tu DNI») van bajo la etiqueta, no dentro del campo.

**Estructura del formulario.**

- **Una sola columna:** se lee de arriba abajo sin saltos; las columnas múltiples provocan campos omitidos.
- **Agrupar** campos relacionados con `fieldset` y `legend` (por ejemplo, «Dirección de la vivienda»).
- **Pedir solo lo necesario** y no volver a pedir datos ya dados en el mismo proceso (WCAG 2.2, criterio 3.3.7, entrada redundante).
- **Ancho del campo** acorde al dato: un código postal no necesita el ancho de una dirección.

**El control adecuado para cada dato.**

| Dato | Control recomendado | Por qué |
|---|---|---|
| Dos a cinco opciones excluyentes | Botones de opción visibles | Se ven todas sin abrir nada |
| Sí o no | Botones de opción o casilla | Un desplegable oculta una decisión simple |
| Muchas opciones conocidas (provincia, país) | Campo con autocompletado | Escribir es más rápido que desplazarse |
| Número de teléfono, correo, código postal | `type` adecuado (`tel`, `email`) y `autocomplete` | Teclado correcto en móvil y relleno automático |
| Fechas conocidas (nacimiento) | Tres campos o uno con formato claro | Un calendario es lento para fechas lejanas |

El atributo `autocomplete` (`name`, `email`, `tel`, `postal-code`) permite rellenar los datos personales y cumple el criterio WCAG 1.3.5 (identificar el propósito de la entrada).

**Validación y errores.**

- **Validar al salir del campo**, no con cada tecla, y aceptar formatos razonables (espacios en el teléfono, mayúsculas en el código).
- **Mensaje junto al campo**, con texto e icono, que diga qué pasa y cómo arreglarlo: «Introduce un código postal de 5 cifras», no «Campo inválido».
- **Accesibilidad:** el mensaje se asocia al campo con `aria-describedby` y el campo se marca con `aria-invalid="true"`.
- **Resumen de errores** al enviar, con enlaces a cada campo y el foco movido al resumen.
- **Contraseñas:** permitir pegar y mostrar la contraseña; impedirlo dificulta usar gestores de contraseñas (WCAG 2.2, criterio 3.3.8, autenticación accesible).

**Botones.** Un botón principal con un verbo que diga qué ocurre («Calcular mi presupuesto»), no «Enviar». Objetivos táctiles de al menos 24 px, idealmente 44 px.

## Ejemplo trabajado

Lola rediseña el formulario:

1. **Menos campos.** Revisa cada campo con el equipo de suscripción: 9 de los 22 no se usan para calcular el precio y se piden después, solo si se contrata. Quedan 13.
2. **Pasos.** Tres pasos cortos —vivienda, contenido, contacto— con un indicador de progreso y una sola columna.
3. **Controles.** «¿Es vivienda habitual?» pasa a dos botones de opción; la provincia, a un campo con autocompletado; el teléfono acepta espacios y usa `type="tel"` y `autocomplete="tel"`.
4. **Etiquetas.** Todas visibles encima del campo; las ayudas, debajo.
5. **Errores.** Validación al salir del campo, mensajes concretos junto a cada campo con icono, `aria-describedby` y `aria-invalid`, y un resumen con enlaces si se intenta enviar con errores.
6. **Botón.** «Calcular mi presupuesto», de 48 px de alto.

Tras dos semanas, el abandono baja del 68 % al 39 % y las llamadas por problemas con el formulario caen un 80 %.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| *Placeholder* como etiqueta | Desaparece al escribir y suele tener poco contraste | Etiqueta visible encima del campo |
| Formularios en varias columnas | Se saltan campos | Una sola columna |
| Desplegable para «Sí / No» | Oculta una decisión simple | Botones de opción |
| Errores genéricos arriba | No se sabe qué falla ni cómo arreglarlo | Mensaje concreto junto al campo y resumen enlazado |
| Validar con cada tecla | Muestra errores antes de terminar de escribir | Validar al salir del campo |
| Bloquear el pegado de contraseñas | Impide usar gestores de contraseñas | Permitir pegar y mostrar |
| Pedir datos innecesarios | Cada campo extra aumenta el abandono | Pedir solo lo imprescindible en ese momento |

## Criterio profesional

Quien diseña formularios con criterio parte de una pregunta: ¿qué es lo mínimo que necesitamos ahora? Elimina o aplaza todo lo demás. Usa etiquetas visibles, una sola columna y el control que mejor encaja con cada dato, con tipos y autocompletado que ahorren escritura. Diseña los errores con el mismo cuidado que el estado ideal: concretos, junto al campo, accesibles y con un resumen al enviar. Y mide el formulario —abandono por campo, errores más frecuentes, tiempo de compleción— para seguir mejorándolo con datos.

## Checklist

- [ ] Cada campo tiene una etiqueta visible y persistente.
- [ ] El formulario es de una columna y agrupa los campos relacionados.
- [ ] Solo se piden los datos necesarios en ese momento.
- [ ] Cada dato usa el control y el `type` adecuados, con `autocomplete`.
- [ ] Se valida al salir del campo y se aceptan formatos razonables.
- [ ] Los errores son concretos, están junto al campo y usan `aria-describedby` y `aria-invalid`.
- [ ] Se puede pegar en los campos de contraseña.
- [ ] El botón principal dice qué ocurre al pulsarlo.

:::callout[Idea clave]{type="key"}
Un buen formulario pide lo mínimo, se lee en una columna con etiquetas siempre visibles y usa el control adecuado para cada dato. Los errores se diseñan con el mismo cuidado: concretos, junto al campo y accesibles.
:::
