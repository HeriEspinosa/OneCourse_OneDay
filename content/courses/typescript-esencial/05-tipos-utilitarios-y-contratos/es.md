---
title: Tipos utilitarios, keyof y satisfies para contratos
slug: tipos-utilitarios-y-contratos
objective: Derivar contratos de API y formularios con tipos utilitarios, keyof y satisfies evitando duplicación.
minutes: 50
---

## Situación real

En una aplicación fullstack de gestión de usuarios tienes la entidad `User` con 12 campos (`id`, `email`, `name`, `role`, `passwordHash`, `createdAt`, …). Para la API necesitas además un tipo para crear usuarios (sin `id` ni `createdAt`), un tipo para actualizaciones parciales `PATCH`, un perfil público que nunca exponga `passwordHash` y una tabla de permisos indexada por rol.

El equipo anterior copió y pegó cuatro interfaces manuales casi idénticas. Cuando producto cambió `role` para añadir `'auditor'` y renombró `fullName` a `displayName`, dos interfaces se quedaron desactualizadas y el build no detectó la deriva hasta que falló la integración. En TypeScript profesional existe una **única fuente de verdad** (`User`), y todos los contratos derivados se construyen mediante **tipos utilitarios**, `keyof` y el operador **`satisfies`**.

## El concepto

TypeScript incluye un conjunto estándar de **tipos utilitarios** que transforman un tipo base en otros contratos sincronizados automáticamente:

- **`Pick<T, Keys>`:** construye un subtipo tomando **solo** las propiedades elegidas (por ejemplo, `type UserPreview = Pick<User, 'id' | 'name'>`).
- **`Omit<T, Keys>`:** toma todas las propiedades de `T` **excepto** las indicadas (ideal para DTOs de creación `type CreateUserInput = Omit<User, 'id' | 'createdAt' | 'passwordHash'>`).
- **`Partial<T>` y `Required<T>`:** vuelven todas las propiedades opcionales (típico de `PATCH` o filtros) u obligatorias (típico de configuración resuelta).
- **`Readonly<T>`:** marca todas las propiedades de primer nivel como solo lectura para prevenir mutaciones accidentales.
- **`Record<Keys, Value>`:** crea un diccionario exhaustivo cuyas claves pertenecen exactamente a `Keys` (por ejemplo, `Record<Role, string[]>` obliga a definir permisos para **todos** los roles sin olvidar ninguno).
- **`ReturnType<typeof fn>` y `Parameters<typeof fn>`:** derivan el tipo de retorno o de parámetros directamente desde una función existente sin duplicar firmas.
- **`Extract<U, V>` y `Exclude<U, V>`:** filtran miembros de uniones (por ejemplo, `type ActiveStatus = Exclude<Status, 'archived'>`).

A esta caja de herramientas se suma el operador **`satisfies`** (TypeScript 4.9+), que valida que un valor cumpla una forma (`Record<Role, string>`) **sin ensanchar** los tipos literales exactos que infirió el compilador.

## Ejemplo trabajado

Veamos cómo derivar todos los contratos de un servicio de usuarios desde una única interfaz `User` y validar un mapa de etiquetas con `satisfies`:

```ts
export type Role = 'admin' | 'editor' | 'viewer';

export interface User {
  readonly id: string;
  email: string;
  displayName: string;
  role: Role;
  passwordHash: string;
  createdAt: string;
}

// 1. Perfil público: imposible filtrar passwordHash por descuido
export type PublicUser = Omit<User, 'passwordHash'>;

// 2. Payload de alta: el servidor genera id y createdAt
export type CreateUserInput = Omit<User, 'id' | 'createdAt' | 'passwordHash'> & {
  password: string;
};

// 3. Payload PATCH: solo campos editables y todos opcionales
export type UpdateUserInput = Partial<Pick<User, 'displayName' | 'role'>>;

// 4. Tabla de configuración verificada con satisfies:
//    - Falla si falta un Role o hay una clave errónea
//    - Conserva los literales exactos ('Administrador', etc.) en lugar de ensanchar a string
export const ROLE_LABELS = {
  admin: 'Administrador',
  editor: 'Editor',
  viewer: 'Lector',
} as const satisfies Record<Role, string>;

// Tipo de ROLE_LABELS.admin es el literal 'Administrador' (no solo string)
```

Observa qué pasa el día que el equipo agrega `'auditor'` a `Role`: `ROLE_LABELS` deja de compilar inmediatamente avisando que falta la clave `auditor`, mientras `PublicUser`, `CreateUserInput` y `UpdateUserInput` se actualizan solos sin tocar una sola línea adicional.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
| --- | --- | --- |
| Duplicar interfaces a mano (`User`, `UserDTO`, `UserForm`) | Al renombrar un campo en `User`, el formulario sigue compilando con el nombre viejo | Deriva los contratos desde una sola entidad base con `Pick`, `Omit` y `Partial` |
| Usar `Omit<User, 'passwordHash'>` cuando solo necesitas 2 campos de 20 | Al añadir un campo sensible nuevo (`twoFactorSecret`) a `User`, se filtra automáticamente en `PublicUser` | Usa **`Pick`** (lista blanca) para salidas públicas de API y **`Omit`** solo cuando realmente quieres casi todo |
| Anotar `const labels: Record<Role, string> = { ... }` y perder los tipos literales | `labels.admin` se ensancha a `string` y pierde su valor específico | Usa `satisfies Record<Role, string>` (y `as const` si quieres literales inmutables) |
| Creer que `Readonly<T>` congela objetos anidados | Puedes mutar `user.billing.plan = 'pro'` sin aviso del compilador | `Readonly<T>` es superficial; marca como `readonly` los subobjetos o usa tipos recursivos si hace falta |
| Combinar `Partial<User>` directamente para un `PATCH` | Permite que el cliente intente modificar `id`, `createdAt` o `passwordHash` | Restringe primero con `Pick` los campos editables: `Partial<Pick<User, 'displayName' | 'role'>>` |

## Criterio profesional

Cuando diseñes respuestas públicas de API o modelos de vista, **prefiere listas blancas (`Pick`) sobre listas negras (`Omit`)**: si mañana alguien añade `ssn` o `refreshToken` a la entidad `User`, un `Pick<User, 'id' | 'displayName' | 'role'>` **jamás** filtrará el nuevo campo secreto por accidente, mientras que un `Omit` sí lo expondría silenciosamente.

Asimismo, evita crear cadenas ilegibles de cinco tipos utilitarios anidados (`Partial<Omit<Required<Pick<...>>>>`). Si una transformación deja de leerse en tres segundos, dale un nombre de dominio intermedio claro (`EditableUserFields`) o declara un contrato dedicado bien documentado. La legibilidad para el siguiente ingeniero siempre pesa más que el ingenio en tipos.

## Checklist

- [ ] Existe una única definición fuente de verdad por entidad y los DTOs se derivan en lugar de copiarse a mano.
- [ ] Usas `Pick` (lista blanca) para salidas públicas y `Partial<Pick<...>>` para payloads de actualización parcial.
- [ ] Usas `Record<UnionKeys, Value>` para garantizar exhaustividad en mapas de configuración o permisos.
- [ ] Aplicas `satisfies` cuando quieres validar un objeto contra un contrato sin perder la inferencia de sus literales.
- [ ] Recuerdas que `Partial` y `Readonly` son superficiales (primer nivel) y no validan datos en tiempo de ejecución.

:::callout[Idea clave]{type="key"}
Los tipos utilitarios (`Pick`, `Omit`, `Partial`, `Record`) y **`satisfies`** mantienen sincronizados tus DTOs y tablas de configuración desde una sola fuente de verdad, evitando deriva y fugas de campos.
:::
