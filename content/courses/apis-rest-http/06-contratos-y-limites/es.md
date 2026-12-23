---
title: Contratos OpenAPI, límites de uso y webhooks
slug: contratos-limites-y-webhooks
objective: Gestionar una API con socios mediante contratos OpenAPI, detección de cambios incompatibles, límites de uso y webhooks seguros.
minutes: 50
---

## Situación real

La API de pedidos ya tiene 30 socios. La documentación es un PDF desactualizado, un cambio publicado el mes pasado rompió dos integraciones sin que nadie lo notara en las pruebas, un socio satura la API cada noche y los webhooks de «pedido enviado» llegan duplicados o se pierden. El equipo de plataforma te pide convertir la API en un producto fiable para terceros.

## El concepto

**El contrato primero.** Un documento **OpenAPI** describe la API: rutas, parámetros, esquemas de petición y respuesta, errores y autenticación. La versión más reciente de la especificación, **OpenAPI 3.2**, se publicó en septiembre de 2025 y es compatible con la 3.1. Trabajar con el **contrato primero** significa escribir y revisar ese documento antes del código y usarlo como fuente única para:

- La **documentación**, generada y siempre al día, con ejemplos y entorno de pruebas.
- Los **clientes** o SDK, generados para los lenguajes de los socios.
- La **validación** de peticiones y respuestas en el servidor.

**Detectar cambios incompatibles en CI.** Una herramienta de comparación de contratos analiza el OpenAPI nuevo frente al publicado y **bloquea el merge** si detecta cambios incompatibles: un campo eliminado o renombrado, un tipo cambiado, un parámetro que pasa a ser obligatorio o un código de respuesta que desaparece. Añadir campos opcionales o endpoints nuevos sí es compatible. Las **pruebas de contrato** completan la idea comprobando que la implementación cumple lo que el documento promete.

**Límites de uso.** Protegen la API de abusos y de errores de los propios socios:

- Se definen **por cliente** y se documentan; algunos endpoints costosos tienen límites propios.
- El algoritmo de **cubo de fichas** (*token bucket*) permite ráfagas cortas sin superar la media.
- Al superarlo, la API responde **`429 Too Many Requests`** con **`Retry-After`** y un cuerpo problem+json. La IETF está estandarizando las cabeceras `RateLimit` y `RateLimit-Policy` para informar de la cuota restante; hoy siguen en borrador.
- Los clientes reintentan con **espera exponencial y aleatoriedad** (*jitter*), para no volver todos a la vez.

**Webhooks fiables y seguros.** Un webhook es una petición que **tu API envía** al socio cuando ocurre algo. Para que funcione bien:

1. El emisor **firma** el cuerpo con HMAC y un secreto compartido, e incluye una **marca de tiempo** firmada.
2. El receptor **verifica** la firma en tiempo constante y rechaza eventos antiguos, por ejemplo de más de cinco minutos, para evitar reenvíos maliciosos.
3. El receptor **responde 2xx en cuanto encola** el evento y lo procesa después; si tarda, el emisor reintentará.
4. Cada evento lleva un **identificador** y el receptor lo procesa **una sola vez**, porque el emisor reintenta ante cualquier fallo.

## Ejemplo trabajado

**Paso 1. Contrato.** Se escribe el OpenAPI 3.2 de la API actual, se revisa con dos socios y se convierte en la fuente de la documentación y de los SDK.

**Paso 2. Barrera en CI.** Cada Pull Request compara el contrato con el publicado. En la primera semana bloquea un renombrado de campo que habría roto a seis socios.

**Paso 3. Límites.** Cada socio tiene un cubo de 100 peticiones por segundo con ráfagas de 300, y la sincronización nocturna pasa a un endpoint de exportación por lotes.

**Paso 4. Webhooks.** Los eventos se firman con HMAC-SHA256 y marca de tiempo, llevan un identificador único y se reintentan con espera exponencial durante 24 horas.

**Paso 5. Resultado.** Las incidencias de integración bajan un 80 % y los socios dejan de recibir eventos duplicados.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Documentación escrita a mano | Diferencias con el comportamiento real | Generarla desde el contrato |
| Cambios incompatibles sin detectar | Socios rotos tras un despliegue | Comparación de contratos en CI |
| Sin límites de uso | Un cliente degrada a todos | Límites por cliente con 429 |
| Reintentos sin jitter | Avalanchas tras cada caída | Espera exponencial aleatoria |
| Webhooks sin firma | Eventos falsificados | HMAC con marca de tiempo |
| Procesar webhooks dos veces | Envíos o cobros duplicados | Identificador de evento e idempotencia |

## Criterio profesional

- **Trata la API como un producto.** Los socios son clientes y su experiencia importa.
- **Automatiza las promesas.** Lo que el contrato dice se comprueba en cada cambio.
- **Los límites protegen a todos.** Incluido al socio que se excede, que también sufre una API caída.
- **Diseña los webhooks para fallar.** Firmas, reintentos e idempotencia, desde el primer evento.

## Checklist

- [ ] Existe un contrato OpenAPI revisado como fuente única.
- [ ] La CI bloquea los cambios incompatibles.
- [ ] La documentación y los SDK se generan del contrato.
- [ ] Hay límites por cliente con 429 y Retry-After.
- [ ] Los webhooks se firman con marca de tiempo y llevan identificador.
- [ ] Los receptores responden rápido y procesan cada evento una vez.

:::callout[Idea clave]{type="key"}
Una API con socios necesita un contrato OpenAPI como fuente única, una barrera en CI contra los cambios incompatibles, límites de uso justos con 429 y webhooks firmados, rápidos de recibir e idempotentes. Así la API se comporta como un producto fiable.
:::
