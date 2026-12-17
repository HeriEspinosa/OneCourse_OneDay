---
title: Efectos solo cuando hacen falta
slug: efectos-solo-cuando-hacen-falta
objective: Decidir cuándo usar useEffect para sincronizar con un sistema externo y cuándo sustituirlo por cálculo o eventos.
minutes: 40
---

## Para qué existe useEffect

`useEffect` sirve para **sincronizar** un componente con algo que está **fuera de React**: una conexión por WebSocket, un temporizador, una suscripción del navegador, un widget de terceros. Se ejecuta **después** de pintar y puede devolver una función de **limpieza**:

```jsx
useEffect(() => {
  const connection = createConnection(roomId);
  connection.connect();
  return () => connection.disconnect();
}, [roomId]);
```

El array de **dependencias** enumera todos los valores reactivos que usa el efecto. Cuando `roomId` cambia, React ejecuta la limpieza del efecto anterior y luego el nuevo. En desarrollo, `StrictMode` monta, desmonta y vuelve a montar a propósito: si algo se rompe, te faltaba la limpieza.

## Lo que NO es un efecto

La guía oficial *You Might Not Need an Effect* resume los errores más comunes:

| Situación | En vez de un efecto… |
|---|---|
| Un valor que se calcula de props o estado (total, lista filtrada) | Calcúlalo durante el render; si es caro, `useMemo` o el React Compiler |
| Algo que ocurre porque el usuario hizo clic o envió un formulario | Ponlo en el **manejador del evento** |
| Reiniciar el estado cuando cambia una prop (otro usuario) | Cambia la `key` del componente |
| Pedir datos al cargar la página | El framework (Server Components en Next.js) o una librería de datos con caché |

Un efecto que hace `setState` con algo derivable provoca un render extra y estados intermedios incorrectos.

## Carreras al pedir datos

Si aun así pides datos en un efecto, protege contra respuestas que llegan desordenadas:

```jsx
useEffect(() => {
  let ignore = false;
  fetchResults(query).then((r) => { if (!ignore) setResults(r); });
  return () => { ignore = true; };
}, [query]);
```

:::callout[React 19.2: useEffectEvent]{type="tip"}
Cuando un efecto necesita leer el último valor de algo **sin** volver a ejecutarse por él (por ejemplo, el tema visual al mostrar una notificación), `useEffectEvent` separa esa lógica no reactiva y evita silenciar el linter de dependencias.
:::

En la práctica clasificarás situaciones reales: efecto, cálculo o evento.
