---
title: Asincronía con promesas y async/await
slug: asincronia-promesas-async-await
objective: Predecir el orden de ejecución de código asíncrono y manejar errores de fetch con async/await y try/catch.
minutes: 45
---

## Por qué existe la asincronía

Pedir datos a una API, leer un archivo o esperar un temporizador lleva tiempo. JavaScript tiene **un solo hilo**: si se quedara esperando, la página se congelaría. Por eso esas operaciones son **asíncronas**: se inician, JavaScript sigue con lo demás y, cuando terminan, ejecuta lo que dejaste pendiente.

```js
console.log('1. pido los datos');
setTimeout(() => console.log('3. llegaron'), 0);
console.log('2. sigo trabajando');
```

Aunque el temporizador es de `0` ms, se imprime **1, 2, 3**: lo pendiente espera a que termine el código que se está ejecutando. Y entre lo pendiente hay prioridades: las continuaciones de promesas ya resueltas (`.then`, lo que sigue a un `await`) se atienden **antes** que los temporizadores.

## La promesa: un valor que llegará

Una **promesa** (`Promise`) representa un resultado futuro. Está **pendiente** y termina **cumplida** (con un valor) o **rechazada** (con un error). `fetch` devuelve una promesa con la respuesta HTTP.

## `async` / `await`: código que se lee de arriba abajo

Dentro de una función `async`, `await` pausa **esa función** (no la página) hasta que la promesa se resuelve:

```js
async function cargarPedidos() {
  const res = await fetch('/api/pedidos');
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return await res.json();
}
```

Una función `async` **siempre devuelve una promesa**: quien la llama también debe usar `await` (o `.then`).

## Errores: `try` / `catch`

Si una promesa se rechaza, `await` lanza el error y lo capturas como cualquier otro:

```js
try {
  const pedidos = await cargarPedidos();
  mostrar(pedidos);
} catch (error) {
  mostrarAviso('No pudimos cargar tus pedidos. Reintenta en unos segundos.');
}
```

:::callout[fetch no falla con un 404]{type="warning"}
`fetch` solo rechaza la promesa si **no hubo respuesta** (sin red, DNS, CORS). Un `404` o un `500` llegan como respuesta normal: comprueba siempre `res.ok` (verdadero para los códigos 200–299).
:::

## Varias peticiones a la vez

Dos `await` seguidos esperan **uno tras otro**. Si las peticiones no dependen entre sí, lánzalas juntas:

```js
const [cliente, pedidos] = await Promise.all([
  fetch('/api/cliente').then((r) => r.json()),
  fetch('/api/pedidos').then((r) => r.json()),
]);
```

`Promise.all` tarda lo que la más lenta y **se rechaza en cuanto una falla**. Si quieres el resultado de todas aunque alguna falle, usa `Promise.allSettled`.

:::callout[Errores típicos]{type="warning"}
- Olvidar `await`: obtienes una `Promise` en lugar de los datos.
- Usar `await` dentro de `forEach`: no espera. Usa `for...of` o `Promise.all` con `map`.
- No capturar errores: un rechazo sin `catch` aparece como «Uncaught (in promise)».
:::

En la práctica predecirás el orden de ejecución y elegirás la forma correcta de manejar peticiones y errores. Las preguntas cambian en cada intento.
