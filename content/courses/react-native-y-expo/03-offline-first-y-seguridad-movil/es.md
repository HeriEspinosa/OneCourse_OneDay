---
title: Offline-first y seguridad móvil (OWASP MASVS)
slug: offline-first-y-seguridad-movil
objective: Diseñar almacenamiento cifrado, colas de mutaciones offline idempotentes y controles alineados con OWASP MASVS v2.
minutes: 50
---

## Diseñar para redes intermitentes

En móvil, perder cobertura dentro de un ascensor, un túnel o al cambiar de Wi-Fi a 5G es el caso normal, no una excepción. Una app **offline-first** sirve las lecturas inmediatamente desde caché local y registra las escrituras del usuario en una **cola persistente de mutaciones** (*outbox*) antes de tocar la red.

Cada mutación encolada debe llevar una **`idempotencyKey`** (UUID generado al confirmar la intención del usuario). Si la petición se corta justo después de que el servidor la procesara y el cliente reintenta al recuperar señal, el backend reconoce la clave, evita duplicar el pedido o cobro y devuelve una respuesta equivalente a éxito (`already_applied`).

### Reintentos, *dead-letter* y conflictos

- **Errores transitorios** (sin red, *timeout*, HTTP `5xx` o `429`): reintenta con **backoff exponencial con tope** (`base * 2^(intentos - 1)` limitado a `maxBackoffMs`) y respeta `nextAttemptAtMs` para no saturar batería ni servidor.
- **Errores definitivos** (HTTP `400`/`422` de validación o superar `maxAttempts`): mueve la operación a una **cola de cuarentena (*dead-letter*)** y ofrece al usuario una acción clara para corregir o descartar.
- **Conflictos concurrentes**: *Last-Write-Wins* sirve para preferencias simples, pero en datos compartidos conviene usar control optimista con versión o `ETag` (`If-Match` → `409 Conflict`) o mutaciones por delta.

## Almacenamiento local: velocidad frente a confidencialidad

| Capa | Rendimiento | Cifrado y respaldo | Uso correcto |
|---|---|---|---|
| **`AsyncStorage`** | Asíncrono, serialización lenta | Texto plano en disco | Evitar para datos críticos o alto volumen |
| **`react-native-mmkv`** | Síncrono vía JSI/C++, altísimo throughput | Sin cifrar por defecto; admite `encryptionKey` | Caché de feeds, estado UI y cola offline (cifrado si guarda PII) |
| **`expo-secure-store` / Keychain** | Lento, límite práctico ~2 KB | **iOS Keychain** y **Android Keystore** (hardware cuando existe) | *Refresh tokens*, credenciales y la clave maestra de MMKV |

El **patrón híbrido** cumple rendimiento y seguridad a la vez: genera una clave criptográfica con `expo-crypto`, guárdala en `expo-secure-store` con `WHEN_PASSCODE_SET_THIS_DEVICE_ONLY` (para impedir copias en backups no cifrados) y pásala al inicializar `MMKV`. En apps financieras o de salud, vincula el desbloqueo del secreto a biometría del sistema (`requireAuthentication: true`).

```ts
// Patrón híbrido MASVS-STORAGE: clave en Keychain/Keystore + datos en MMKV cifrado
const key = await getOrCreateMasterKeyInSecureStore();
export const encryptedStorage = new MMKV({ id: 'offline-outbox', encryptionKey: key });
```

## Controles esenciales de OWASP MASVS v2

- **`MASVS-STORAGE`:** cero tokens ni PII en texto plano y **nunca** en variables `EXPO_PUBLIC_*`, ya que se incrustan legibles dentro del bundle JS/Hermes.
- **`MASVS-CRYPTO`:** delega aleatoriedad y cifrado en APIs nativas (`expo-crypto`), nunca en implementaciones caseras en JavaScript.
- **`MASVS-NETWORK`:** exige HTTPS/TLS estricto (ATS en iOS, Network Security Config en Android); reserva *certificate pinning* para perfiles de alto riesgo con rotación automatizada de pines.
- **`MASVS-PLATFORM` y `MASVS-RESILIENCE`:** valida esquema, dominio y parámetros de cada deep link antes de ejecutar acciones; usa detección de *root/jailbreak* como señal de defensa en profundidad, recordando que la autorización real siempre reside en el servidor.

## Antipatrones frecuentes

- ✗ **Guardar el *refresh token* en `AsyncStorage` o en MMKV sin cifrar**. ✓ Almacenarlo en `expo-secure-store` con rotación de tokens en el servidor.
- ✗ **Reintentar en bucle infinito un HTTP `422` o duplicar mutaciones al pulsar dos veces**. ✓ Deduplicar por `idempotencyKey` y separar errores reintentables de fatales.

:::callout[Cuidado con EXPO_PUBLIC_*]{type="warning"}
Cualquier variable `EXPO_PUBLIC_*` se compila en texto plano dentro del bundle entregado al dispositivo. Úsala solo para URLs públicas o claves diseñadas para clientes (como DSN de telemetría), jamás para secretos de API ni llaves privadas.
:::
