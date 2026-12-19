---
title: Jerarquía visual, leyes de Gestalt y ritmo espacial
slug: jerarquia-y-ritmo-espacial
objective: Estructurar jerarquía visual en tarjetas e interfaces aplicando leyes de Gestalt y una escala espacial de 4 y 8 px.
minutes: 45
---

## Cómo escanea el ojo una interfaz

Una persona no lee una pantalla de arriba abajo como un libro: la escanea en milisegundos buscando puntos de anclaje, grupos relacionados y la acción principal. La **jerarquía visual** existe para dirigir esa lectura sin esfuerzo, controlando cuatro palancas independientes: tamaño, contraste tonal, peso tipográfico y espacio.

Un error común consiste en enfatizar todos los elementos a la vez —título en negrita, etiqueta de color saturado, precio enorme y dos botones rellenos—. Cuando todo compite por la atención, la pantalla se vuelve ruido plano. Limita cada componente o tarjeta a **tres niveles de jerarquía**: un foco primario (el dato o título que decide la acción), información de soporte (metadatos y descripción breve) y acciones con peso diferenciado (una primaria, el resto secundarias).

## Leyes de Gestalt aplicadas a interfaces reales

El cerebro agrupa elementos automáticamente antes de interpretar el texto. Cuatro principios de Gestalt resuelven la mayor parte de los problemas de claridad en diseño UI:

| Principio | Mecanismo perceptivo | Aplicación concreta en UI |
|---|---|---|
| **Proximidad** | Los elementos más cercanos se perciben como una unidad | Separar etiqueta y campo `4–8 px`; separar campos distintos `16–24 px` |
| **Similitud** | Forma, peso o color idénticos comunican la misma función | Todos los botones secundarios comparten borde y relleno; evitar estilos distintos para acciones equivalentes |
| **Región común** | Un borde o fondo delimitado agrupa elementos heterogéneos | Tarjetas de producto, paneles de filtros y alertas agrupadas en un contenedor limpio |
| **Figura-fondo** | El contraste separa el plano activo del lienzo base | Modales con velo semitransparente y tarjetas claras sobre fondo neutro ligeramente tintado |

La región común vence a la proximidad cuando necesitas reunir piezas distintas —imagen, precio, valoraciones y botón— dentro de una sola tarjeta sin depender de grandes huecos vacíos.

## Escala espacial de 4 y 8 px y la regla interior ≤ exterior

Definir márgenes a ojo (`13 px`, `19 px`, `27 px`) destruye la consistencia visual y dificulta la entrega entre Figma y CSS. La **escala base de 8 px** (con paso fino de **4 px** para microespacios) encaja en pantallas de densidad 1×, 2× y 3× sin subpíxeles borrosos y se traduce directamente a `rem` (`0.25rem`, `0.5rem`, `1rem`, `1.5rem`, `2rem`).

| Paso | Valor | Uso habitual en componentes |
|---|---|---|
| Micro | `4 px` (`0.25rem`) | Espacio entre icono y etiqueta, separación mínima en insignias |
| Estrecho | `8 px` (`0.5rem`) | Etiqueta sobre campo, `gap` interno entre título y metadato |
| Compacto | `12 px` (`0.75rem`) | Separación entre botones hermanos o chips |
| Base | `16 px` (`1rem`) | Relleno compacto, margen entre bloque de texto y acciones |
| Contenedor | `24 px` (`1.5rem`) | Relleno de tarjeta y `gap` entre tarjetas de una colección |
| Sección | `32–48 px` (`2–3rem`) | Separación entre bloques principales de una vista |

Para que la proximidad nunca engañe al lector, aplica la **regla interior ≤ exterior**: el espacio entre elementos dentro de un grupo debe ser estrictamente menor que el espacio que separa ese grupo del vecino.

```css
.catalog {
  display: grid;
  gap: 24px; /* espacio exterior entre tarjetas */
}

.card {
  display: flex;
  flex-direction: column;
  gap: 8px; /* espacio interior estrecho entre piezas de la misma tarjeta */
  padding: 24px;
  border: 1px solid #cbd5e1;
  border-radius: 12px;
}
```

- `✗` Dejar `16 px` entre un subtítulo y su párrafo y también `16 px` respecto al bloque anterior: el subtítulo queda flotando sin dueño visual.
- `✓` Usar `8 px` entre subtítulo y contenido relacionado y `24 px` antes del siguiente bloque para que el agrupamiento sea inmediato.

:::callout[Alineación óptica y radios anidados]{type="tip"}
La geometría exacta a veces parece torcida al ojo humano. En esquinas redondeadas anidadas, calcula el radio interior restando el relleno (`radio_interior = radio_exterior - padding`) o mantén el radio interior claramente menor (`12 px` en tarjeta, `8 px` en botón interno) para lograr curvas concéntricas limpias.
:::
