---
title: Calidad de datos, identidad y privacidad en analítica de producto
slug: calidad-identidad-y-privacidad-de-datos
objective: Aplicar resolución de identidad, filtros de tráfico no humano y gestión del consentimiento para que los datos de producto sean fiables y lícitos.
minutes: 50
---

## Situación real

Lucía es analista en RutaFit, una app de entrenamiento con versión web y móvil. Un lunes, el tablero muestra 41 000 usuarios activos semanales; el sistema de facturación tiene 26 000 personas con cuenta. Al investigar encuentra cuatro problemas a la vez: cada persona que usa web y móvil cuenta dos veces, un robot de monitorización genera 3 000 «usuarios» al día, el equipo interno de pruebas aparece como clientes y, tras un cambio en el banner de cookies, los usuarios de Europa que rechazan el consentimiento siguen enviando eventos con identificadores. El primer problema destruye la confianza en los datos; el último es además un riesgo legal.

## El concepto

**Resolución de identidad.** Un mismo usuario genera eventos con un identificador anónimo (`anonymous_id`, asignado al dispositivo antes de iniciar sesión) y, tras identificarse, con su `user_id`. La resolución de identidad une ambos en una persona: al iniciar sesión se envía una llamada de identificación que vincula el `anonymous_id` con el `user_id`, y el modelo de datos asigna los eventos anónimos previos a esa persona. Reglas clave: usar un `user_id` interno estable (nunca el correo, que cambia y es dato personal), no reutilizar identificadores entre personas y **reiniciar** el identificador anónimo al cerrar sesión en dispositivos compartidos. En B2B se añade un `account_id` para analizar cuentas, no solo personas.

**Calidad de los eventos.** Los datos fallan de formas previsibles:

| Problema | Síntoma | Control |
|---|---|---|
| Tráfico no humano | Picos de usuarios con una sola sesión y agentes de usuario de robots | Lista de robots conocidos, reglas de comportamiento y exclusión en el modelo |
| Usuarios internos | Empleados y cuentas de prueba inflan la actividad | Marca `is_internal` por dominio o lista de cuentas |
| Eventos duplicados | Reintentos del SDK cuentan dos veces | Identificador único por evento (`event_id`) y deduplicación |
| Llegadas tardías | Eventos móviles sin conexión llegan días después | Separar `occurred_at` de `received_at` y reprocesar una ventana |
| Zonas horarias | Un uso nocturno cae en el día equivocado | Guardar en UTC y convertir al presentar |
| Pérdida en el cliente | Bloqueadores y navegadores restrictivos eliminan eventos | Enviar desde el servidor los eventos críticos (pagos, altas) |

**Contratos y monitorización.** El esquema del plan de medición se valida al recibir los eventos, y se vigilan volumen, porcentaje de nulos y eventos desconocidos con alertas. Una caída del 40 % del volumen de un evento suele ser un error de instrumentación, no un cambio de comportamiento.

**Privacidad y consentimiento.** En la Unión Europea, el RGPD exige una base legal para tratar datos personales, y la normativa de privacidad electrónica exige consentimiento previo para guardar o leer identificadores en el dispositivo que no sean estrictamente necesarios, como los de analítica con fines de marketing. Prácticas profesionales:

- **Minimización:** no enviar nombre, correo ni texto libre en las propiedades de los eventos.
- **Seudonimización:** identificadores internos en lugar de datos directos.
- **Consentimiento respetado de verdad:** si el usuario rechaza, no se guardan identificadores persistentes; el seguimiento desde el servidor no exime del consentimiento.
- **Retención y borrado:** plazos definidos y un proceso para atender solicitudes de supresión también en el almacén de datos.

## Ejemplo trabajado

Lucía prioriza por impacto y riesgo:

1. **Privacidad primero.** Con el equipo legal, corrige el SDK para que no se inicialice hasta que el usuario acepte; si rechaza, solo se envían eventos agregados sin identificadores. Documenta el incidente y elimina los identificadores recogidos sin base legal.
2. **Identidad.** Añade la llamada de identificación al iniciar sesión en web y móvil, y un reinicio al cerrar sesión. Reconstruye el modelo de personas: los 41 000 «usuarios» pasan a 24 300 personas.
3. **Robots e internos.** Excluye el robot de monitorización por su agente de usuario y su patrón (una petición cada 60 segundos durante 24 horas) y marca como internas las cuentas del dominio de la empresa.
4. **Monitorización.** Configura alertas si el volumen diario de un evento cambia más de un 30 % respecto a la media de su día de la semana, o si aparecen eventos fuera del esquema.

El tablero ahora cuadra con facturación con una diferencia del 3 % (personas que usan sin pagar), y la dirección recupera la confianza en los datos.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Usar el correo como identificador | Cambia, es dato personal y se filtra a terceros | `user_id` interno estable |
| No reiniciar al cerrar sesión | Dos personas de un mismo dispositivo se fusionan | Reiniciar el identificador anónimo |
| Dejar robots e internos en los datos | Inflan la actividad y distorsionan los embudos | Filtros documentados en el modelo |
| Enviar datos personales en propiedades | Riesgo legal y de filtración | Minimizar y seudonimizar |
| Tratar el seguimiento en servidor como exento | El consentimiento sigue siendo obligatorio | Respetar la elección del usuario en todos los canales |
| No vigilar el volumen de eventos | Un error de instrumentación parece un cambio de comportamiento | Alertas de volumen, nulos y esquema |

## Criterio profesional

Una analista con criterio sabe que ningún análisis es mejor que los datos que lo sostienen. Antes de interpretar una tendencia, comprueba que las personas se cuentan una sola vez, que el tráfico no humano y el interno están fuera y que el volumen de eventos es coherente. Trata la privacidad como un requisito de diseño, no como un trámite: recoge solo lo necesario, respeta el consentimiento en todos los canales y documenta cómo se borran los datos. Y cuando encuentra un problema de calidad, lo comunica con su impacto en las cifras históricas, porque esconder una corrección destruye la confianza más que el error original.

## Checklist

- [ ] Web y móvil comparten un `user_id` interno y se llama a la identificación al iniciar sesión.
- [ ] El identificador anónimo se reinicia al cerrar sesión.
- [ ] Robots, usuarios internos y eventos duplicados se excluyen en el modelo.
- [ ] Se guardan `occurred_at` y `received_at` en UTC.
- [ ] Hay alertas de volumen, nulos y eventos fuera de esquema.
- [ ] No se envían datos personales directos en las propiedades.
- [ ] El SDK respeta el consentimiento y existe un proceso de borrado.

:::callout[Idea clave]{type="key"}
Los datos de producto solo sirven si cuentan a cada persona una vez, excluyen lo que no es uso real y se recogen de forma lícita. Resuelve la identidad, filtra robots e internos, vigila el volumen y respeta el consentimiento en todos los canales.
:::
