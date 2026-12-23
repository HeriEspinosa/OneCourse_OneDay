---
title: Dependencias, errores y registro
slug: dependencias-errores-y-registro
objective: Proteger la cadena de suministro, manejar errores sin fallar de forma abierta y registrar y alertar los eventos de seguridad.
minutes: 50
---

## Situación real

La auditoría anual de una API de pagos encuentra cuatro problemas: 1 200 dependencias sin revisar y un paquete con un nombre casi idéntico a otro popular; trazas completas con rutas internas en las respuestas de error; un servicio de permisos que, cuando no responde, deja pasar todas las operaciones; y registros que guardan tokens de sesión pero no los accesos denegados. Nadie se enteró de un ataque de enumeración que duró tres semanas. Te piden corregir las causas, no solo los síntomas.

## El concepto

Estas cuatro áreas cubren cinco categorías del OWASP Top 10:2025: A02, A03, A08, A09 y A10.

**A03: cadena de suministro de software.** Tu aplicación ejecuta código de cientos de personas que no conoces. Las medidas básicas:

- **Lockfile versionado** e instalación reproducible con `pnpm install --frozen-lockfile` o `npm ci`.
- **Revisar antes de añadir:** nombre exacto, quién lo publica, repositorio y actividad. El *typosquatting* publica paquetes maliciosos con nombres casi iguales.
- **Scripts de instalación bajo control.** pnpm 10 ya no ejecuta por defecto los scripts de instalación de las dependencias; solo los de las que se permiten de forma explícita.
- **Actualizar de forma continua** con Dependabot o Renovate y auditar con `pnpm audit`, con una política clara para lo crítico.
- **SBOM** para saber en minutos qué aplicaciones usan una versión comprometida.

**A08: integridad.** Verificar que lo que ejecutas no se alteró: firmas de paquetes y de imágenes, **Subresource Integrity** (`integrity`) para los scripts de una CDN y no deserializar datos no confiables en objetos con comportamiento.

**A02: configuración insegura.** Modo depuración, trazas detalladas, credenciales por defecto, servicios innecesarios expuestos o cabeceras que revelan versiones. La configuración de producción se define como código y se revisa como tal.

**A10: manejo de condiciones excepcionales**, nueva en 2025. Cubre los errores que dejan el sistema en un estado inseguro:

- **Fallar de forma cerrada:** si la comprobación de permisos falla, se deniega.
- **Transacciones completas o nada:** una excepción a mitad de una transferencia revierte todo.
- **Liberar recursos** en bloques `finally` y no tragarse excepciones con `catch` vacíos.
- **Mensajes genéricos** al usuario, con un identificador de correlación, y los detalles en el registro.

**A09: registro y alertas.** Se registran los eventos que permiten detectar e investigar un ataque: inicios de sesión fallidos, accesos denegados, cambios de permisos y de configuración, y errores de validación sospechosos. **Nunca** se registran contraseñas, tokens ni números de tarjeta completos. Y sobre todo, se definen **alertas**: un registro que nadie mira no detecta nada.

## Ejemplo trabajado

**Paso 1. Dependencias.** Se elimina el paquete sospechoso, se activa Dependabot con agrupación semanal y la CI falla si `pnpm audit` encuentra vulnerabilidades críticas con corrección disponible.

**Paso 2. Configuración.** Producción responde con errores genéricos y un identificador. Las trazas solo van al sistema de registros.

**Paso 3. Fallar cerrado.** Si el servicio de permisos no responde en 300 ms, la operación se deniega con un mensaje para reintentar, y se genera una alerta.

**Paso 4. Registro.** Se eliminan los tokens de los registros con un filtro de campos sensibles y se añaden los eventos de seguridad con usuario, IP, recurso e identificador de correlación.

**Paso 5. Alertas.** Más de 50 respuestas 403 de un mismo usuario en cinco minutos generan una alerta. En la siguiente prueba, el intento de enumeración se detecta en cuatro minutos.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Instalar sin lockfile | Versiones distintas por entorno | Lockfile e instalación congelada |
| Añadir paquetes sin revisar | Nombres sospechosos o sin historial | Revisión antes de añadir |
| Trazas en las respuestas | Rutas internas visibles | Mensaje genérico con identificador |
| Fallar de forma abierta | Errores que conceden acceso | Denegar ante la duda |
| `catch` vacíos | Fallos silenciosos | Manejar, revertir y registrar |
| Secretos en los registros | Tokens visibles en el sistema de logs | Filtro de campos sensibles |

## Criterio profesional

- **Cada dependencia es código que ejecutas.** Añádela con el mismo cuidado que tu propio código.
- **Los errores son parte del diseño.** Decide qué pasa cuando algo falla antes de que falle.
- **Registra para investigar, alerta para detectar.** Son dos objetivos distintos y hacen falta ambos.
- **Mide el tiempo de detección.** Un ataque que se descubre en minutos causa mucho menos daño que uno que se descubre al cabo de varias semanas.

## Checklist

- [ ] El lockfile está versionado y la instalación es reproducible.
- [ ] Las dependencias se revisan, actualizan y auditan de forma continua.
- [ ] Producción no muestra trazas ni configuración de depuración.
- [ ] Las comprobaciones de seguridad fallan de forma cerrada.
- [ ] Los eventos de seguridad se registran sin datos sensibles.
- [ ] Hay alertas para patrones sospechosos.

:::callout[Idea clave]{type="key"}
La seguridad no termina en tu código: incluye las dependencias que instalas, la configuración con la que despliegas, lo que pasa cuando algo falla y lo que registras. Fijar y revisar dependencias, fallar de forma cerrada y alertar sobre los eventos de seguridad cierran esas puertas.
:::
