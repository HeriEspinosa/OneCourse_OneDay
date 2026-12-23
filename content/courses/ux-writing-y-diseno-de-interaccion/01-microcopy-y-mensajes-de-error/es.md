---
title: Microcopy accionable y mensajes de error
slug: microcopy-y-mensajes-de-error
objective: Redactar botones, etiquetas, estados vacíos y mensajes de error claros, accesibles y escalables en productos bilingües.
minutes: 50
---

## Situación real

PulseFlow es un SaaS bilingüe de gestión de proyectos y facturación. Soporte recibe 900 consultas al mes sobre pagos, y la mitad empiezan igual: «Me sale "Error 422" y no sé qué hacer». El formulario de alta usa el *placeholder* como única etiqueta, el diálogo de borrar proyecto ofrece «Cancelar» y «Aceptar», y la versión en español corta los botones con puntos suspensivos porque se diseñó solo en inglés. Irene, diseñadora de contenido recién incorporada, tiene un trimestre para reducir esas consultas.

## El concepto

**El microcopy es funcional.** Los textos de la interfaz guían decisiones, a menudo con prisa. Cada cadena se evalúa con tres criterios: **claridad** (sin ambigüedad ni jerga interna), **concisión** (las palabras mínimas que mantienen el significado) y **utilidad** (dice qué ocurre o qué hacer ahora).

**Botones: verbo + objeto.** El botón debe anunciar la consecuencia sin releer el texto anterior:

- **Ambiguo:** «¿Deseas descartar los cambios?» con `Cancelar` y `Aceptar`.
- **Accionable:** «¿Descartar los cambios sin guardar?» con `Seguir editando` y `Descartar cambios`.

**Etiquetas visibles.** Cada campo lleva una etiqueta persistente. El *placeholder* como única etiqueta desaparece al escribir, sobrecarga la memoria y suele incumplir WCAG 2.2 (criterio 3.3.2, etiquetas o instrucciones), además de tener a menudo un contraste insuficiente.

**Mensajes de error que resuelven.** Un error falla cuando culpa a la persona («Has introducido un dato inválido») o expone el interior del sistema («Error 422: constraint `uq_workspace_slug` violated»). Aunque el servidor devuelva errores estructurados, por ejemplo con el formato **RFC 9457** (`application/problem+json`), la interfaz los traduce a tres piezas:

1. **Qué ocurrió**, en lenguaje humano y tono neutro.
2. **Qué regla falló**, cuando aporta contexto.
3. **Cómo resolverlo**, con el siguiente paso.

| Elemento | Antipatrón | Microcopy accionable |
|---|---|---|
| Botón destructivo | `OK` / `Sí` | `Eliminar factura` |
| Error de pago | `Tarjeta rechazada (ERR_05)` | `No pudimos aprobar esta tarjeta. Revisa la fecha de caducidad o usa otro método de pago.` |
| Error de campo | `Campo obligatorio` | `Añade un correo de trabajo para enviarte el recibo.` |
| Estado vacío | `No hay datos` | `Aún no tienes proyectos. Crea el primero para asignar tareas.` |

**Accesibilidad de los errores (WCAG 2.2 AA).**

- **3.3.1:** el error se identifica con texto, no solo con color rojo.
- **3.3.3:** se sugiere la corrección cuando se conoce el formato.
- El mensaje se vincula al campo con `aria-describedby` y se anuncia con una región `aria-live="polite"` o `role="alert"`.

**Tres tipos de estado vacío.** Ninguno debe ser un callejón sin salida:

- **Primer uso:** explica el valor de la pantalla y ofrece una acción principal.
- **Búsqueda sin resultados:** indica qué filtros están activos y permite limpiarlos.
- **Tarea completada:** confirma brevemente que no queda nada pendiente.

**Productos bilingües.** El español suele ocupar entre un 20 % y un 30 % más que el inglés. Los botones y pestañas se diseñan con esa holgura, sin truncar el significado ni reducir el área táctil por debajo de 24×24 px CSS (criterio 2.5.8). Y nunca se concatenan fragmentos en el código (`"Eliminar " + n + " archivo(s)"`): el orden, el género y el plural cambian entre idiomas. Se redactan mensajes completos con variables, en formato ICU, y se revisan los dos idiomas a la vez.

## Ejemplo trabajado

Irene empieza por los datos: las 20 cadenas que más consultas generan.

1. **Error de pago.** «Error 422» pasa a «No pudimos aprobar esta tarjeta. Revisa la fecha de caducidad o usa otro método de pago», con un botón `Usar otra tarjeta`. Diego, el ingeniero, mapea cada tipo de error del servidor a un mensaje.
2. **Formulario de alta.** Etiquetas visibles encima de cada campo, errores vinculados con `aria-describedby` y una pista de formato en el teléfono.
3. **Diálogo de borrado.** «¿Eliminar el proyecto Lanzamiento Q3 y sus 48 tareas?» con `Conservar proyecto` y `Eliminar proyecto`.
4. **Español.** Rediseña los botones con un ancho flexible y prueba con las cadenas más largas. Sustituye tres concatenaciones por mensajes ICU con plural.
5. **Prueba de lectura aislada.** Lee cada botón y cada error fuera de su pantalla, también con un lector de pantalla.

En dos meses, las consultas sobre pagos bajan un 38 % y los abandonos del alta, un 12 %.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Botones «OK» y «Aceptar» | No dicen la consecuencia | Verbo + objeto |
| *Placeholder* como etiqueta | Desaparece y falla WCAG | Etiqueta visible y persistente |
| Errores que culpan | Generan rechazo | Tono neutro y solución |
| Códigos internos en pantalla | No ayudan a resolver | Traducir a qué pasó y qué hacer |
| Error solo en rojo | Inaccesible | Texto explícito y anuncio |
| Concatenar cadenas | Rompe la gramática al traducir | Mensajes completos en formato ICU |

## Criterio profesional

Quien escribe para una interfaz con criterio prioriza la utilidad sobre el estilo: botones que anuncian la consecuencia, errores que explican y resuelven, y estados vacíos que indican el siguiente paso. Diseña desde el principio para varios idiomas y para la accesibilidad, y mide el resultado en consultas de soporte y abandonos, no en opiniones sobre el tono.

## Checklist

- [ ] Los botones usan verbo + objeto.
- [ ] Cada campo tiene una etiqueta visible.
- [ ] Los errores dicen qué pasó y cómo resolverlo.
- [ ] Ningún error culpa a la persona ni muestra códigos internos.
- [ ] Los errores se vinculan al campo y se anuncian.
- [ ] Cada estado vacío ofrece un siguiente paso.
- [ ] Los diseños soportan un 30 % más de texto.
- [ ] No hay cadenas concatenadas; se usan mensajes ICU.

:::callout[Idea clave]{type="key"}
Lee cada botón y cada error fuera de su pantalla. Si alguien que solo lee el botón o escucha un lector de pantalla no puede predecir la consecuencia ni el paso para resolverlo, el texto necesita otra iteración.
:::
