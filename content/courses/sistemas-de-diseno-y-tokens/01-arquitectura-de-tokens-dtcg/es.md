---
title: Arquitectura de Design Tokens con W3C DTCG
slug: arquitectura-de-tokens-dtcg
objective: Estructurar tokens en tres niveles según W3C DTCG 2025.10 y resolver alias a variables CSS sin ciclos.
minutes: 50
---

## Del color fijo al contrato agnóstico de herramienta

Una paleta pegada en hojas de estilos o archivos de diseño se degrada en cuanto el producto suma modo oscuro, marcas blancas o clientes móviles. Un **Design Token** sustituye esos valores literales por un par nombre-decisión almacenable en JSON y compilable a web, iOS y Android desde una única fuente de verdad.

Desde octubre de 2025, el formato interoperable de referencia es la primera especificación estable del **W3C Design Tokens Community Group (DTCG 2025.10)**. Sus propiedades reservadas llevan el prefijo `$` para separar metadatos de grupos anidados:

- **`$value`**: valor concreto del token o referencia alias entre llaves (`{color.brand.500}`).
- **`$type`**: tipo semántico (`color`, `dimension`, `duration`, `fontFamily`, `number`, `shadow`, entre otros). Puede declararse en un grupo padre y heredarse a todos sus hijos.
- **`$description`** y **`$deprecated`**: documentación viva y señalización de retiro para consumidores y compiladores.

Además de tipos atómicos, DTCG 2025.10 estandariza colores estructurados con espacio de color explícito (`srgb`, `oklch`, `display-p3`) y tokens compuestos (`typography`, `shadow`, `border`) que agrupan propiedades dependientes sin fragmentar la decisión visual.

## La arquitectura en tres niveles

Separar los valores brutos de las decisiones de interfaz evita tocar decenas de componentes cuando cambia la identidad visual o el tema activo.

| Nivel | Qué expresa | Ejemplo de ruta DTCG | Quién lo consume |
|---|---|---|---|
| **1. Primitivos** | Escala base sin contexto de UI | `color.blue.600`, `space.4` | Solo tokens semánticos |
| **2. Semánticos** | Intención en la interfaz y pivote de temas | `color.action.primary`, `color.surface.page` | Componentes, páginas y temas claro/oscuro |
| **3. Componente** | Contrato acotado a un patrón concreto | `button.primary.bg`, `input.border.focus` | Únicamente ese componente cuando exige overrides independientes |

Un error habitual consiste en crear cientos de tokens de tercer nivel desde el primer día. Añade capa de componente solo cuando un elemento necesite divergir de su token semántico sin alterar el resto de la aplicación.

- `✗` Consumir `var(--color-blue-600)` directamente en una tarjeta o nombrar un token semántico `--color-boton-azul`.
- `✓` Declarar `--color-action-primary` apuntando a `{color.blue.600}` en tema claro y a `{color.blue.300}` en tema oscuro.

## Contrato JSON y resolución segura de alias

Un documento DTCG encadena alias de arriba hacia abajo: un token de componente apunta a un semántico y este a un primitivo.

```json
{
  "color": {
    "$type": "color",
    "brand": {
      "500": { "$value": "#1d4ed8", "$description": "Azul base de marca" }
    },
    "action": {
      "primary": { "$value": "{color.brand.500}" }
    }
  },
  "button": {
    "primary": {
      "bg": { "$type": "color", "$value": "{color.action.primary}" }
    }
  }
}
```

Al compilar este árbol a variables CSS (`--color-action-primary`, `--button-primary-bg`), el resolutor debe recorrer los grupos ignorando claves con prefijo `$`, seguir cadenas de alias de forma transitiva y fallar de forma determinista ante dos defectos reales de CI: **referencias rotas** (el destino no existe) y **ciclos** (`a -> b -> a` o autorreferencias).

En pipelines modernos, los tokens primitivos pueden aplanarse en tiempo de compilación o conservar referencias `var(--...)` en la capa semántica para alternar temas en ejecución sin recargar hojas de estilos.

:::callout[Cuidado con los ciclos silenciosos]{type="warning"}
Una referencia circular entre tokens semánticos provoca recursión infinita en compiladores ingenuos o valores vacíos en CSS (`var(--a)` apuntando a `var(--b)` y viceversa). Mantén un conjunto de rutas en visita durante la resolución y bloquea el PR en CI ante el primer ciclo detectado.
:::
