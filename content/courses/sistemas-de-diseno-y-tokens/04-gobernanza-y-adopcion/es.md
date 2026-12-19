---
title: Gobernanza, versionado y adopción a escala
slug: gobernanza-y-adopcion
objective: Establecer criterios de inclusión al core, versionado semántico y migraciones compatibles en un sistema compartido.
minutes: 45
---

## Modelos de gobernanza: por qué escala el modelo federado

Un sistema de diseño compartido por cuatro o más equipos de producto no falla por falta de componentes, sino por fricción organizativa. Un modelo **centralizado** (solo el equipo core diseña y programa) preserva coherencia pero se convierte en cuello de botella; un modelo **distribuido** sin revisión acelera entregas iniciales pero fragmenta APIs y accesibilidad en meses.

El modelo **federado** equilibra ambos extremos: un equipo core pequeño mantiene la arquitectura de tokens, las primitivas base, la accesibilidad WCAG 2.2 AA y el pipeline de publicación, mientras los equipos de producto proponen y construyen nuevos patrones mediante un RFC ligero y revisión conjunta.

Para que la contribución federada no se vuelva burocrática, apóyala en tres rituales ligeros: una plantilla de RFC de una sola página con criterios de API y accesibilidad, vistas previas automáticas por PR en Storybook con regresión visual, y sesiones semanales de *office hours* para desbloquear dudas antes de escribir código.

## Criterio core frente a local: la regla de tres

Meter en el core cada widget específico de negocio hincha el paquete y obliga a todo el catálogo a mantener decisiones efímeras. Aplica una escalera de madurez explícita:

| Capa | Cuándo aplica | Responsable |
|---|---|---|
| **Local** | Patrón propio de 1 squad (p. ej., desglose fiscal de checkout) | El equipo de producto, componiendo tokens y primitivas del core |
| **Experimental / Receta** | Necesidad compartida por 2 squads aún en iteración | Squads promotores con acompañamiento ligero del core |
| **Core** | Estable, reutilizado por **3 o más squads** (o superficie crítica), probado y accesible | Equipo core con soporte SemVer y garantías de migración |

- `✗` Bloquear el lanzamiento de un squad durante semanas por un componente local o fusionar un widget de un solo dominio al core con quince props opcionales.
- `✓` Componer localmente con tokens del sistema y promover al core únicamente cuando el patrón demuestra reutilización transversal.

## Versionado semántico y cambios incompatibles sin frenar al negocio

En un paquete de UI (`@acme/ui`), los tokens, props y contratos visuales son API pública. Respeta **SemVer** con disciplina:

- **PATCH (`2.4.1`)**: correcciones internas, contrastes defectuosos o bugs sin romper contratos.
- **MINOR (`2.5.0`)**: nuevos componentes, variantes opcionales y nuevos tokens; también marcar tokens antiguos con `$deprecated` manteniendo alias compatibles.
- **MAJOR (`3.0.0`)**: eliminación de tokens o props obsoletos y cambios visuales incompatibles.

```json
{
  "color": {
    "action": {
      "primary": { "$type": "color", "$value": "{color.brand.500}" }
    },
    "brandPrimary": {
      "$type": "color",
      "$value": "{color.action.primary}",
      "$deprecated": "Usa color.action.primary; se retirará en v3.0.0"
    }
  }
}
```

La migración segura ocurre siempre en dos tiempos: primero publicas el nuevo nombre y la deprecación en una versión `MINOR` junto a un **codemod** automatizado; después retiras el alias en la siguiente ventana `MAJOR` anunciada.

## Métricas reales de salud y adopción

Evita métricas vanidosas como «número de componentes publicados». Mide la **tasa de adopción en producción** (uso de componentes y tokens del sistema frente a CSS ad hoc), el porcentaje de **instancias desvinculadas en Figma** y la **frecuencia de overrides**.

:::callout[Los overrides son telemetría de producto]{type="info"}
Cuando un equipo añade `!important` o desvincula un componente en Figma repetidamente, rara vez es falta de disciplina: suele señalar una variante faltante o una API demasiado rígida. Audita esos overrides y evoluciona el core de forma aditiva en lugar de prohibirlos sin alternativa.
:::
