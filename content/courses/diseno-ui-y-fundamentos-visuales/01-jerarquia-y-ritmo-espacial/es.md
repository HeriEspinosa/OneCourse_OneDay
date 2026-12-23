---
title: Jerarquía visual, leyes de Gestalt y ritmo espacial
slug: jerarquia-y-ritmo-espacial
objective: Estructurar jerarquía visual en tarjetas e interfaces aplicando leyes de Gestalt y una escala espacial de 4 y 8 px.
minutes: 50
---

## Situación real

Clara es diseñadora en Estudio Norte, una plataforma de cursos en línea. El catálogo de planes convierte mal y las pruebas con usuarios lo explican: nadie sabe dónde mirar. Cada tarjeta tiene el título en negrita, una etiqueta naranja, el precio enorme y dos botones rellenos del mismo color. Los márgenes se pusieron a ojo —13, 19, 27 píxeles— y en algunas tarjetas el subtítulo queda a la misma distancia del párrafo que del bloque anterior, así que parece flotar. Desarrollo pide medidas exactas y cada pantalla nueva sale distinta.

## El concepto

**Cómo se escanea una interfaz.** Nadie lee una pantalla de arriba abajo: se escanea en milisegundos buscando anclas, grupos y la acción principal. La **jerarquía visual** dirige esa lectura con cuatro palancas: tamaño, contraste tonal, peso tipográfico y espacio. Si todo se enfatiza a la vez, nada destaca. Cada tarjeta o componente debería tener **tres niveles**: un foco principal (el dato o título que decide la acción), información de apoyo y acciones con peso diferenciado (una principal; el resto, secundarias).

**Leyes de Gestalt.** El cerebro agrupa antes de leer:

| Principio | Mecanismo | Aplicación en UI |
|---|---|---|
| Proximidad | Lo cercano se percibe como una unidad | Etiqueta a 4–8 px de su campo; campos distintos a 16–24 px |
| Similitud | La misma forma, peso o color comunica la misma función | Todos los botones secundarios comparten estilo |
| Región común | Un fondo o borde agrupa elementos distintos | Tarjetas de producto, paneles de filtros |
| Figura-fondo | El contraste separa el plano activo del fondo | Modales con velo y tarjetas claras sobre fondo neutro |

La región común gana a la proximidad cuando hay que reunir piezas distintas —imagen, precio, valoración y botón— sin depender de grandes huecos.

**Escala espacial de 4 y 8 px.** Una base de 8 px, con un paso fino de 4 px para microespacios, encaja en pantallas de densidad 1×, 2× y 3× y se traduce directamente a `rem`:

| Paso | Valor | Uso habitual |
|---|---|---|
| Micro | 4 px (`0.25rem`) | Icono y etiqueta |
| Estrecho | 8 px (`0.5rem`) | Etiqueta sobre campo, título y metadato |
| Compacto | 12 px (`0.75rem`) | Botones hermanos |
| Base | 16 px (`1rem`) | Texto y acciones |
| Contenedor | 24 px (`1.5rem`) | Relleno de tarjeta y separación entre tarjetas |
| Sección | 32–48 px | Bloques principales de una vista |

**Regla interior ≤ exterior.** El espacio dentro de un grupo debe ser menor que el espacio que lo separa del grupo vecino. Si son iguales, la proximidad engaña.

```css
.catalog { display: grid; gap: 24px; }          /* espacio exterior */
.card    { display: flex; flex-direction: column;
           gap: 8px; padding: 24px; }            /* espacio interior */
```

**Radios anidados.** En esquinas redondeadas dentro de otras, el radio interior es menor: `radio interior = radio exterior − relleno`, o al menos claramente menor (12 px en la tarjeta, 8 px en el botón).

## Ejemplo trabajado

Clara rediseña la tarjeta de plan en cuatro pasos:

1. **Tres niveles.** Foco: el nombre del plan y el precio. Apoyo: una línea de descripción y la etiqueta «Más elegido» en gris oscuro, no en naranja. Acciones: «Empezar» como botón principal relleno; «Ver detalles» como secundario con borde.
2. **Región común.** Cada plan va en una tarjeta blanca con borde gris claro sobre un fondo ligeramente tintado.
3. **Escala espacial.** Todo pasa a la escala: 8 px entre etiqueta, título y precio; 16 px antes de las acciones; 24 px de relleno y 24 px entre tarjetas.
4. **Interior ≤ exterior.** El subtítulo de cada sección queda a 8 px de su párrafo y a 32 px del bloque anterior: ya pertenece visualmente a su contenido.

Clara documenta la escala como variables y desarrollo la aplica en todo el producto. En la siguiente prueba con usuarios, el tiempo hasta pulsar «Empezar» baja de 9 a 4 segundos y la conversión del catálogo sube un 12 %.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Enfatizarlo todo a la vez | Todo compite y nada destaca | Tres niveles de jerarquía por componente |
| Márgenes a ojo (13, 19, 27 px) | Inconsistencia y entregas confusas | Escala de 4 y 8 px |
| Mismo espacio dentro y fuera de un grupo | Los elementos parecen flotar sin dueño | Regla interior ≤ exterior |
| Dos botones principales iguales | El usuario duda qué hacer | Una acción principal y el resto secundarias |
| Estilos distintos para acciones equivalentes | Rompe la similitud | Mismo estilo para la misma función |
| Radio interior igual al exterior | Curvas que no parecen concéntricas | Radio interior menor |

## Criterio profesional

Quien diseña con criterio decide primero qué debe ver el usuario en el primer segundo y construye la jerarquía alrededor de esa decisión. Usa pocos recursos y con intención: tamaño, contraste, peso y espacio, sin añadir colores para destacar lo que ya podría destacar el espacio. Trabaja con una escala espacial cerrada que desarrollo pueda aplicar sin interpretar, y comprueba la regla interior ≤ exterior en cada agrupación. Y valida con usuarios reales: una jerarquía es buena si la gente encuentra la acción principal sin pensar.

## Checklist

- [ ] Cada componente tiene un foco principal, información de apoyo y acciones diferenciadas.
- [ ] Solo hay una acción principal por tarjeta o vista.
- [ ] Los grupos se forman con proximidad o región común.
- [ ] Todos los espacios salen de la escala de 4 y 8 px.
- [ ] El espacio interior de cada grupo es menor que el exterior.
- [ ] Las acciones equivalentes comparten estilo.
- [ ] Los radios anidados son concéntricos.

:::callout[Idea clave]{type="key"}
La jerarquía visual dirige la mirada con tamaño, contraste, peso y espacio. Limita cada componente a tres niveles, agrupa con las leyes de Gestalt y usa una escala de 4 y 8 px donde el espacio interior de un grupo siempre sea menor que el exterior.
:::
