---
title: Arquitectura de Design Tokens con W3C DTCG
slug: arquitectura-de-tokens-dtcg
objective: Estructurar tokens en tres niveles según W3C DTCG 2025.10 y resolver alias a variables CSS sin ciclos.
minutes: 50
---

## Situación real

Rubén es ingeniero del equipo de sistema de diseño de Acme, una empresa con cuatro aplicaciones web y dos móviles. La marca va a cambiar de azul a verde y hay que lanzar un modo oscuro. Al revisar el código, encuentra 340 valores hexadecimales distintos, 28 de ellos «casi» el mismo azul. Hay variables con nombres como `--azul-boton-nuevo` y archivos de diseño con colores sueltos. Calcular cuánto costará el cambio es imposible: cada pantalla usa los colores a su manera. Rubén quiere una fuente única de decisiones visuales.

## El concepto

**Del valor fijo al token.** Un **design token** sustituye un valor literal por un par nombre-decisión que se guarda en JSON y se compila para web, iOS y Android desde una sola fuente. Cambiar la decisión cambia todas las plataformas.

**El estándar W3C DTCG 2025.10.** En octubre de 2025, el *Design Tokens Community Group* del W3C publicó la primera versión estable de su formato. Sus propiedades reservadas llevan el prefijo `$` para distinguirlas de los grupos:

- **`$value`:** el valor o un alias entre llaves, como `{color.brand.500}`.
- **`$type`:** el tipo (`color`, `dimension`, `duration`, `fontFamily`, `number`, `shadow`…). Puede declararse en un grupo y heredarse.
- **`$description`** y **`$deprecated`:** documentación y aviso de retirada.

También estandariza colores con espacio de color explícito (`srgb`, `oklch`, `display-p3`) y tokens compuestos, como `typography`, `shadow` o `border`.

**Tres niveles.** Separar los valores de las decisiones evita tocar decenas de componentes cuando cambia la marca o el tema:

| Nivel | Qué expresa | Ejemplo | Quién lo usa |
|---|---|---|---|
| 1. Primitivos | Escala base sin contexto | `color.blue.600`, `space.4` | Solo los tokens semánticos |
| 2. Semánticos | Intención en la interfaz; pivote de temas | `color.action.primary`, `color.surface.page` | Componentes y pantallas |
| 3. Componente | Contrato de un patrón concreto | `button.primary.bg` | Solo ese componente, si necesita divergir |

Es un error crear cientos de tokens de componente desde el primer día. Ese nivel se añade solo cuando un elemento necesita apartarse del token semántico sin afectar al resto.

**Nombres por intención.** Un token semántico se nombra por su función, no por su aspecto: `color.action.primary`, no `color-boton-azul`. Así sobrevive a un cambio de marca: el nombre sigue siendo verdad aunque el color cambie.

**Resolver alias con seguridad.** Un documento DTCG encadena alias: el token de componente apunta al semántico y este al primitivo. Al compilarlo a variables CSS, el resolutor debe:

- **Recorrer los grupos** ignorando las claves que empiezan por `$`.
- **Seguir los alias** hasta un valor final.
- **Fallar de forma clara** ante dos defectos: **referencias rotas**, cuando el destino no existe, y **ciclos**, como `a → b → a` o un token que apunta a sí mismo.

Para detectar ciclos se mantiene el conjunto de rutas visitadas durante cada resolución. Si un ciclo llega a producción, los compiladores ingenuos entran en recursión infinita o generan variables vacías.

```json
{
  "color": {
    "$type": "color",
    "brand": { "500": { "$value": "#1d4ed8" } },
    "action": { "primary": { "$value": "{color.brand.500}" } }
  },
  "button": { "primary": { "bg": { "$type": "color", "$value": "{color.action.primary}" } } }
}
```

## Ejemplo trabajado

Rubén construye la arquitectura antes del cambio de marca.

1. **Inventario.** Agrupa los 340 hexadecimales: los 28 azules casi iguales se reducen a una escala de 10 primitivos.
2. **Semánticos.** Define 24 tokens de intención: acción principal, superficie, texto, borde, error y éxito, entre otros.
3. **Componentes.** Solo el botón y el campo de texto necesitan tokens propios, porque divergen en el modo oscuro.
4. **Contrato.** Todo vive en un JSON DTCG en el repositorio. Un resolutor genera las variables CSS y falla en la integración continua ante una referencia rota o un ciclo. El primer día detecta dos: `color.surface.card`, que apuntaba a un primitivo eliminado, y un ciclo entre `color.text.muted` y `color.text.subtle`.
5. **Cambio de marca.** Pasar de azul a verde exige cambiar 10 primitivos y 2 alias semánticos. El modo oscuro se resuelve con un segundo conjunto de valores para los mismos semánticos.

El cambio que antes nadie se atrevía a estimar se hace en dos días.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Usar primitivos directamente en componentes | Un cambio de tema obliga a tocarlo todo | Consumir tokens semánticos |
| Nombrar por aspecto («azul-botón») | El nombre miente tras un cambio de marca | Nombrar por intención |
| Cientos de tokens de componente desde el inicio | Mantenimiento costoso | Añadirlos solo cuando hay divergencia |
| Formatos propios por herramienta | No hay interoperabilidad | JSON W3C DTCG |
| Resolver alias sin detectar ciclos | Recursión infinita o valores vacíos | Rutas visitadas y fallo en CI |
| Editar a mano el CSS generado | Se pierde la fuente única | Regenerar desde el JSON |

## Criterio profesional

Quien diseña la arquitectura de tokens con criterio separa valores de decisiones en tres niveles. Nombra los semánticos por intención y añade tokens de componente solo cuando son necesarios. Guarda el contrato en JSON DTCG versionado y compila desde él a cada plataforma. Además, valida en la integración continua que no haya referencias rotas ni ciclos.

## Checklist

- [ ] Los valores literales están en tokens primitivos.
- [ ] Los componentes consumen tokens semánticos.
- [ ] Los nombres expresan intención, no aspecto.
- [ ] Los tokens de componente existen solo si hay divergencia.
- [ ] El contrato usa el formato W3C DTCG.
- [ ] Las claves `$` se tratan como metadatos.
- [ ] La integración continua falla ante referencias rotas y ciclos.
- [ ] El CSS se genera, nunca se edita a mano.

:::callout[Idea clave]{type="key"}
Separa valores y decisiones en tres niveles, nombra por intención y guarda todo en un contrato W3C DTCG. Resuelve los alias de forma segura y bloquea en CI las referencias rotas y los ciclos.
:::
