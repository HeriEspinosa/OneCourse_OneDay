---
title: Contraseñas y autenticación según NIST
slug: contrasenas-y-autenticacion
objective: Aplicar las reglas de NIST SP 800-63B-4 y OWASP para definir la política, el almacenamiento y la protección de contraseñas.
minutes: 40
---

## Las reglas cambiaron (y para bien)

Durante años se exigió «mínimo 8 caracteres, una mayúscula, un número, un símbolo y cambiarla cada 90 días». La evidencia demostró que eso produce contraseñas **predecibles** (`Verano2025!`) y anotadas en papeles. La guía de referencia, **NIST SP 800-63B-4** (versión final de 2025), establece lo contrario:

- **Longitud mínima de 15 caracteres** cuando la contraseña es el único factor de autenticación, y de **8** cuando forma parte de una autenticación multifactor.
- Aceptar contraseñas de **al menos 64 caracteres** y todos los caracteres imprimibles, incluidos espacios y Unicode: las **frases de contraseña** son bienvenidas.
- **No** imponer reglas de composición (mayúsculas, símbolos obligatorios).
- **No** obligar a cambiarlas periódicamente; solo cuando haya indicios de que se filtraron.
- **Comparar** cada contraseña nueva con listas de contraseñas filtradas, comunes o del propio servicio, y rechazarlas.
- Permitir **pegar** y usar **gestores de contraseñas**.

## Cómo se guardan

Una contraseña **nunca** se guarda en claro ni cifrada de forma reversible: se guarda su **hash**, calculado con una función **lenta y con sal** diseñada para contraseñas. La guía de OWASP (*Password Storage Cheat Sheet*) recomienda:

1. **Argon2id** (por ejemplo, 19 MiB de memoria, 2 iteraciones, paralelismo 1).
2. Si no está disponible, **scrypt**; para sistemas heredados, **bcrypt** con factor de trabajo 10 o más.

La **sal** es un valor aleatorio distinto por usuario: impide usar tablas precalculadas y hace que dos personas con la misma contraseña tengan hashes distintos. `SHA-256` o `MD5` solos **no** sirven: son rápidos, y un atacante con una tarjeta gráfica prueba miles de millones por segundo.

## Más allá de la contraseña

- **Autenticación multifactor.** Las **passkeys** (estándares FIDO2/WebAuthn) son resistentes al *phishing* porque la credencial está ligada al dominio real. Los códigos por SMS son el factor más débil.
- **Limitar intentos** por cuenta y por IP para frenar ataques de fuerza bruta y de relleno de credenciales (*credential stuffing*).
- **Mensajes genéricos** («correo o contraseña incorrectos») para no revelar qué cuentas existen.

:::callout[El espacio de búsqueda crece con la longitud]{type="key"}
Un PIN de 4 dígitos tiene 10⁴ = 10 000 combinaciones. Cada carácter extra **multiplica** las posibilidades; por eso la longitud protege más que la complejidad forzada.
:::

En la práctica decidirás políticas reales y calcularás espacios de búsqueda que cambian en cada intento.
