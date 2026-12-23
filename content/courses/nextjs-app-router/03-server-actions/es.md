---
title: Server Actions seguras
slug: server-actions-seguras
objective: Proteger cada Server Action con autenticación, autorización y validación Zod, y revalidar la caché tras la mutación.
minutes: 50
---

## Situación real

Un SaaS de gestión de proyectos sufrió dos incidentes en un mes. En el primero, un usuario borró el proyecto de otro cliente enviando a mano la petición de la acción `deleteProject` con un identificador ajeno; el botón de borrar estaba oculto, pero la función no comprobaba nada. En el segundo, alguien añadió `role=admin` al formulario de perfil y la base de datos lo guardó. Te piden definir el estándar con el que el equipo escribirá y revisará cada Server Action.

## El concepto

**Qué es una Server Action.** Es una función asíncrona marcada con `'use server'` que el cliente invoca como si fuera local. Next.js la expone mediante una petición **POST** a un punto de entrada que genera el framework. El formulario funciona incluso antes de que cargue JavaScript, lo que se llama mejora progresiva:

```tsx
'use server';
import { z } from 'zod';
import { updateTag } from 'next/cache';
import { redirect } from 'next/navigation';

const ProfileSchema = z.object({
  name: z.string().trim().min(2).max(80),
  bio: z.string().max(300).optional(),
});

export async function updateProfile(_prev: unknown, formData: FormData) {
  const session = await auth();
  if (!session) return { message: 'Inicia sesión para continuar' };

  const parsed = ProfileSchema.safeParse({
    name: formData.get('name'),
    bio: formData.get('bio') ?? undefined,
  });
  if (!parsed.success) return { errors: z.flattenError(parsed.error).fieldErrors };

  await db.user.update({ where: { id: session.userId }, data: parsed.data });
  updateTag(`profile:${session.userId}`);
  redirect('/profile');
}
```

**Es un endpoint público.** La documentación de Next.js lo advierte: cualquiera puede invocar una Server Action con un POST directo, no solo desde tu interfaz. Ocultar un botón, desactivar un campo o confiar en atributos HTML como `required` no protege nada. Por eso cada acción cumple **cuatro reglas**:

1. **Autenticar dentro de la acción.** Obtén la sesión en la propia función, no solo en la página o en `proxy.ts`.
2. **Autorizar el recurso concreto.** Estar autenticado no basta: comprueba que *este* usuario puede tocar *este* proyecto. Si no, tienes un IDOR, una forma de control de acceso roto, que es la categoría A01 del OWASP Top 10:2025.
3. **Validar con un esquema.** `FormData` llega del cliente y se puede manipular. Usa `safeParse` con campos explícitos y nunca pases `Object.fromEntries(formData)` a la base de datos, porque eso permite la asignación masiva.
4. **Revalidar y responder.** Tras mutar, llama a `updateTag` para que el usuario vea su cambio y termina con `redirect` o un estado de éxito.

**Lo que devuelves también viaja.** El valor de retorno llega al navegador. Devuelve solo lo que la interfaz necesita, como un identificador o un mensaje, nunca el registro completo con notas internas o identificadores de proveedores de pago.

**Errores útiles y estado pendiente.** Con `useActionState` en un Client Component, la acción devuelve los errores por campo y el formulario los muestra junto a cada input, enlazados con `aria-describedby` para lectores de pantalla. El estado `pending` desactiva el botón mientras se envía.

**Evitar duplicados.** Desactivar el botón mejora la experiencia, pero no impide que una petición se repita. Para operaciones sensibles, como cobros, la defensa está en el servidor: una clave de idempotencia o una restricción única en la base de datos.

## Ejemplo trabajado

**Paso 1. Autorizar.** `deleteProject` obtiene la sesión y busca el proyecto con `where: { id, ownerId: session.userId }`. Si no lo encuentra, responde «no encontrado» sin revelar si existe.

**Paso 2. Validar.** `updateProfile` define un esquema con `name` y `bio`. El campo `role` no está en el esquema, así que se descarta aunque alguien lo envíe.

**Paso 3. Devolver lo mínimo.** `createInvoice` devuelve `{ id, number }` en lugar del registro completo.

**Paso 4. Revalidar.** Tras renombrar un proyecto se llama a `updateTag('project:' + id)` y se redirige al tablero, que muestra el nombre nuevo al instante.

**Paso 5. Blindar con pruebas.** Cada acción tiene una prueba que la invoca con otro usuario y espera un rechazo. En la revisión de código, ninguna acción se aprueba sin las cuatro reglas.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Confiar en que el botón está oculto | La acción no lee la sesión | Autenticar y autorizar dentro de la acción |
| Comprobar la sesión pero no el recurso | Cualquier usuario puede editar recursos ajenos | Filtrar por propietario o permiso |
| `Object.fromEntries(formData)` directo a la base de datos | Campos inesperados guardados | Esquema Zod con campos explícitos |
| Devolver el registro completo | Datos internos visibles en la red | Devolver solo lo necesario |
| Devolver la traza del error al cliente | Detalles internos expuestos | Mensaje genérico y registro en el servidor |
| Evitar duplicados solo en el cliente | Cobros dobles al reintentar | Idempotencia en el servidor |

## Criterio profesional

- **Trata cada acción como un endpoint público.** Quien conozca el identificador de la acción puede llamarla.
- **La autorización vive junto a los datos.** Una capa de acceso a datos que siempre filtra por usuario evita olvidos.
- **Valida en el servidor; el cliente solo ayuda.** Los atributos HTML mejoran la experiencia, no la seguridad.
- **Revisa con una lista.** Las cuatro reglas son la lista de comprobación de cada revisión de código.

## Checklist

- [ ] Cada acción obtiene la sesión por sí misma.
- [ ] Cada acción comprueba el permiso sobre el recurso concreto.
- [ ] Los datos se validan con un esquema de campos explícitos.
- [ ] La acción devuelve solo lo que la interfaz necesita.
- [ ] Tras mutar, se invalidan las etiquetas afectadas.
- [ ] Las operaciones sensibles son idempotentes en el servidor.

:::callout[Idea clave]{type="key"}
Una Server Action es un endpoint público con otra sintaxis. Autentica, autoriza el recurso concreto, valida con un esquema y revalida tras mutar, devolviendo solo lo que la interfaz necesita.
:::
