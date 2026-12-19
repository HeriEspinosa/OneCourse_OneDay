---
title: Passkeys y modernización con NIST SP 800-63B-4
slug: passkeys-y-nist-800-63b
objective: Evaluar y modernizar una política de autenticación con Passkeys y NIST SP 800-63B-4 para eliminar controles obsoletos frente a phishing.
minutes: 45
---

## Qué cambió con NIST SP 800-63B-4 (julio de 2025)

La edición final de **NIST SP 800-63B-4**, publicada el **31 de julio de 2025**, convierte en norma operativa lo que la telemetría de incidentes llevaba años demostrando: los controles heredados castigan al usuario y no detienen ataques modernos de *phishing* ni *credential stuffing*.

Las exigencias clave para modernizar cualquier servicio son directas:

- **Longitud mínima real:** **15 caracteres** cuando la contraseña es el único factor (AAL1) y **8 caracteres** si forma parte de MFA (AAL2). Aceptar al menos 64 caracteres, espacios, Unicode y **permitir pegar** desde gestores de contraseñas.
- **Fin de controles contraproducentes:** prohíbe reglas arbitrarias de composición (mayúscula + símbolo + número), **rotaciones periódicas forzadas** (solo se cambia ante evidencia de compromiso), pistas de contraseña y preguntas de seguridad (*knowledge-based authentication*).
- **Bloqueo de credenciales filtradas:** comprobar contraseñas nuevas frente a listas de brechas conocidas, palabras de diccionario y derivaciones del propio servicio.
- **Resistencia al *phishing*:** en AAL2 se debe ofrecer al menos un autenticador resistente a *phishing* (WebAuthn/FIDO2); en AAL3 pasa a ser obligatorio con claves ligadas a hardware validado.

## Cómo derrotan las Passkeys al *phishing* y a los proxies AiTM

Los códigos SMS y TOTP caen ante un proxy *Adversary-in-the-Middle* (AiTM): la víctima teclea su código en un dominio falso y el atacante lo reenvía en milisegundos al sitio real. Las **Passkeys** (estándares **FIDO2 / WebAuthn**) rompen ese modelo mediante criptografía asimétrica ligada al origen:

1. En el registro, el autenticador genera un par de claves único vinculado al **Relying Party ID** (`rpId`, como `app.finledger.com`) y envía solo la clave pública al servidor.
2. En el inicio de sesión, el servidor emite un `challenge` aleatorio de un solo uso (≥ 16 bytes). El navegador construye `clientDataJSON` con el `origin` TLS real y el autenticador firma la aserción tras verificación local del usuario (biometría o PIN que nunca sale del dispositivo).
3. En un dominio suplantador (`app-finledger.com`), el navegador no encuentra credenciales vinculadas y el servidor rechaza cualquier discrepancia en `origin`, `rpIdHash`, firma o `challenge`.

```json
{
  "rpId": "app.finledger.com",
  "userVerification": "required",
  "challenge": "Base64URL(32_bytes_aleatorios_un_solo_uso)"
}
```

## Comparativa de autenticadores y niveles AAL

| Autenticador | Resistente a *phishing* / AiTM | Nivel NIST AAL | Uso recomendado |
|---|---|---|---|
| Contraseña sola (≥ 15 chars + lista filtrada) | No | AAL1 | Servicios de bajo riesgo o transición inicial |
| Contraseña (≥ 8 chars) + TOTP / SMS | No | AAL2 básico (SMS restringido) | Migración temporal hacia FIDO2 |
| Passkey sincronizada (gestor OS / plataforma) | Sí | AAL2 resistente a *phishing* | Estándar recomendado para usuarios generales |
| Llave FIDO2 ligada a hardware (FIPS) | Sí | AAL3 | Cuentas administrativas, tesorería y producción |

## Migración y recuperación sin degradar la seguridad

- ✗ **Desplegar Passkeys pero mantener SMS o preguntas secretas como recuperación instantánea:** el atacante ignora la Passkey y explota la ruta más débil (*downgrade attack*).
- ✓ **Fomentar 2 o más Passkeys por cuenta** (sincronizada + llave de respaldo), emitir códigos de recuperación de un solo uso de alta entropía almacenados con hash, y mantener las contraseñas heredadas hasheadas con **Argon2id** durante la transición.

:::callout[Tu recuperación define el nivel real de seguridad]{type="warning"}
Una cuenta con Passkeys pierde su resistencia al *phishing* si permite restablecer el acceso con preguntas de seguridad o un código SMS sin verificación equivalente. Diseña la recuperación con el mismo rigor que el login principal.
:::
