---
title: Microcopy accionable y mensajes de error
slug: microcopy-y-mensajes-de-error
objective: Redactar botones, etiquetas, estados vacíos y mensajes de error claros, accesibles y escalables en productos bilingües.
minutes: 45
---

## Claridad, concisión y utilidad en la interfaz

El **microcopy** no es decoración de marca: es arquitectura funcional que guía decisiones bajo presión de tiempo. Toda cadena de interfaz responde a tres criterios medibles: **claridad** (sin ambigüedad ni jerga interna), **concisión** (el mínimo de palabras que preserva el significado) y **utilidad** (indica exactamente qué ocurre o qué hacer ahora).

En botones y acciones primarias, usa el patrón **verbo + objeto** para que la persona comprenda la consecuencia sin releer el párrafo previo:

- ✗ **Diálogo ambiguo:** «¿Deseas descartar los cambios?» con botones `Cancelar` y `Aceptar`.
- ✓ **Diálogo accionable:** «¿Descartar cambios sin guardar?» con botones `Seguir editando` y `Descartar cambios`.

En formularios, mantén siempre un `<label>` visible y persistente encima del campo. Usar el `placeholder` como única etiqueta desaparece en cuanto la persona escribe, sobrecarga la memoria de trabajo y suele incumplir **WCAG 2.2 AA** (contraste mínimo `4,5:1` en texto normal y criterio `3.3.2` de etiquetas o instrucciones).

## Mensajes de error que resuelven sin culpar

Un mensaje de error falla cuando acusa al usuario («Ingresaste un dato inválido») o expone detalles internos del servidor («Error 422: constraint `uq_workspace_slug` violated»). Aunque el backend devuelva estructuras técnicas estandarizadas como **RFC 9457** (`application/problem+json`), la capa de interfaz debe traducir ese fallo a tres piezas concretas:

1. **Qué ocurrió** en lenguaje humano y tono neutro, sin culpar a la persona.
2. **Qué restricción falló**, cuando aporte contexto útil.
3. **Cómo resolverlo** en el siguiente paso inmediato.

| Elemento | Antipatrón (✗) | Microcopy accionable (✓) |
|---|---|---|
| **Botón destructivo** | `OK` / `Sí` | `Eliminar factura` / `Cancelar suscripción` |
| **Error de pago** | `Tarjeta rechazada (ERR_05)` | `No pudimos aprobar esta tarjeta. Verifica la fecha o usa otro método de pago.` |
| **Error de campo** | `Campo obligatorio` | `Añade un correo de trabajo para enviarte el recibo.` |
| **Estado vacío** | `No hay datos disponibles` | `Aún no tienes proyectos. Crea el primero para asignar tareas al equipo.` |

Para cumplir **WCAG 2.2 AA**, identifica el error con texto explícito y nunca solo por color rojo (`3.3.1`), ofrece sugerencia de corrección cuando se conozca el formato (`3.3.3`) y vincula el mensaje al control mediante `aria-describedby` junto a una región anunciada (`role="alert"` o `aria-live="polite"`).

## Estados vacíos y productos bilingües

Un **estado vacío** nunca debe ser un callejón sin salida. Distingue tres contextos: primer uso (explica el valor de la pantalla y muestra una acción primaria clara), búsqueda sin coincidencias (indica qué filtros están activos y ofrece limpiarlos) y bandeja completada (confirma brevemente que no queda trabajo pendiente).

Al diseñar productos **bilingües (ES/EN)**, el español suele expandirse entre un **20 % y un 30 %** respecto al inglés. Diseña botones, pestañas y alertas contemplando esa holgura sin truncar significados críticos ni reducir el objetivo táctil por debajo de **24×24 px CSS** (`WCAG 2.2 SC 2.5.8`). Además, evita concatenar fragmentos en código (`"Eliminar " + n + " archivo(s)"`): el orden sintáctico, el género y las reglas de plural cambian entre idiomas; redacta mensajes completos con variables parametrizadas (formato ICU / `Intl.PluralRules`) y revisa ambos idiomas en paralelo antes de entregar a desarrollo.

:::callout[Prueba de la lectura aislada]{type="key"}
Lee en voz alta cada botón y cada mensaje de error fuera de su pantalla. Si alguien que solo escanea el botón o escucha un lector de pantalla no puede predecir la consecuencia exacta ni el paso de recuperación, el texto aún necesita otra iteración.
:::
