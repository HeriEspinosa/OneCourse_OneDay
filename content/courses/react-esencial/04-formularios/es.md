---
title: Formularios y acciones
slug: formularios-y-acciones
objective: Construir un formulario con validación y estado de envío usando inputs controlados o acciones de formulario de React 19.
minutes: 50
---

## Situación real

El formulario de alta de una plataforma de cursos pierde un 40 % de los usuarios. Las grabaciones de sesión muestran lo que pasa: al fallar la validación, el formulario se vacía y hay que escribirlo todo otra vez; el botón permite enviar dos veces y se crean cuentas duplicadas; los mensajes de error aparecen en rojo, pero un lector de pantalla no los anuncia; y alguien desactivó la validación del navegador y la API aceptó correos vacíos. Te piden rehacerlo bien.

## El concepto

**Dos formas de leer un formulario.**

- **Input controlado:** el valor vive en el estado y React lo muestra. Úsalo cuando necesitas reaccionar a cada tecla: validar mientras se escribe, contar caracteres o filtrar una lista. Si pones `value` sin `onChange`, el campo queda bloqueado.
- **Input no controlado:** el navegador guarda el valor y lo lees al enviar con `FormData`. Es más simple cuando solo te interesa el resultado final.

```jsx
function handleSubmit(e) {
  e.preventDefault();                       // evita que la página se recargue
  const datos = new FormData(e.currentTarget);
  guardar(datos.get('email'));
}
```

**Acciones de formulario (React 19).** `<form action={fn}>` acepta una **función**: React la llama con el `FormData`, sin `preventDefault`. Con **`useActionState`** obtienes el resultado de la última ejecución y si está en curso:

```jsx
async function suscribir(estadoAnterior, formData) {
  const email = String(formData.get('email') ?? '').trim();
  if (!email.includes('@')) return { error: 'Escribe un correo válido.', email };
  await api.suscribir(email);
  return { ok: true };
}

function Boletin() {
  const [estado, accion, enviando] = useActionState(suscribir, {});
  return (
    <form action={accion}>
      <label htmlFor="email">Correo</label>
      <input id="email" name="email" type="email" defaultValue={estado.email}
             aria-invalid={Boolean(estado.error)} aria-describedby="email-error" />
      {estado.error && <p id="email-error" role="alert">{estado.error}</p>}
      <button disabled={enviando}>{enviando ? 'Enviando…' : 'Suscribirme'}</button>
    </form>
  );
}
```

Desde un componente hijo, `useFormStatus()` (de `react-dom`) indica si **ese** formulario se está enviando, lo que permite un botón reutilizable. `useOptimistic` muestra el resultado esperado mientras la petición termina y lo revierte si falla.

**Validar en los dos lados.** La validación del navegador (`required`, `type="email"`, `minLength`) y la tuya en el cliente mejoran la experiencia, pero cualquiera puede saltárselas. La validación que protege los datos es la del **servidor**, siempre. Un esquema compartido, por ejemplo con Zod, evita que ambas reglas diverjan.

**Errores accesibles.** Cada campo con su `<label>`. El mensaje enlazado con `aria-describedby`, el campo marcado con `aria-invalid` y el aviso anunciado con `role="alert"`. Al fallar, se conserva lo escrito y el foco va al primer campo con error.

**Seguridad y datos sensibles.** Una acción de servidor es un punto de entrada público: comprueba la sesión y los permisos dentro de la propia acción, no solo en la página que muestra el formulario. Usa `autocomplete` correcto (`email`, `new-password`, `one-time-code`) para que el navegador y los gestores de contraseñas ayuden a la persona, y no guardes contraseñas ni datos de tarjeta en el estado más tiempo del imprescindible. Limita la frecuencia de envíos en el servidor para frenar el abuso automatizado.

## Ejemplo trabajado

**Paso 1. Elegir el modelo.** El alta solo necesita el resultado final, así que se usan campos no controlados con una acción y `useActionState`. El campo de contraseña es controlado, porque muestra en directo los requisitos que se cumplen.

**Paso 2. Validar en la acción.** La acción comprueba los datos con el mismo esquema que usa la API. Si fallan, devuelve los errores **y** los valores enviados, que vuelven a los campos con `defaultValue`.

**Paso 3. Evitar el doble envío.** El botón se desactiva mientras `enviando` es verdadero, y además la API rechaza un segundo alta con el mismo correo.

**Paso 4. Accesibilidad.** Cada error se enlaza a su campo, se anuncia y el foco salta al primero. Con lector de pantalla, el formulario por fin se puede completar.

**Paso 5. Medir.** Dos semanas después, el abandono del alta baja del 40 % al 22 % y desaparecen las cuentas duplicadas.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| `value` sin `onChange` | Un campo que no deja escribir | Añadir `onChange` o usar `defaultValue` |
| Olvidar `preventDefault` con `onSubmit` | La página se recarga y se pierde el estado | `preventDefault` o una acción de formulario |
| Vaciar el formulario al fallar | Usuarios que abandonan | Devolver y restaurar los valores enviados |
| Permitir el doble envío | Registros duplicados | Desactivar el botón y validar en el servidor |
| Errores solo visuales | Lectores de pantalla que no los anuncian | `aria-describedby`, `aria-invalid` y `role="alert"` |
| Confiar en la validación del cliente | Datos inválidos en la base de datos | Validar siempre en el servidor |

## Criterio profesional

- **No controlado por defecto, controlado cuando reaccionas a cada tecla.** Menos estado, menos renders.
- **Una sola fuente de reglas.** El mismo esquema valida en cliente y servidor.
- **Respeta el trabajo de la persona.** Nunca borres lo que escribió por un error.
- **La accesibilidad es parte del formulario, no un extra.** Un error que no se anuncia es un error que no existe para algunas personas.

## Checklist

- [ ] Elegí entre campos controlados y no controlados por una razón.
- [ ] La validación del servidor es la definitiva.
- [ ] Al fallar, conservo los valores y enfoco el primer error.
- [ ] El botón no permite doble envío.
- [ ] Cada campo tiene `label` y los errores están enlazados y se anuncian.
- [ ] Uso acciones y `useActionState` para el estado de envío.

:::callout[Idea clave]{type="key"}
Un buen formulario en React 19 lee los datos con acciones o campos controlados según la necesidad, valida siempre en el servidor, conserva lo escrito al fallar, evita el doble envío y anuncia los errores de forma accesible.
:::
