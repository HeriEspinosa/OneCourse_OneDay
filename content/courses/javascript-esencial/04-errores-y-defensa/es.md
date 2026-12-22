---
title: Manejo defensivo de errores y entradas externas
slug: errores-y-defensa
objective: Validar entradas externas y capturar excepciones con try/catch devolviendo resultados seguros.
minutes: 50
---

## Situación real

Operas el servicio de recepción de webhooks de una plataforma de comercio electrónico que procesa notificaciones de tres pasarelas de pago distintas. Un viernes por la tarde, un proveedor despliega una actualización y empieza a enviar cuerpos truncados que no son JSON válido junto con eventos donde `amount` llega como texto (`"19.99"`) o como valor negativo (`-5`).

Tu consumidor llamaba directamente a `JSON.parse(body)` sin bloque `try/catch` y asumía que `data.amount` siempre era un número positivo. Una sola carga malformada lanzó un `SyntaxError` no capturado que tumbó el worker entero y detuvo la cola de pedidos durante cuarenta minutos. La solución profesional es tratar toda frontera externa como **no confiable** aplicando validación explícita y captura estructurada de errores.

## El concepto

En JavaScript, una **excepción** (`Error`, `SyntaxError`, `TypeError`, `RangeError`) interrumpe de golpe la ejecución normal y sube por la pila de llamadas hasta que un bloque `try / catch` la intercepta —o hasta que tumba el proceso si nadie la captura.

El manejo defensivo de errores en código de producción descansa en cuatro reglas claras:

1. **Aísla lo que puede lanzar con `try / catch / finally`:** operaciones como `JSON.parse`, `new URL(...)` o llamadas de red pueden fallar en tiempo de ejecución. Envuelve únicamente la operación riesgosa en `try`, gestiona el fallo en `catch (error)` y usa `finally` solo para liberar recursos (por ejemplo, apagar un indicador de carga o cerrar un descriptor).
2. **Distingue errores técnicos de errores de datos:** que `JSON.parse` falle significa sintaxis corrupta (`INVALID_JSON`), pero que `JSON.parse('null')` o `JSON.parse('{"id":""}')` tenga éxito **no** significa que el objeto cumpla tu contrato de negocio (`INVALID_PAYLOAD`).
3. **Valida tipo, nulidad y dominio en la frontera:** comprueba explícitamente `typeof data === 'object' && data !== null && !Array.isArray(data)`, que las cadenas requeridas existan y no estén vacías (`typeof data.id === 'string' && data.id.trim().length > 0`) y que los números sean finitos y válidos (`typeof data.amount === 'number' && Number.isFinite(data.amount) && data.amount > 0`).
4. **Devuelve resultados estructurados o lanza errores con contexto:** para validadores y parsers de frontera, devolver un objeto resultado `{ ok: true, ... }` o `{ ok: false, error: 'CODIGO' }` evita que el llamador olvide un `try/catch` y permite registrar exactamente qué falló. Cuando sí lances una excepción hacia arriba, crea siempre una instancia de `Error` (`throw new Error('...', { cause: err })`), nunca un string suelto.

## Ejemplo trabajado

Veamos cómo diseñar un parser defensivo de pedidos recibidos como JSON crudo desde un webhook externo:

```js
/**
 * Analiza y valida el JSON crudo de un pedido externo sin lanzar excepciones.
 * Devuelve { ok: true, id, amount } o { ok: false, error }.
 */
function parseOrderPayload(rawJson) {
  if (typeof rawJson !== 'string') {
    return { ok: false, error: 'INVALID_JSON' };
  }

  let parsed;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, error: 'INVALID_JSON' };
  }

  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    return { ok: false, error: 'INVALID_PAYLOAD' };
  }

  const { id, amount } = parsed;
  const validId = typeof id === 'string' && id.trim().length > 0;
  const validAmount =
    typeof amount === 'number' && Number.isFinite(amount) && amount > 0;

  if (!validId || !validAmount) {
    return { ok: false, error: 'INVALID_PAYLOAD' };
  }

  return { ok: true, id: id.trim(), amount };
}

parseOrderPayload('{"id":"ORD-1","amount":45.5}');
// { ok: true, id: 'ORD-1', amount: 45.5 }

parseOrderPayload('{bad json');
// { ok: false, error: 'INVALID_JSON' }

parseOrderPayload('{"id":"   ","amount":20}');
// { ok: false, error: 'INVALID_PAYLOAD' }

parseOrderPayload('null');
// { ok: false, error: 'INVALID_PAYLOAD' }
```

Observa por qué cada comprobación importa: en JavaScript, `typeof null === 'object'` y `typeof [] === 'object'`, así que omitir `parsed === null` o `Array.isArray(parsed)` haría que `const { id } = parsed` lanzara un `TypeError` al procesar `'null'`. Asimismo, `Number.isFinite(amount)` descarta tanto `NaN` como `Infinity`, que tienen `typeof === 'number'`.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
| --- | --- | --- |
| `catch (e) {}` vacío que traga el error en silencio | Los fallos desaparecen sin rastro y la app queda en estado inconsistente | Registra el error, devuélvelo en un resultado `{ ok: false, error }` o relánzalo con contexto |
| Comprobar solo `typeof x === 'object'` | Recibir `JSON.parse('null')` lanza `TypeError` en la siguiente línea | Verifica siempre `typeof x === 'object' && x !== null && !Array.isArray(x)` |
| Envolver 80 líneas en un único `try/catch` gigante | Un `TypeError` de tu propio código se confunde con un error de red o JSON | Acota el `try` estrictamente a las líneas que pueden lanzar la excepción esperada |
| Lanzar cadenas (`throw 'fallo'`) en lugar de `new Error('fallo')` | Se pierden el `stack` trace y el tipo de error en observabilidad | Lanza siempre instancias de `Error` (o subclases) usando `{ cause }` cuando encadenes fallos |
| Confiar en `typeof n === 'number'` sin `Number.isFinite(n)` | `NaN` o `Infinity` superan el chequeo y corrompen cálculos posteriores | Usa `typeof n === 'number' && Number.isFinite(n)` para toda entrada numérica |

## Criterio profesional

Valida los datos **una sola vez en las fronteras del sistema** (endpoints HTTP, webhooks, lectura de formularios, `localStorage`, variables de entorno). Una vez que un payload cruza esa frontera como dato válido y normalizado, las funciones internas de negocio no necesitan repetir `if (!x)` en cada línea.

Usa **resultados estructurados (`{ ok, data / error }`)** para fallos esperables de negocio o entrada de usuario (JSON malformado, cupón vencido, saldo insuficiente), y reserva **`throw new Error(...)`** para fallos realmente excepcionales o contratos rotos (base de datos caída, configuración faltante al arrancar). En producción, añade además `{ cause: originalError }` (ES2022+) al reenvolver excepciones para no perder jamás la causa raíz en los logs.

## Checklist

- [ ] Aíslas `JSON.parse` y otras operaciones falibles en un `try/catch` acotado, sin tragar errores en silencio.
- [ ] Verificas explícitamente `parsed !== null` y `!Array.isArray(parsed)` antes de desestructurar propiedades.
- [ ] Validaste cadenas con `.trim().length > 0` y números con `Number.isFinite(...)` y rango válido.
- [ ] Distingues errores de sintaxis (`INVALID_JSON`) de errores de contrato de datos (`INVALID_PAYLOAD`).
- [ ] Siempre lanzas objetos `Error` (nunca strings planos) cuando propagas fallos imprevistos.

:::callout[Idea clave]{type="key"}
Nunca confíes en los datos que cruzan la frontera de tu aplicación: encapsula el parseo con `try/catch`, valida estructura y tipos de forma explícita y devuelve fallos claros sin derribar el proceso.
:::
