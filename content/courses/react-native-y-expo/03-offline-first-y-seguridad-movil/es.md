---
title: Offline-first y seguridad móvil (OWASP MASVS)
slug: offline-first-y-seguridad-movil
objective: Implementar una cola de mutaciones offline idempotente, con backoff exponencial y cuarentena, guardada en almacenamiento local cifrado.
minutes: 55
---

## Situación real

Eres desarrollador móvil en una empresa de mantenimiento industrial con 1 200 técnicos de campo. Los técnicos cierran órdenes de trabajo desde sótanos, aparcamientos subterráneos y naves sin cobertura. El mes pasado ocurrieron dos incidentes: **37 órdenes se facturaron dos veces** porque la app reintentó peticiones que el servidor ya había procesado, y una auditoría encontró el *refresh token* de los técnicos en texto plano dentro del almacenamiento de la app. Dirección te pide que la app funcione sin red, que nunca duplique una operación y que pase la próxima auditoría de seguridad basada en **OWASP MASVS**.

## El concepto

Una app **offline-first** asume que la red es intermitente y diseña para ello:

1. **Las lecturas** salen de una caché local de inmediato y se refrescan cuando hay red.
2. **Las escrituras** no van directas a la API: se guardan en una **cola persistente de mutaciones** (*outbox*) y se envían cuando hay conectividad.
3. **Cada mutación lleva una `idempotencyKey`**, un UUID generado cuando la persona confirma la acción. Si la conexión se corta justo después de que el servidor procesara la petición, el reintento llega con la misma clave y el servidor responde `already_applied` en lugar de repetir el cobro.

Al sincronizar, cada respuesta se clasifica:

| Respuesta | Tipo | Acción |
|---|---|---|
| Sin red, *timeout*, HTTP `5xx` o `429` | Transitoria | Reintentar con **backoff exponencial con tope** |
| HTTP `400` o `422` de validación | Definitiva | Mover a **cuarentena** (*dead-letter*) y pedir corrección a la persona |
| Se agotan los intentos máximos | Definitiva | Cuarentena con motivo `max_attempts_exceeded` |
| `200` o `already_applied` | Éxito | Sacar de la cola |

El backoff se calcula como `min(base × 2^(intentos − 1), máximo)`. Con base de 2 s y máximo de 60 s, los reintentos esperan 2, 4, 8, 16, 32 y 60 s: la app no agota batería ni satura el servidor cuando toda la flota recupera cobertura a la vez.

La segunda mitad del concepto es **dónde** vive esa cola. MASVS-STORAGE exige que ningún dato sensible quede en texto plano en el dispositivo:

| Capa | Rendimiento | Protección | Uso correcto |
|---|---|---|---|
| `AsyncStorage` | Asíncrono y lento con volumen | Texto plano | Preferencias no sensibles |
| `react-native-mmkv` v4 | Síncrono vía JSI, muy rápido | Cifrado opcional con `encryptionKey` | Caché, estado de UI y la cola offline (cifrada si contiene datos personales) |
| `expo-secure-store` | Lento, para valores pequeños | Keychain de iOS y Keystore de Android | Tokens y la clave maestra de MMKV |

## Ejemplo trabajado

**Paso 1. Abrir la cola en almacenamiento cifrado.** La clave de cifrado se genera una vez con aleatoriedad del sistema y se guarda en el Keychain o Keystore; MMKV solo la recibe en memoria:

```ts
import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import { createMMKV } from 'react-native-mmkv';

const KEY_NAME = 'outbox-encryption-key';

async function getOrCreateStorageKey(): Promise<string> {
  const existing = await SecureStore.getItemAsync(KEY_NAME);
  if (existing) return existing;
  const bytes = Crypto.getRandomBytes(16);
  const key = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  await SecureStore.setItemAsync(KEY_NAME, key, {
    keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
  });
  return key;
}

export async function openOutbox() {
  const encryptionKey = await getOrCreateStorageKey();
  return createMMKV({ id: 'offline-outbox', encryptionKey, encryptionType: 'AES-256' });
}
```

En la versión 4 de `react-native-mmkv`, la instancia se crea con `createMMKV()` (ya no con `new MMKV()`) y el borrado de claves se llama `remove()`.

**Paso 2. Encolar con clave de idempotencia.** Cuando el técnico pulsa «Cerrar orden», la app guarda `{ idempotencyKey: Crypto.randomUUID(), type: 'close_order', payload, attempts: 0, nextAttemptAtMs: ahora }` y muestra la orden como «pendiente de sincronizar».

**Paso 3. Sincronizar al recuperar red.** Un listener de conectividad dispara `flush`. Para cada elemento vencido se envía la petición con la cabecera `Idempotency-Key`, se clasifica la respuesta y se recalcula la cola: los éxitos salen, los definitivos van a cuarentena y los transitorios reciben su siguiente `nextAttemptAtMs`. Es la lógica que implementarás en la práctica como función pura.

**Paso 4. Cerrar el ciclo en el servidor.** La API guarda cada `idempotencyKey` procesada durante al menos 24 horas junto con su respuesta, y devuelve esa misma respuesta si la clave se repite.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Generar la `idempotencyKey` en cada reintento | Duplicados en el servidor pese a «tener idempotencia» | Generarla una vez, al confirmar la acción, y persistirla con la mutación |
| Reintentar un `422` en bucle | Elementos que nunca salen de la cola y consumo de batería | Clasificar errores definitivos y moverlos a cuarentena con un motivo visible |
| Guardar el *refresh token* en `AsyncStorage` o MMKV sin cifrar | Una copia de seguridad o un dispositivo con root expone el token | Guardarlo en `expo-secure-store` y rotarlo en el servidor |
| Poner secretos en variables `EXPO_PUBLIC_*` | El valor aparece al inspeccionar el bundle | Esas variables son públicas: los secretos se quedan en el servidor |
| Implementar cifrado propio en JavaScript | Algoritmos caseros, claves derivadas de constantes | Usar APIs nativas (`expo-crypto`, Keychain y Keystore) |
| Reintentar toda la flota al mismo ritmo | Picos de tráfico cada 2, 4 y 8 s tras una caída | Añadir *jitter* aleatorio al backoff en producción |

## Criterio profesional

- **No toda app necesita ser offline-first.** Si la app solo consulta datos en tiempo real (cotizaciones, por ejemplo), basta con caché de lectura y mensajes claros de «sin conexión». La cola de mutaciones compensa cuando perder o duplicar una escritura cuesta dinero o confianza.
- **Conflictos.** *Last-write-wins* sirve para preferencias personales. En datos compartidos (una orden que editan técnico y supervisor) usa control de versión optimista (`If-Match` con `ETag` y respuesta `409`) o mutaciones por diferencia.
- **Accesibilidad de la clave.** `AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY` permite sincronizar en segundo plano tras el primer desbloqueo; `WHEN_PASSCODE_SET_THIS_DEVICE_ONLY` con `requireAuthentication` protege más, pero el secreto desaparece si la persona quita el código del dispositivo. Elige según el valor del dato.
- **MASVS es una lista de comprobación, no un producto.** Cubre almacenamiento, criptografía, autenticación, red (TLS estricto; *pinning* solo con rotación automatizada), plataforma (validar deep links) y resiliencia. La detección de root o jailbreak es una señal más; la autorización real vive en el servidor.

## Checklist

- [ ] Cada mutación se guarda con su `idempotencyKey` antes de tocar la red.
- [ ] El servidor deduplica por esa clave y devuelve la respuesta original al repetirla.
- [ ] Los errores transitorios usan backoff con tope y los definitivos van a cuarentena visible.
- [ ] La cola y la caché con datos personales están cifradas, y la clave vive en Keychain o Keystore.
- [ ] Ningún token ni secreto aparece en `AsyncStorage`, en MMKV sin cifrar o en `EXPO_PUBLIC_*`.
- [ ] Revisé los controles de MASVS-STORAGE, CRYPTO, NETWORK y PLATFORM antes de la auditoría.

:::callout[Idea clave]{type="key"}
Sin red, la app guarda la intención y no el efecto: cada escritura viaja con su clave de idempotencia, se reintenta con backoff solo si el error es transitorio y descansa cifrada en el dispositivo mientras espera.
:::
