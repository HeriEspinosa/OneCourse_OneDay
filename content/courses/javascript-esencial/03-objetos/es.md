---
title: Objetos, desestructuración y copias seguras
slug: objetos
objective: Modelar datos de negocio con objetos, desestructuración, copias seguras y opcionalidad en JavaScript.
minutes: 50
---

## Situación real

En una aplicación SaaS de gestión de clientes recibes un perfil JSON del backend con dirección, suscripción y preferencias anidadas. Dos fallos llegan a producción la misma tarde: primero, la pantalla de perfil se queda en blanco para cuentas recién registradas con `TypeError: Cannot read properties of undefined (reading 'city')` porque aún no tienen objeto `address`; segundo, al abrir el modal de edición y cancelar los cambios, el nombre del plan en la pantalla principal ya quedó modificado porque alguien escribió `const draft = account;` en lugar de copiar el objeto.

Ambos incidentes provienen de no dominar cómo funcionan las **referencias de objetos**, el acceso seguro y las copias en JavaScript.

## El concepto

Un **objeto** en JavaScript agrupa datos relacionados en pares clave-valor (`{ id: 'acc_42', plan: 'pro', seats: 5 }`). A diferencia de los tipos primitivos (`number`, `string`, `boolean`), que se copian por valor, **los objetos se manejan por referencia**: asignar `const b = a` no crea un objeto nuevo, sino un segundo alias que apunta exactamente a la misma dirección en memoria. Por eso, declarar `const user = { name: 'Ana' }` impide reasignar la variable `user = {}`, pero **no** congela sus propiedades internas.

JavaScript moderno (ES2020–ES2026) te da cinco herramientas esenciales para trabajar con objetos de forma limpia y segura:

1. **Desestructuración con valores por defecto y alias:** extrae solo las claves que necesitas sin repetir `user.` diez veces (`const { name, role = 'viewer', email: contactEmail } = user`).
2. **Encadenamiento opcional (`?.`) y fusión nula (`??`):** lee propiedades profundas sin lanzar `TypeError` si un nivel intermedio es `null` o `undefined`, y sustituye únicamente `null`/`undefined` (respetando `0`, `false` y `''`).
3. **Operador *spread* (`{ ...base, seats: 10 }`):** crea un **objeto nuevo** copiando sus propiedades de primer nivel y sobrescribiendo las que cambian.
4. **Copia superficial vs. copia profunda (`structuredClone`):** `{ ...obj }` y `Object.assign({}, obj)` realizan una **copia superficial (*shallow copy*)**: las propiedades anidadas (como `obj.address`) siguen compartiendo referencia. Cuando necesitas aislar también objetos anidados sin mutar el original, usa **`structuredClone(obj)`** (estándar nativo en navegadores y Node.js modernos) o propaga cada nivel afectado explícitamente.
5. **Introspección con `Object.keys`, `Object.values`, `Object.entries` y `Object.fromEntries`:** permiten transformar objetos usando métodos de arrays y reconstruirlos sin bucles frágiles.

## Ejemplo trabajado

Veamos cómo leer un perfil parcialmente incompleto y construir un borrador de edición totalmente aislado del estado original:

```js
const account = {
  id: 'acc_901',
  name: 'Norte Logística',
  seats: 0,
  billing: {
    plan: 'starter',
    city: 'Monterrey',
  },
};

// 1. Acceso seguro con ?. y ?? (seats = 0 se respeta, NO se reemplaza por 1)
const city = account.billing?.city ?? 'Sin ciudad';
const seats = account.seats ?? 1;              // 0
const vat = account.tax?.vatNumber ?? 'N/A';   // 'N/A' sin TypeError

// 2. Desestructuración con renombres y valores por defecto
const { name: companyName, currency = 'USD' } = account;

// 3. Actualización segura sin mutar account ni account.billing
const upgraded = {
  ...account,
  billing: {
    ...account.billing,
    plan: 'pro',
  },
};

console.log(account.billing.plan);   // 'starter' (intacto)
console.log(upgraded.billing.plan);  // 'pro'

// 4. Alternativa para clonar árboles anidados completos en un borrador editable
const draft = structuredClone(account);
draft.billing.city = 'Guadalajara';
console.log(account.billing.city);   // 'Monterrey' (totalmente aislado)
```

Fíjate en la diferencia entre `account.seats || 1` (que devolvería `1` por error porque `0` es *falsy*) y `account.seats ?? 1` (que conserva `0` porque solo actúa sobre `null` o `undefined`). Y observa cómo clonar también `billing` dentro de `upgraded` evita la fuga silenciosa de una copia superficial.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
| --- | --- | --- |
| Asumir que `const copy = user` duplica el objeto | Editar `copy.plan` cambia también `user.plan` en otra vista | Crea un nuevo objeto con `{ ...user }` (o `structuredClone(user)` si hay anidación) |
| Creer que `{ ...user }` aísla objetos anidados (`user.billing`) | Cambiar `copy.billing.city` muta el objeto original | Clona el subobjeto (`billing: { ...user.billing }`) o utiliza `structuredClone(user)` |
| Usar `\|\|` en vez de `??` para valores por defecto | Cantidades `0`, flags `false` o textos `''` válidos son sobrescritos | Usa siempre `??` cuando solo quieras cubrir `null` y `undefined` |
| Leer `user.address.city` sin comprobar si `address` existe | `TypeError: Cannot read properties of undefined` en cuentas nuevas | Usa encadenamiento opcional `user.address?.city ?? 'N/A'` |
| Pensar que `const obj = {}` impide modificar sus propiedades | Un test de inmutabilidad falla porque alguien mutó `obj.total` | `const` bloquea reasignar la variable; usa `Object.freeze` o patrones inmutables para proteger datos |

## Criterio profesional

Cuando recibas un objeto en una función, **trátalo como solo lectura**: devuelve un objeto nuevo en lugar de modificar el parámetro recibido. Evita también abusar de `structuredClone` dentro de bucles intensivos; si solo cambia una ruta conocida (`billing.plan`), el *spread* selectivo de los niveles afectados es mucho más rápido y explícito.

Para transformar dinámicamente claves de un objeto (por ejemplo, aplicar un descuento a un diccionario de precios `{ a: 10, b: 20 }`), combina `Object.entries(prices)` con `.map(...)` y reconstruye con `Object.fromEntries(...)`: evita `for...in`, que recorre propiedades heredadas del prototipo salvo que filtres manualmente con `Object.hasOwn`.

## Checklist

- [ ] Distingues copiar una referencia (`const b = a`) de crear un objeto nuevo (`{ ...a }` o `structuredClone`).
- [ ] Clonas explícitamente los niveles anidados al actualizar propiedades profundas.
- [ ] Usas `?.` y `??` para leer datos opcionales sin perder `0`, `false` ni cadenas vacías.
- [ ] Extraes propiedades con desestructuración y valores por defecto claros en lugar de accesos repetitivos.
- [ ] Usas `Object.keys`, `Object.values`, `Object.entries` y `Object.hasOwn` en lugar de `for...in` sin filtro.

:::callout[Idea clave]{type="key"}
En JavaScript los objetos se pasan **por referencia**: protege tus datos leyendo con `?.` y `??`, extrayendo con desestructuración y copiando explícitamente cada nivel que vayas a modificar.
:::
