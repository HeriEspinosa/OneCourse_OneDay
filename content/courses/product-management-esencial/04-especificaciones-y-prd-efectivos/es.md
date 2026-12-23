---
title: Especificaciones y PRDs claros orientados al problema
slug: especificaciones-y-prd-efectivos
objective: Redactar y defender un PRD conciso que defina problema, evidencia, criterio de éxito y no-objetivos frente a solicitudes contradictorias.
minutes: 50
---

## Situación real

El trío de Agendo va a construir los recordatorios con reprogramación. El último PRD del equipo tenía cuarenta páginas, especificaba cada botón antes de hablar con diseño y quedó obsoleto en la primera semana. Esta vez, a los dos días de circular el borrador, llegan peticiones: el director comercial quiere WhatsApp en la primera versión para cerrar un cliente grande; marketing quiere aprovechar los mensajes para enviar promociones; soporte pregunta qué pasa si un paciente cambia la cita a un hueco ya ocupado. Paula, la product manager, necesita un documento que alinee al equipo y que resista la presión sin romper la confianza.

## El concepto

**Del PRD enciclopédico al documento vivo.** Un PRD (*Product Requirements Document*) que fija cada detalle antes de hablar con diseño e ingeniería congela supuestos sin validar. En los equipos actuales, el proceso empieza con una **página única** (*one-pager*) que alinea el problema antes del discovery. Después evoluciona hacia un PRD breve y vivo. Su función no es microgestionar píxeles ni código, sino crear un **entendimiento compartido**: qué problema se resuelve, con qué evidencia, cómo se medirá el éxito y qué queda fuera.

**Anatomía mínima.** Un buen PRD cabe en dos o tres páginas y tiene seis bloques:

| Bloque | Qué responde | Señal de calidad |
|---|---|---|
| Problema y contexto | Quién sufre el problema, cuándo y por qué importa ahora | Conectado a la estrategia o a un OKR |
| Evidencia | Qué datos prueban el problema | Separa hechos de hipótesis |
| Criterios de éxito y salvaguardas | Qué debe mejorar y qué no puede empeorar | Línea base, meta y ventana de medición |
| Alcance y casos límite | Qué entra en la primera versión, errores, permisos y restricciones | Describe el comportamiento sin dictar el código |
| Fuera de alcance | Qué peticiones cercanas no se harán ahora | Incluye cuándo se reconsiderarán |
| Riesgos y lanzamiento | Preguntas abiertas, dependencias, despliegue y vuelta atrás | Cada riesgo tiene responsable |

**Métricas salvaguarda (*guardrails*).** Evitan victorias que hacen daño. Si los recordatorios reducen el absentismo, pero disparan las bajas de pacientes de los mensajes o los tickets de soporte, el resultado neto es malo. Por eso el PRD fija también lo que no puede empeorar.

**Los no-objetivos como defensa.** Cuando un PRD no dice qué queda fuera, cada parte interesada supone que su caso está incluido. Acordar por escrito los **no-objetivos** con diseño, ingeniería y negocio antes de desarrollar ahorra semanas de conflicto.

**Negociar con el mismo marco.** Ante una petición nueva hay dos errores: aceptarla en un pasillo, lo que infla el plazo en silencio, o rechazarla por autoridad, lo que rompe la confianza. La alternativa es usar el PRD como marco: si entra algo sin más capacidad, se hace visible qué sale, qué métrica se arriesga o qué evidencia falta.

**Un documento para conversar.** El PRD se escribe con diseño e ingeniería, no se les entrega. Ingeniería aporta los casos límite y las alternativas técnicas; diseño, los flujos y los estados de error. Quien lo lee debe entender en cinco minutos qué se construye y por qué.

## Ejemplo trabajado

Paula redacta el PRD con el trío.

1. **Problema.** Las clínicas pierden el 12 % de sus citas por pacientes que no se presentan. En las entrevistas, los pacientes dicen que no cancelan porque hacerlo exige llamar en horario de oficina.
2. **Evidencia.** Datos de absentismo de 1.200 clínicas, ocho entrevistas y la prueba del prototipo: cinco de seis pacientes reprograman sin ayuda.
3. **Éxito.** Bajar el absentismo del 12 % al 8 % en las clínicas piloto en ocho semanas. **Salvaguardas:** bajas de mensajes por debajo del 2 % y tickets de soporte sin aumentar más de un 10 %.
4. **Alcance de la primera versión.** SMS y correo, 24 horas antes de la cita, con botones de confirmar, cambiar y cancelar. Caso límite que señala soporte: al cambiar de cita, solo se ofrecen huecos libres en ese momento y se bloquean dos minutos mientras el paciente elige.
5. **Fuera de alcance.** WhatsApp, que se reconsiderará cuando el piloto alcance la meta; mensajes promocionales, que exigen otro consentimiento; y recordatorios en varios idiomas.
6. **Lanzamiento.** Activación con *feature flag* en el 10 % de las clínicas, revisión semanal de salvaguardas y vuelta atrás si las bajas superan el 2 %.
7. **Negociación.** Al director comercial, Paula le muestra el coste: añadir WhatsApp retrasa tres semanas la primera versión para todas las clínicas. Le ofrece incluir al cliente grande en el piloto y priorizar WhatsApp si se cumple la meta. Marketing recibe una respuesta clara: los mensajes promocionales necesitan otro consentimiento y quedan fuera.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| PRD de cuarenta páginas | Congela supuestos y queda obsoleto | Documento breve y vivo |
| Especificar la solución sin problema | Nadie sabe para qué sirve | Empezar por problema y evidencia |
| Sin métricas salvaguarda | Victorias que hacen daño | Fijar lo que no puede empeorar |
| Sin no-objetivos | Cada uno supone que su caso entra | Escribirlos y acordarlos |
| Aceptar añadidos en silencio | El plazo se infla | Hacer visible el coste |
| Rechazar por autoridad | Se rompe la confianza | Negociar con el mismo marco |

## Criterio profesional

Quien gestiona producto con criterio escribe el PRD junto a diseño e ingeniería y lo mantiene breve y vivo. Empieza por el problema y la evidencia, fija metas y salvaguardas medibles y declara qué queda fuera. Ante cada petición nueva, hace visible su coste con el mismo marco y ofrece alternativas, de modo que el alcance se protege sin perder la confianza de negocio.

## Checklist

- [ ] El problema está conectado a la estrategia.
- [ ] La evidencia separa hechos de hipótesis.
- [ ] Hay línea base, meta y ventana de medición.
- [ ] Hay métricas salvaguarda.
- [ ] El alcance incluye los casos límite.
- [ ] Los no-objetivos están escritos y acordados.
- [ ] Hay plan de despliegue y de vuelta atrás.
- [ ] Las peticiones nuevas se negocian mostrando su coste.

:::callout[Idea clave]{type="key"}
Un buen PRD es breve y crea entendimiento compartido: problema, evidencia, éxito con salvaguardas y no-objetivos explícitos. Los no-objetivos son tu mejor defensa contra el crecimiento descontrolado del alcance.
:::
