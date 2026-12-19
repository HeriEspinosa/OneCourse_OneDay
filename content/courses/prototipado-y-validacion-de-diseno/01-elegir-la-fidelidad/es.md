---
title: Elegir la fidelidad del prototipo según la incertidumbre
slug: elegir-la-fidelidad
objective: Seleccionar la fidelidad de prototipo adecuada para reducir incertidumbre de flujo, comprensión, estética o interacción compleja.
minutes: 45
---

## Prototipar para responder una pregunta, no para decorar

Un prototipo no es un borrador bonito de la versión final: es un **experimento económico** diseñado para falsar una hipótesis concreta antes de invertir semanas de ingeniería. Elegir demasiada fidelidad al principio provoca dos fallos costosos: el **sesgo de coste hundido** (el equipo defiende un diseño defectuoso porque tardó días en pulirlo en Figma) y la **desviación del feedback** (usuarios y *stakeholders* debaten el tono de un botón o el radio de borde cuando el orden de pasos ni siquiera tiene sentido).

Por el contrario, usar fidelidad demasiado baja para validar confianza visual o microinteracciones rápidas genera falsos negativos: un boceto en papel nunca revelará si el contraste falla en móvil o si un filtro con teclado resulta torpe con latencia real.

## Matriz de incertidumbre frente a fidelidad

Empieza siempre por identificar cuál es la incertidumbre más riesgosa del cambio y elige el nivel mínimo capaz de producir evidencia conductual fiable:

| Incertidumbre principal | Artefacto recomendado | Qué valida bien | Qué NO valida bien |
|---|---|---|---|
| **Flujo y modelo mental** (orden de pasos, bifurcaciones) | Boceto en papel o pizarra (15–45 min) | Secuencia lógica, pasos sobrantes y expectativas iniciales | Legibilidad real, estética o ergonomía táctil |
| **Comprensión y jerarquía** (etiquetas, estructura, prioridades) | *Wireframe* de baja/media fidelidad (2–6 h) | Claridad del lenguaje, agrupación y densidad de contenido | Confianza de marca, contraste de color o microestados |
| **Estética, accesibilidad y tareas guiadas** | Prototipo navegable en Figma (0,5–2 días) | Contraste WCAG 2.2 AA, objetivos táctiles ≥ 24×24 CSS px y flujos lineales | Entrada de texto libre, búsquedas reales o latencia |
| **Interacción compleja y datos vivos** | Prototipo en código (HTML/JS o *sandbox*, 0,5–3 días) | Atajos de teclado, *drag-and-drop*, filtros combinados, APIs y respuesta real | Exploración rápida de 5 conceptos divergentes en una hora |

## Fidelidad visual frente a fidelidad funcional y de datos

Muchos equipos confunden ambos ejes. Un prototipo en Figma con tipografía final y sombras impecables tiene **alta fidelidad visual**, pero **baja fidelidad funcional** si obliga al usuario a pulsar un único botón simulado con datos inventados. En cambio, una pantalla sin marca construida en HTML y JavaScript conectado a una tabla real de 3 000 registros tiene baja fidelidad visual y máxima fidelidad funcional.

- ✗ **Antipatrón:** Rellenar *wireframes* con *Lorem ipsum* y datos ideales («Ana Pérez», «10 €») para luego descubrir en producción que las etiquetas legales desbordan los botones y el usuario no entiende los conceptos.
- ✓ **Práctica senior:** Incorporar textos y datos realistas desde baja fidelidad —incluidos nombres largos, monedas con decimales y estados de error—, elevando el acabado visual solo cuando la estructura sobrevive a las primeras pruebas.
- ✗ **Antipatrón:** Enlazar 45 pantallas estáticas en Figma para simular un buscador con autocompletado y tres filtros simultáneos.
- ✓ **Práctica senior:** Construir un prototipo desechable en código con datos reales o sintéticos para comprobar velocidad percibida, foco de teclado y combinaciones inesperadas antes de comprometer arquitectura.

:::callout[La regla de la fidelidad mínima viable]{type="key"}
Antes de abrir Figma o un editor de código, escribe en una línea qué riesgo intentas eliminar hoy y qué resultado te haría descartar la propuesta. Usa el artefacto más barato que responda esa pregunta con comportamiento real y recuerda que todo prototipo —incluido uno en código— es desechable: nunca se promueve directo a producción.
:::
