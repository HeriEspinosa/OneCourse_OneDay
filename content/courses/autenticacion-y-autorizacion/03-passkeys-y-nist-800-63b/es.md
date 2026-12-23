---
title: Passkeys y modernización con NIST SP 800-63B-4
slug: passkeys-y-nist-800-63b
objective: Evaluar y modernizar una política de autenticación con Passkeys y NIST SP 800-63B-4 para eliminar controles obsoletos frente a phishing.
minutes: 50
---

## Situación real

Silvia dirige identidad y acceso en FinLedger, una plataforma de contabilidad para empresas. La política vigente exige contraseñas de 8 caracteres con mayúscula, número y símbolo, cambio obligatorio cada 90 días, tres preguntas de seguridad y un código por SMS como segundo factor. Los usuarios la odian: el 30 % de los tickets de soporte son restablecimientos de contraseña, y muchos usan variantes predecibles como `Verano2026!`, `Otoño2026!`.

El mes pasado, una campaña de phishing con un proxy en tiempo real suplantó la página de acceso. Los usuarios escribían contraseña y código SMS en la página falsa, y el atacante los reenviaba al instante a la real. Doce cuentas de administradores financieros quedaron comprometidas pese a tener «doble factor». La dirección pregunta qué falló, si la política cumplía las normas y qué hay que cambiar.

## El concepto

**NIST SP 800-63B-4.** Publicada en su versión definitiva en julio de 2025, es la referencia más usada para requisitos de autenticación. Define tres **niveles de garantía** (AAL1 a AAL3) y actualiza varias reglas que muchas políticas siguen incumpliendo:

| Práctica antigua | Qué dice 800-63B-4 |
|---|---|
| Mínimo de 8 caracteres con complejidad | Mínimo de 15 caracteres si la contraseña es el único factor (8 si forma parte de un MFA) y sin reglas de composición |
| Cambio cada 90 días | Sin caducidad periódica; cambio solo si hay indicios de compromiso |
| Preguntas de seguridad | No se permiten como método de autenticación |
| Bloquear pegar contraseñas | Permitir pegar y los gestores de contraseñas |
| Sin comprobar filtraciones | Comparar con listas de contraseñas comunes o filtradas |

Además, en AAL2 el verificador debe **ofrecer al menos una opción resistente al phishing**. Los códigos por SMS o llamada siguen siendo un autenticador con restricciones: se pueden usar, pero con riesgos documentados.

**Por qué el MFA tradicional cae ante el phishing.** Un código SMS o de una aplicación de autenticación es un secreto que el usuario puede teclear en cualquier página. Un proxy de phishing en tiempo real (*adversary-in-the-middle*) lo pide y lo reenvía antes de que caduque. El segundo factor existe, pero el usuario lo entrega.

**Passkeys.** Son credenciales FIDO2/WebAuthn: un par de claves en el que la privada nunca sale del dispositivo o del gestor del usuario. El navegador **liga cada credencial al dominio** en el que se registró: en `finledger-login.com` simplemente no existe la credencial de `finledger.com`, así que no hay nada que entregar. Por eso son **resistentes al phishing**. Pueden estar ligadas a un dispositivo (llaves físicas) o sincronizarse entre los dispositivos del usuario a través de su proveedor; la versión 4 de la guía incorpora los autenticadores sincronizables.

**El eslabón débil: la recuperación.** Un sistema con *passkeys* pero que permite recuperar la cuenta con un SMS o una pregunta de seguridad hereda la debilidad del método más débil. La recuperación debe ser al menos tan robusta como el acceso.

## Ejemplo trabajado

Silvia presenta un plan en tres fases.

**Fase 1, quitar fricción inútil:** se eliminan las reglas de composición y la caducidad de 90 días, se sube el mínimo a 15 caracteres para quien solo use contraseña, se permite pegar, se comprueba cada contraseña nueva contra una lista de filtradas y se retiran las preguntas de seguridad.

**Fase 2, passkeys para todos:** tras cada inicio de sesión correcto, la aplicación ofrece crear una *passkey* en un paso. Se mantienen la contraseña y la aplicación de autenticación como alternativas, pero el SMS deja de ofrecerse para cuentas nuevas.

**Fase 3, perfiles críticos:** administradores y usuarios con permisos de pago deben usar *passkeys* resistentes al phishing, con llaves físicas ligadas al dispositivo para quienes aprueban transferencias, y registrar al menos dos para no quedarse fuera.

La recuperación se rediseña: se usa una segunda *passkey* o códigos de recuperación de un solo uso; si se pierden todos, se verifica la identidad con un proceso asistido y se aplica un periodo de espera antes de añadir credenciales nuevas.

Seis meses después, el 58 % de los usuarios activos inicia sesión con *passkey*, los tickets de restablecimiento han bajado un 40 % y un nuevo intento de phishing con proxy no consigue ninguna cuenta de los perfiles críticos: en la página falsa no aparece ninguna credencial que usar.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Rotación periódica obligatoria | Contraseñas predecibles | Cambio solo ante indicios de compromiso |
| Reglas de composición | Contraseñas difíciles de recordar y fáciles de adivinar | Longitud mínima y lista de filtradas |
| Creer que cualquier MFA frena el phishing | Códigos entregados en tiempo real | Autenticadores resistentes al phishing |
| Recuperación por SMS o preguntas | El atacante entra por la puerta de atrás | Recuperación tan robusta como el acceso |
| Imponer *passkeys* de golpe | Bloqueos masivos y soporte desbordado | Adopción gradual con alternativas |

## Criterio profesional

Revisa la política de autenticación como un sistema completo: registro, acceso, recuperación y soporte. La seguridad real la marca el camino más débil, y casi siempre es la recuperación o el centro de ayuda.

Lo que molesta al usuario no siempre protege. La rotación forzada y las reglas de composición generan patrones previsibles; la longitud y la comprobación de filtraciones protegen más con menos fricción. Las normas actuales ya lo reconocen.

Prioriza la resistencia al phishing donde el impacto es mayor: administradores, finanzas y acceso a datos sensibles. Las *passkeys* hacen que la opción segura sea también la más cómoda, y esa es la mejor forma de conseguir adopción.

## Checklist

- [ ] La política no exige rotación periódica ni reglas de composición.
- [ ] Las contraseñas de un solo factor tienen al menos 15 caracteres y se comparan con listas de filtradas.
- [ ] Se ofrece al menos un autenticador resistente al phishing.
- [ ] Los perfiles críticos usan obligatoriamente *passkeys* y tienen más de una registrada.
- [ ] La recuperación de cuenta no es más débil que el inicio de sesión.

:::callout[Idea clave]{type="key"}
Alinea la política con NIST SP 800-63B-4: longitud y listas de filtradas en lugar de complejidad y caducidad, sin preguntas de seguridad, y *passkeys* resistentes al phishing, obligatorias en los perfiles críticos y con una recuperación tan robusta como el acceso.
:::
