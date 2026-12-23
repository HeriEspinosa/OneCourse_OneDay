---
title: Decidir con umbrales de evidencia
slug: decidir-con-umbrales-de-evidencia
objective: Evaluar resultados de experimentos frente a umbrales previos y muestras mínimas para decidir si construir, seguir probando o descartar.
minutes: 50
---

## Situación real

Cada lunes, el trío de Facturia revisa sus experimentos. La semana pasada, una prueba esperaba que el 60 % de los usuarios corrigiera el dato tras un aviso y lo hizo el 45 %. El director comercial dijo «casi llegamos, sigamos adelante». En otra prueba, cuatro de cuatro usuarios entendieron un prototipo y alguien propuso darla por validada. Al salir de la reunión, Marta, la product manager, tiene la sensación de que las decisiones dependen del entusiasmo de quien habla más alto. Quiere un sistema que decida con reglas acordadas antes de ver los datos.

## El concepto

**Fijar las reglas antes de mirar.** El sesgo de confirmación hace que cualquier resultado parezca suficiente cuando se desea una idea. La defensa es escribir antes de empezar qué resultado confirma el supuesto y cuál lo descarta. Así, la decisión se toma al diseñar el experimento, cuando todavía no hay nada que defender.

**Tres zonas, no dos.** Un único umbral obliga a decidir con resultados ambiguos. Es mejor definir dos umbrales:

| Zona | Regla | Qué hacer |
|---|---|---|
| Confirmado | Tasa ≥ umbral de éxito | Avanzar al siguiente supuesto o a construir |
| Inconcluso | Entre ambos umbrales | Rediseñar o ampliar la prueba |
| Descartado | Tasa < umbral de descarte | Abandonar o cambiar la solución |

**Muestra mínima.** Con muy pocas observaciones, el azar domina. Cuatro de cuatro no confirma nada si el mínimo acordado era seis. Por debajo de la muestra mínima, el resultado es **insuficiente**, sea cual sea la tasa. En discovery las muestras suelen ser pequeñas, así que conviene que los umbrales tengan margen. Si la decisión exige precisión estadística, la herramienta adecuada es un test A/B en producción, no una prueba de discovery.

**Fuerza de la evidencia.** David Bland, en *Testing Business Ideas*, distingue la evidencia débil de la fuerte:

- **Débil:** lo que las personas dicen, sus opiniones y lo que creen que harían.
- **Fuerte:** lo que las personas hacen, sobre todo cuando les cuesta algo, como tiempo, dinero, datos reales o reputación.

Un 80 % de «me interesa» en una encuesta pesa menos que un 10 % que deja su correo en una puerta falsa o un 60 % que corrige un dato real.

**Supuestos críticos y secundarios.** No todos los supuestos pesan igual. Si falla uno **crítico** (un acto de fe del mapa), la solución se descarta o se replantea, por bien que vaya el resto. Si falla uno **secundario**, se registra como riesgo para gestionarlo, pero no detiene la decisión.

**Decidir es avanzar, insistir o descartar.**

- **Construir** solo cuando todos los supuestos críticos están confirmados.
- **Seguir probando** cuando alguno es inconcluso o tiene muestra insuficiente.
- **Descartar** cuando un supuesto crítico cae por debajo del umbral de descarte.

Descartar a tiempo es un éxito del discovery: el trío ha ahorrado semanas de ingeniería. Mantener una idea por lo invertido en ella es caer en la falacia del coste hundido.

## Ejemplo trabajado

Marta crea un registro común de experimentos y lo aplica en la revisión del lunes.

1. **Registro.** Cada experimento tiene su supuesto, si es crítico, los participantes, cuántos muestran el comportamiento, el umbral de éxito, el umbral de descarte y la muestra mínima.
2. **Avisos de error.** 14 de 31 corrigen el dato tras el aviso: un 45 %. El umbral de éxito era del 60 % y el de descarte del 30 %. El resultado es **inconcluso**: no se avanza, aunque «casi lleguemos». El trío rediseña el aviso y repite la prueba.
3. **Prototipo de IVA.** Cuatro de cuatro lo entienden, pero la muestra mínima es de seis. El resultado es **insuficiente**: se completan dos sesiones más.
4. **Recordatorios de cobro.** Para la nueva oportunidad, una puerta falsa muestra «Recordar pagos vencidos» a 400 usuarios y 36 hacen clic: un 9 %, por encima del 8 % acordado. Un conserje con 10 cuentas consigue que 6 activen los recordatorios manuales: un 60 %, justo en el umbral. Ambos supuestos críticos se confirman y la decisión es **construir**.
5. **Riesgo pendiente.** El coste de enviar recordatorios por SMS, que es un supuesto secundario, no tiene datos todavía. Queda como riesgo y se probará durante la construcción.

La revisión dura veinte minutos y nadie discute el resultado: las reglas se acordaron antes.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Fijar el umbral después | Se ajusta a lo que se quiere | Escribirlo antes de empezar |
| Un solo umbral | Obliga a forzar resultados ambiguos | Zonas de éxito, inconclusa y de descarte |
| Ignorar la muestra mínima | El azar decide | Resultado insuficiente hasta llegar |
| Contar opiniones como evidencia fuerte | Se sobrestima la demanda | Priorizar comportamiento con coste |
| Tratar igual todos los supuestos | Se bloquea o se arriesga sin criterio | Distinguir críticos y secundarios |
| Seguir por lo ya invertido | Falacia del coste hundido | Descartar a tiempo es un éxito |

## Criterio profesional

Un buen trío acuerda las reglas de decisión antes de ver los datos y las respeta. Define zonas de éxito, inconclusa y de descarte, exige una muestra mínima y valora más lo que la gente hace que lo que dice. Solo construye cuando todos los supuestos críticos están confirmados, registra los riesgos secundarios y celebra descartar a tiempo tanto como acertar.

## Checklist

- [ ] Los umbrales están escritos antes de empezar.
- [ ] Hay umbral de éxito y umbral de descarte.
- [ ] Hay una muestra mínima.
- [ ] La evidencia es de comportamiento, no de opinión.
- [ ] Los supuestos críticos están marcados.
- [ ] Solo se construye con todos los críticos confirmados.
- [ ] Los fallos secundarios se registran como riesgos.
- [ ] Descartar a tiempo se trata como un éxito.

:::callout[Idea clave]{type="key"}
Decide con reglas escritas antes de ver los datos: zonas de éxito, inconclusa y de descarte, y una muestra mínima. Construye solo cuando todos los supuestos críticos estén confirmados.
:::
