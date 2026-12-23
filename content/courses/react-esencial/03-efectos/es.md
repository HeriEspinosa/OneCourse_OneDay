---
title: Efectos solo cuando hacen falta
slug: efectos-solo-cuando-hacen-falta
objective: Decidir cuándo usar useEffect para sincronizar con un sistema externo y cuándo sustituirlo por cálculo o eventos.
minutes: 50
---

## Situación real

El panel de una aplicación de reservas tarda en responder y a veces muestra datos de otro hotel. Al revisar el código encuentras once `useEffect` en un solo componente: uno recalcula el precio total cada vez que cambian las noches, otro envía la reserva cuando una bandera pasa a `true`, otro copia una prop al estado y otro pide datos sin protegerse contra respuestas desordenadas. Cada efecto provoca un render extra y algunos se encadenan. Te piden dejar solo los efectos necesarios.

## El concepto

**Para qué existe `useEffect`.** Sirve para **sincronizar** un componente con algo que está **fuera de React**: una conexión por WebSocket, un temporizador, una suscripción del navegador, un widget de terceros o la analítica de una página. Se ejecuta **después** de pintar y puede devolver una función de **limpieza**:

```jsx
useEffect(() => {
  const connection = createConnection(roomId);
  connection.connect();
  return () => connection.disconnect();
}, [roomId]);
```

El array de **dependencias** enumera todos los valores reactivos que usa el efecto. Cuando `roomId` cambia, React ejecuta la limpieza del efecto anterior y después el nuevo. En desarrollo, `StrictMode` monta, desmonta y vuelve a montar a propósito: si algo se rompe, te faltaba la limpieza. El linter de hooks avisa de las dependencias que faltan, y silenciarlo casi siempre esconde un error.

**Lo que no es un efecto.** La guía oficial *You Might Not Need an Effect* resume los casos más comunes:

| Situación | En lugar de un efecto… |
|---|---|
| Un valor que se calcula de props o estado | Calcularlo durante el render; el React Compiler memoriza si es caro |
| Algo que ocurre porque el usuario hizo clic o envió un formulario | Ponerlo en el **manejador del evento** |
| Reiniciar el estado cuando cambia una prop | Cambiar la `key` del componente |
| Pedir datos al cargar la página | Server Components o una librería de datos con caché |
| Avisar al padre de un cambio | Llamar a su función en el mismo evento |

Un efecto que hace `setState` con algo derivable provoca un render extra y muestra un estado intermedio incorrecto durante un instante.

**Carreras al pedir datos.** Si aun así pides datos en un efecto, protégete contra respuestas que llegan desordenadas:

```jsx
useEffect(() => {
  let ignore = false;
  fetchResults(query).then((r) => { if (!ignore) setResults(r); });
  return () => { ignore = true; };
}, [query]);
```

Una alternativa es `AbortController`, que además cancela la petición en curso.

**`useEffectEvent` (React 19.2).** Cuando un efecto necesita leer el último valor de algo **sin** volver a ejecutarse por él, como el tema visual al mostrar una notificación, `useEffectEvent` separa esa lógica no reactiva sin engañar al linter de dependencias.

## Ejemplo trabajado

**Paso 1. El total de la reserva.** El efecto que hacía `setTotal(noches * precio)` se elimina: `const total = noches * precio` durante el render. Un render menos y nunca queda desactualizado.

**Paso 2. Enviar la reserva.** El efecto que observaba `submitted === true` pasa al manejador `handleSubmit`. Ahora la petición ocurre una vez, por la acción del usuario, y no se repite si el componente se vuelve a montar.

**Paso 3. Cambiar de hotel.** El efecto que reiniciaba el formulario cuando cambiaba `hotelId` se sustituye por `<BookingForm key={hotelId} />`: React crea un formulario nuevo con su estado limpio.

**Paso 4. Datos del hotel.** La petición se mueve a la librería de datos del proyecto, que gestiona caché y carreras. Al cambiar rápido de hotel ya no aparecen los datos del anterior.

**Paso 5. Los efectos que quedan.** Solo dos: la suscripción al canal de disponibilidad en tiempo real, con su limpieza, y el registro de analítica al mostrar la página. De once efectos a dos.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Efecto para calcular datos derivados | Render extra y valores un instante desfasados | Calcular durante el render |
| Lógica de eventos en efectos | Acciones que se repiten al volver a montar | Moverla al manejador del evento |
| Dependencias que faltan | Valores antiguos dentro del efecto | Declarar todas o usar `useEffectEvent` |
| Sin limpieza | Conexiones duplicadas en desarrollo | Devolver la función de limpieza |
| Peticiones sin protección | Datos de una búsqueda anterior | Bandera `ignore`, `AbortController` o librería de datos |
| Efectos encadenados | Cascadas de renders difíciles de seguir | Calcular todo en el evento o en el render |

## Criterio profesional

- **Pregunta primero si hay un sistema externo.** Si no lo hay, probablemente no necesitas un efecto.
- **Eventos para lo que causa el usuario.** Los efectos son para sincronizar, no para reaccionar a clics.
- **No silencies el linter de dependencias.** Si molesta, el diseño del efecto suele estar mal.
- **Deja los datos remotos al framework o a una librería.** Caché, carreras y estados de carga ya están resueltos.

## Checklist

- [ ] Cada efecto sincroniza con un sistema externo identificable.
- [ ] Todos los efectos con suscripciones tienen limpieza.
- [ ] Las dependencias están completas y el linter no está silenciado.
- [ ] Los datos derivados se calculan durante el render.
- [ ] La lógica de las acciones del usuario está en los manejadores.
- [ ] Las peticiones están protegidas contra carreras o las gestiona una librería.

:::callout[Idea clave]{type="key"}
`useEffect` sirve para sincronizar con sistemas externos a React, con su limpieza y sus dependencias completas. Lo que se puede calcular se calcula en el render, y lo que causa el usuario va en el manejador del evento.
:::
