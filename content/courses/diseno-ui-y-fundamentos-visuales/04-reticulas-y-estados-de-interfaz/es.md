---
title: Retículas responsivas, objetivos táctiles y los 5 estados de UI
slug: reticulas-y-estados-de-interfaz
objective: Diseñar retículas responsivas con objetivos táctiles WCAG 2.2 y maquetar los 5 estados reales de interfaz.
minutes: 50
---

## Situación real

Bruno es diseñador de producto en Tareo, una herramienta de gestión de proyectos. Sus diseños en Figma lucen perfectos: doce proyectos con nombres cortos, imágenes y datos completos. En producción la realidad es otra. Un usuario nuevo ve una pantalla en blanco porque aún no tiene proyectos; mientras cargan los datos, un indicador giratorio sin altura reservada hace saltar toda la página; cuando falla la red aparece «Error 500»; y en móvil, los iconos de 16 px para archivar y editar se pulsan por error constantemente. En la versión de tableta, las tarjetas se estiran hasta ocupar todo el ancho y los títulos largos rompen la retícula.

## El concepto

**Anatomía de una retícula.** Ordena el espacio horizontal con **columnas** (pistas flexibles), **canalones** o *gutters* (separación fija tomada de la escala de 8 px) y **márgenes exteriores**:

| Pantalla | Columnas | Canalón | Margen | Patrón |
|---|---|---|---|---|
| Móvil (menos de 640 px) | 4 | 16 px | 16 px | Una columna apilada |
| Tableta (640–1023 px) | 8 | 20–24 px | 24–32 px | Dos columnas o panel lateral plegable |
| Escritorio (1024 px o más) | 12 | 24 px | Centrado, máximo 1 280 px | Tres o cuatro tarjetas por fila |

Para colecciones de tarjetas, CSS Grid permite retículas intrínsecas que nunca desbordan en pantallas de 320 px:

```css
.grid { display: grid; gap: 24px;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr)); }
```

**Objetivos táctiles y foco (WCAG 2.2).**

- **Mínimo AA, criterio 2.5.8:** 24 × 24 píxeles CSS para controles, o suficiente espacio libre alrededor para que un círculo de 24 px no se solape con otro objetivo.
- **Recomendación ergonómica:** 44 × 44 a 48 × 48 px para acciones principales en móvil (criterio 2.5.5 AAA y guías de iOS y Android), con al menos 8 px entre controles vecinos.
- **Foco visible y no tapado** (2.4.7 y 2.4.11): anillo con `:focus-visible` y cabeceras fijas que no oculten el control enfocado.

**Los cinco estados de una vista.** Diseñar solo la pantalla ideal provoca fallos en producción. Toda vista con datos se diseña en cinco estados:

| Estado | Cuándo ocurre | Qué debe resolver |
|---|---|---|
| Ideal | Datos completos | Jerarquía clara y densidad cómoda |
| Vacío | Primer uso o búsqueda sin resultados | Explicar por qué está vacío y ofrecer la acción para empezar o limpiar filtros |
| Carga | Petición en curso | Esqueletos con altura reservada y `aria-busy="true"` |
| Parcial | Un solo elemento, textos largos, sin imagen | Que la retícula no se deforme; truncado o imagen alternativa |
| Error | Fallo de red, permisos o validación | Mensaje claro sin jerga, `role="alert"` y botón para reintentar |

## Ejemplo trabajado

Bruno rehace la vista de proyectos:

1. **Retícula.** Usa la retícula intrínseca con un mínimo de 16 rem por tarjeta: una columna en móvil, dos en tableta y tres o cuatro en escritorio, sin consultas de medios para cada caso. Limita el contenedor a 1 280 px.
2. **Objetivos táctiles.** Los iconos de archivar y editar pasan a botones de 44 × 44 px con 8 px de separación; los iconos siguen midiendo 20 px, pero el área táctil crece. Añade un anillo de foco de 2 px con desplazamiento.
3. **Vacío.** «Aún no tienes proyectos. Crea el primero para organizar las tareas de tu equipo», con el botón «Crear proyecto».
4. **Carga.** Tres tarjetas esqueleto con la misma altura que las reales y `aria-busy="true"`: la página ya no salta.
5. **Parcial.** Prueba con un proyecto, con nombres de 80 caracteres y sin imagen: trunca a dos líneas con el nombre completo disponible al pasar el cursor y muestra iniciales cuando falta la imagen.
6. **Error.** «No pudimos cargar tus proyectos. Revisa tu conexión e inténtalo de nuevo», con `role="alert"` y el botón «Reintentar».

Bruno entrega los cinco estados en Figma junto a la pantalla ideal. Los errores reportados en pruebas de la vista bajan de 14 a 3 y la activación de usuarios nuevos sube un 9 %.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Diseñar solo el estado ideal | Producción muestra vacíos, cargas y errores sin diseñar | Diseñar los cinco estados |
| Pantalla en blanco sin datos | El usuario nuevo no sabe qué hacer | Estado vacío con explicación y acción |
| Indicador de carga sin altura reservada | La página salta (mal CLS) | Esqueletos con altura reservada |
| «Error 500» como mensaje | Jerga sin salida | Mensaje claro y botón para reintentar |
| Iconos táctiles de 16 px | Pulsaciones erróneas | Áreas táctiles de 24 px mínimo y 44 px en acciones principales |
| Tarjetas que se estiran sin límite | Líneas larguísimas y retícula rota | Ancho máximo y retícula intrínseca |

## Criterio profesional

Quien diseña con criterio sabe que el usuario verá muchas más veces la carga, el vacío o el error de lo que el equipo imagina. Por eso diseña los cinco estados desde el primer boceto y los prueba con datos reales: nombres largos, un solo elemento, sin imágenes. Usa retículas que se adaptan solas y respeta los mínimos táctiles y de foco de WCAG 2.2 como base, no como objetivo. Y revisa primero los estados vacío y error, porque deciden la activación de los usuarios nuevos y la confianza cuando algo falla.

## Checklist

- [ ] La retícula funciona de 320 px a escritorio sin desbordar.
- [ ] El contenedor tiene un ancho máximo.
- [ ] Todos los controles miden al menos 24 × 24 px y las acciones principales 44 × 44 px.
- [ ] El foco es visible y no queda tapado.
- [ ] Están diseñados los estados ideal, vacío, carga, parcial y error.
- [ ] La carga reserva altura y usa `aria-busy`.
- [ ] El error tiene un mensaje claro, `role="alert"` y una acción para reintentar.

:::callout[Idea clave]{type="key"}
Una interfaz real tiene cinco estados, no uno. Diseña ideal, vacío, carga, parcial y error desde el principio, usa retículas que se adaptan solas y respeta objetivos táctiles de al menos 24 px, con 44 px en las acciones principales.
:::
