---
title: 'Arquitectura de información: card sorting y tree testing'
slug: arquitectura-de-informacion
objective: Estructurar y validar taxonomías de navegación mediante card sorting abierto o cerrado y tree testing cuantitativo.
minutes: 45
---

## Validar la estructura antes de diseñar pantallas

La **arquitectura de información** (AI) define cómo se organizan, etiquetan y conectan los contenidos y funciones de un producto para que las personas encuentren lo que buscan sin adivinar el organigrama interno de la empresa. Diseñar pantallas de alta fidelidad en Figma sobre una taxonomía rota oculta problemas estructurales detrás del estilo visual y encarece cualquier corrección posterior.

Para resolverlo sin conjeturas se combinan dos técnicas complementarias: **card sorting** (genera y explora agrupaciones según el modelo mental del usuario) y **tree testing** (valida de forma cuantitativa si la jerarquía propuesta funciona cuando se busca una tarea concreta).

## Card sorting: abierto, cerrado e híbrido

En un *card sorting*, los participantes organizan un conjunto de tarjetas que representan contenidos, secciones o acciones reales del producto.

| Modalidad | Dinámica | Cuándo usarla |
|---|---|---|
| **Abierto** | El participante agrupa las tarjetas y redacta el nombre de cada categoría | Diseñar una navegación desde cero, descubrir modelos mentales y vocabulario real |
| **Cerrado** | El participante clasifica tarjetas dentro de categorías fijas predefinidas | Evaluar si las etiquetas existentes comunican con claridad qué contiene cada sección |
| **Híbrido** | Parte de categorías propuestas pero permite crear nuevas si algo no encaja | Evolucionar una navegación existente que incorpora funciones nuevas |

Para obtener matrices de similitud y dendrogramas confiables conviene evitar errores frecuentes:

- ✗ **Demasiadas tarjetas o prefijos repetidos:** dar 120 tarjetas causa fatiga, y rotular «Gestionar usuarios», «Gestionar facturas» y «Gestionar webhooks» provoca que la gente agrupe por coincidencia léxica y no por significado.
- ✓ **Muestra acotada y redacción variada:** prepara entre **30 y 50 tarjetas** representativas con frases naturales, e incluye entre **15 y 30 participantes** (los estudios de Tullis y Wood muestran que las correlaciones se estabilizan a partir de ~20–30 personas).

## Tree testing: validación cuantitativa sin distracciones

El **tree testing** (o *card sorting inverso*) presenta únicamente una jerarquía desplegable de texto plano —sin colores, iconos ni barra de búsqueda— y pide al usuario encontrar dónde completaría tareas realistas. Al retirar el diseño visual, cualquier fallo apunta directamente a etiquetas ambiguas o niveles mal estructurados.

Al ser una prueba conductual y no moderada, recluta entre **30 y 50+ participantes** por segmento y analiza tres métricas clave:

- **Tasa de éxito (*success rate*):** porcentaje que elige el nodo correcto.
- **Dirección directa (*directness*):** porcentaje que llega a su respuesta sin retroceder por el árbol; un éxito alto con dirección baja revela que el usuario acertó por ensayo y error.
- **Precisión del primer clic (*first-click accuracy*):** acertar la rama principal en el primer clic multiplica la probabilidad de completar la tarea, mientras que los desvíos muestran qué categorías compiten o se solapan.

:::callout[Card sorting propone; tree testing demuestra]{type="key"}
Un *card sorting* abierto nunca valida una navegación por sí solo: clasificar tarjetas en calma es distinto a localizar una opción bajo una tarea real. Usa *card sorting* para construir hipótesis de taxonomía y compara Árbol A frente a Árbol B con *tree testing* antes de pasar a diseño UI.
:::
