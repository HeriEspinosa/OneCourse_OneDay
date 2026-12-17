---
title: Server Actions seguras
slug: server-actions-seguras
objective: Proteger cada Server Action con autenticación, autorización y validación Zod, y revalidar la caché tras la mutación.
minutes: 45
---

## Una función del servidor que se llama desde un formulario

Una **Server Action** es una función asíncrona marcada con `'use server'` que el cliente invoca como si fuera local. Next.js la expone mediante una petición **POST**: el formulario funciona incluso antes de que cargue JavaScript (mejora progresiva).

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
  if (!session) throw new Error('Unauthorized');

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

## Las cuatro reglas

1. **Autentica dentro de la acción.** La documentación de Next.js lo advierte: las Server Functions son alcanzables con un POST directo, no solo desde tu interfaz. Ocultar un botón no protege nada.
2. **Autoriza el recurso concreto.** Estar autenticado no basta: comprueba que *este* usuario puede tocar *este* proyecto. Si no, tienes un IDOR (control de acceso roto, A01 del OWASP Top 10:2025).
3. **Valida con un esquema.** `FormData` llega del cliente y se puede manipular. Usa `safeParse` con campos explícitos; nunca pases `Object.fromEntries(formData)` directamente a la base de datos (asignación masiva: alguien añade `role=admin`).
4. **Revalida y redirige.** Tras mutar, `updateTag` para que el usuario vea su cambio y `redirect` o un estado de éxito.

## Errores útiles para el formulario

Con `useActionState` en un Client Component, la acción devuelve los errores por campo y el formulario los muestra junto a cada input, con `aria-describedby` para lectores de pantalla. El estado `pending` permite desactivar el botón mientras se envía.

:::callout[Lo que devuelves también se ve]{type="warning"}
El valor que retorna una Server Action viaja al navegador. No devuelvas el registro completo de la base de datos si incluye campos internos; devuelve solo lo que la interfaz necesita.
:::
