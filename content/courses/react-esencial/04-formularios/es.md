---
title: Formularios y acciones
slug: formularios-y-acciones
objective: Construir un formulario con validación y estado de envío usando inputs controlados o acciones de formulario de React 19.
minutes: 45
---

## Dos formas de leer un formulario

**Input controlado:** el valor vive en el estado y React lo muestra. Úsalo cuando necesitas reaccionar a cada tecla (validar mientras se escribe, contar caracteres, filtrar una lista).

```jsx
const [email, setEmail] = useState('');
<input value={email} onChange={(e) => setEmail(e.target.value)} />
```

Si pones `value` sin `onChange`, el campo queda **bloqueado**: React siempre vuelve a mostrar el valor del estado.

**Input no controlado:** el navegador guarda el valor y tú lo lees al enviar con `FormData`. Es más simple cuando solo te interesa el resultado final.

```jsx
function handleSubmit(e) {
  e.preventDefault();                       // evita que la página se recargue
  const datos = new FormData(e.currentTarget);
  guardar(datos.get('email'));
}
<form onSubmit={handleSubmit}><input name="email" type="email" /></form>
```

## Acciones de formulario (React 19)

En React 19, `<form action={fn}>` acepta una **función**: React la llama con el `FormData`, sin `preventDefault`. Con **`useActionState`** obtienes el resultado de la última ejecución y si está en curso:

```jsx
async function suscribir(estadoAnterior, formData) {
  const email = String(formData.get('email') ?? '').trim();
  if (!email.includes('@')) return { error: 'Escribe un correo válido.' };
  await api.suscribir(email);
  return { ok: true };
}

function Boletin() {
  const [estado, accion, enviando] = useActionState(suscribir, {});
  return (
    <form action={accion}>
      <label htmlFor="email">Correo</label>
      <input id="email" name="email" type="email" aria-describedby="email-error" />
      {estado.error && <p id="email-error" role="alert">{estado.error}</p>}
      <button disabled={enviando}>{enviando ? 'Enviando…' : 'Suscribirme'}</button>
    </form>
  );
}
```

Desde un componente hijo del formulario, `useFormStatus()` (de `react-dom`) te dice si **ese** formulario se está enviando: útil para un botón reutilizable.

## Validar en los dos lados

La validación del navegador (`required`, `type="email"`, `minLength`) y la tuya en el cliente mejoran la experiencia, pero **cualquiera puede saltárselas**. La validación que protege tus datos es la del **servidor**, siempre.

## Errores accesibles

- Cada campo con su `<label>` (o `htmlFor` que apunte a su `id`).
- El mensaje de error enlazado con `aria-describedby` y anunciado con `role="alert"`.
- Al fallar, conserva lo que la persona escribió: volver a teclearlo todo es la causa número uno de abandono.

:::callout[Errores típicos]{type="warning"}
- `value` sin `onChange`: un campo que no deja escribir.
- Olvidar `preventDefault` con `onSubmit`: la página se recarga y pierdes el estado.
- Permitir doble envío: desactiva el botón mientras `enviando` es verdadero.
:::

En la práctica decidirás cómo construir y validar formularios reales. Las preguntas cambian en cada intento.
