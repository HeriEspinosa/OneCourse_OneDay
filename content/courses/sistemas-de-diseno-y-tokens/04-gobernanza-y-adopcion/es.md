---
title: Gobernanza, versionado y adopción a escala
slug: gobernanza-y-adopcion
objective: Establecer criterios de inclusión al core, versionado semántico y migraciones compatibles en un sistema compartido.
minutes: 50
---

## Situación real

El sistema de diseño de Acme lo usan seis equipos de producto. El equipo central, de tres personas, tiene 47 peticiones pendientes y tarda seis semanas en responder. Dos equipos se han cansado y mantienen sus propios botones. Otro pide meter en el sistema un componente de desglose fiscal que solo usa su pantalla de pago. Y la última versión renombró un token sin avisar: cuatro aplicaciones se rompieron en producción el mismo día. Rubén, ingeniero del sistema, tiene que hacer que el sistema escale sin convertirse en un cuello de botella ni en un caos.

## El concepto

**Tres modelos de gobernanza.**

- **Centralizado:** solo el equipo central diseña y programa. Coherente, pero se convierte en cuello de botella.
- **Distribuido sin revisión:** cada equipo aporta lo que quiere. Rápido al principio, pero fragmenta las APIs y la accesibilidad en meses.
- **Federado:** un equipo central pequeño mantiene la arquitectura de tokens, las primitivas, la accesibilidad y la publicación. Los equipos de producto proponen y construyen nuevos patrones con una propuesta breve y una revisión conjunta.

Para que la contribución federada no sea burocrática, se apoya en tres prácticas ligeras: una plantilla de propuesta (RFC) de una página con criterios de API y accesibilidad, vistas previas automáticas por *pull request* en Storybook con regresión visual, y horas de consulta semanales para resolver dudas antes de programar.

**Core frente a local: la regla de tres.** Meter en el sistema cada componente de negocio lo hincha y obliga a mantener decisiones efímeras:

| Capa | Cuándo | Responsable |
|---|---|---|
| Local | Patrón propio de un equipo | Ese equipo, componiendo con tokens y primitivas |
| Experimental | Compartido por dos equipos y aún en iteración | Los equipos promotores, con apoyo ligero |
| Core | Estable, usado por tres o más equipos o crítico, probado y accesible | El equipo central, con versionado y migraciones |

**Versionado semántico.** En un paquete de interfaz, los tokens, las propiedades y el aspecto son API pública. Se aplica SemVer:

- **PATCH:** correcciones sin romper contratos, como un contraste defectuoso.
- **MINOR:** componentes, variantes o tokens nuevos, y marcar como obsoletos (`$deprecated`) los tokens antiguos manteniendo alias compatibles.
- **MAJOR:** eliminar tokens o propiedades obsoletos y cambios visuales incompatibles.

**Migrar en dos tiempos.** Primero, en una versión MINOR, se publica el nombre nuevo, se marca el antiguo como obsoleto y se ofrece un ***codemod*** que actualiza el código automáticamente. Después, en la siguiente versión MAJOR anunciada, se retira el alias.

```json
{
  "color": {
    "action": { "primary": { "$type": "color", "$value": "{color.brand.500}" } },
    "brandPrimary": {
      "$type": "color",
      "$value": "{color.action.primary}",
      "$deprecated": "Usa color.action.primary; se retirará en v3.0.0"
    }
  }
}
```

**Medir la salud.** Las métricas útiles no son «componentes publicados», sino:

- **Adopción en producción:** uso de componentes y tokens del sistema frente a CSS propio.
- **Instancias desvinculadas en Figma.**
- **Frecuencia de sobrescrituras.**

Las sobrescrituras son información: cuando un equipo usa `!important` o desvincula un componente una y otra vez, suele faltar una variante o la API es demasiado rígida.

## Ejemplo trabajado

Rubén cambia la forma de gobernar el sistema.

1. **Modelo federado.** Publica una plantilla de propuesta de una página y abre horas de consulta los martes. En un mes, la cola de 47 peticiones baja a 12: muchas se resuelven componiendo con lo que ya existe.
2. **Regla de tres.** El desglose fiscal se queda como componente local del equipo de pago, construido con tokens y primitivas del sistema. Un selector de fechas, usado por cinco equipos, pasa al core.
3. **Versionado.** El token renombrado vuelve como alias con `$deprecated` en una versión MINOR y llega con un *codemod*. La retirada se anuncia para la siguiente MAJOR, dentro de seis meses.
4. **Sobrescrituras.** Una auditoría encuentra 230 sobrescrituras del componente de tarjeta, casi todas para quitar el borde. Se añade una variante sin borde y desaparecen el 90 %.
5. **Métricas.** Un panel mensual muestra la adopción por aplicación: del 54 % al 78 % en dos trimestres. Los dos equipos con botones propios migran al sistema.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Todo pasa por el equipo central | Cuello de botella | Modelo federado |
| Cada equipo aporta sin revisión | Fragmentación | Propuesta breve y revisión conjunta |
| Componentes de un solo equipo en el core | El sistema se hincha | Regla de tres |
| Renombrar tokens sin aviso | Aplicaciones rotas | Alias obsoleto y *codemod* |
| Medir componentes publicados | Métrica de vanidad | Adopción y sobrescrituras |
| Prohibir sobrescrituras sin alternativa | Los equipos se van | Evolucionar la API |

## Criterio profesional

Quien gobierna un sistema de diseño con criterio combina un equipo central pequeño con contribuciones federadas y reglas claras. Usa la regla de tres para decidir qué entra en el core, trata los tokens y las propiedades como API pública con SemVer y migra en dos tiempos con *codemods*. Mide la adopción real y trata las sobrescrituras como señales para mejorar el sistema.

## Checklist

- [ ] El modelo de gobernanza es federado.
- [ ] Hay una plantilla de propuesta de una página.
- [ ] Hay vistas previas automáticas por *pull request*.
- [ ] Los componentes entran al core con la regla de tres.
- [ ] El paquete sigue SemVer.
- [ ] Las retiradas pasan por `$deprecated` y *codemod*.
- [ ] Se mide la adopción en producción.
- [ ] Las sobrescrituras se auditan como señal.

:::callout[Idea clave]{type="key"}
Escala con un modelo federado: un núcleo pequeño, contribuciones con reglas claras, la regla de tres para el core y SemVer con migraciones en dos tiempos. Mide la adopción y escucha las sobrescrituras.
:::
