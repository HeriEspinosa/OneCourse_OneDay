---
title: Gestión de stakeholders y toma de decisiones
slug: stakeholders-y-decisiones
objective: Mapear stakeholders por poder e interés, aclarar quién decide con DACI y comunicar decisiones y negativas con registros escritos.
minutes: 50
---

## Situación real

El director general de Agendo vuelve de una reunión con un grupo hospitalario y anuncia que «hay que construir la integración con su sistema clínico». Ventas ya lo da por hecho, finanzas pregunta cuánto costará y el equipo de ingeniería se entera por el chat. La estrategia decía que este año no habría personalización para hospitales. Paula, la product manager, sabe que decir «no» sin más le costará credibilidad, y que decir «sí» rompería el roadmap. Además, nadie tiene claro quién toma esta decisión.

## El concepto

**Mapear a las partes interesadas.** No todas necesitan lo mismo. La matriz de poder e interés, atribuida a Aubrey Mendelow, clasifica a cada stakeholder por su capacidad de influir en el producto y por su interés en él:

| Poder / interés | Estrategia |
|---|---|
| Alto poder, alto interés | Gestionar de cerca: implicar en decisiones |
| Alto poder, bajo interés | Mantener satisfecho: informar de lo que le afecta |
| Bajo poder, alto interés | Mantener informado: comunicación regular |
| Bajo poder, bajo interés | Seguimiento ligero |

**Aclarar quién decide.** Muchos conflictos no vienen del desacuerdo, sino de no saber quién decide. El modelo **DACI**, difundido por Atlassian, asigna cuatro papeles a cada decisión:

- **Driver (impulsor):** organiza el proceso, reúne información y propone. Suele ser la product manager.
- **Approver (aprobador):** una sola persona que toma la decisión final.
- **Contributors (contribuyentes):** aportan conocimiento y opinión.
- **Informed (informados):** reciben la decisión una vez tomada.

**Decisiones reversibles e irreversibles.** Jeff Bezos, en su carta a los accionistas de 2015, distinguió las decisiones de **puerta de dos sentidos**, reversibles y que deben tomarse rápido, de las de **puerta de un solo sentido**, difíciles de deshacer y que merecen más análisis. Tratar todas como irreversibles paraliza; tratar todas como reversibles es temerario.

**Registro de decisiones.** Una página que recoge el contexto, las opciones consideradas, la decisión, el razonamiento, quién decidió y cuándo se revisará. Evita reabrir debates, ayuda a quien llega después y obliga a razonar con claridad.

**Discrepar y comprometerse.** Una vez tomada la decisión, quien discrepaba se compromete a ejecutarla de buena fe. La expresión se asocia a Intel y Amazon. Requiere que la discrepancia se haya escuchado de verdad antes.

**Decir que no sin romper la confianza.**

- **Explicar con la estrategia**, no con preferencias personales.
- **Separar el problema de la solución pedida:** a veces el problema sí merece resolverse de otra forma.
- **Ofrecer alternativas** y un «todavía no» con criterios claros para reconsiderar.
- **Hablar antes en privado** con las personas clave, para que nadie se sienta sorprendido en una reunión.

## Ejemplo trabajado

Paula aplica el proceso a la integración hospitalaria.

1. **Mapa.** El director general tiene alto poder e interés; ventas, alto interés; finanzas, alto poder y un interés centrado en el coste; soporte y marketing, interés medio.
2. **DACI.** Paula es la impulsora. El director general es el aprobador. Ingeniería, ventas y finanzas son contribuyentes. Soporte y marketing son informados.
3. **Problema.** En una llamada con el grupo hospitalario, el equipo descubre que no necesitan una integración completa: quieren que las citas aparezcan en su sistema clínico para evitar dobles reservas.
4. **Opciones.**
   - *A:* una integración a medida, de 12 semanas, que retrasa el objetivo de absentismo.
   - *B:* exportar las citas en un formato estándar de calendario que su sistema ya lee, en 3 semanas.
   - *C:* rechazar la petición.
5. **Conversación previa.** Antes de la reunión, Paula habla por separado con el director general y con ventas para presentarles las opciones y sus costes.
6. **Decisión.** Se elige la B. Es una puerta de dos sentidos: si el grupo hospitalario necesita más, se reevalúa en seis meses. El registro recoge el razonamiento y la fecha de revisión.
7. **Compromiso.** Ventas prefería la A, lo dice en la reunión y después se compromete con la B. El cliente firma con la solución de tres semanas.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Tratar a todos los stakeholders igual | Saturas a unos y olvidas a otros | Matriz de poder e interés |
| No saber quién decide | Debates eternos | Un solo aprobador con DACI |
| Decidir por la opinión con más cargo | Decisiones sin datos | Opciones con evidencia y costes |
| Analizar en exceso decisiones reversibles | Lentitud | Decidir rápido las de dos sentidos |
| No dejar registro | Se reabren los debates | Registro de decisiones de una página |
| Sorprender a las personas clave en una reunión | Se ponen a la defensiva | Hablar antes en privado |

## Criterio profesional

Quien gestiona producto con criterio adapta la relación a cada stakeholder, aclara quién decide antes de debatir y presenta opciones con costes y evidencia. Distingue las decisiones reversibles de las que no lo son, deja registro escrito y pide compromiso tras escuchar la discrepancia. Dice que no apoyándose en la estrategia, busca el problema detrás de cada petición y ofrece alternativas.

## Checklist

- [ ] Los stakeholders están mapeados por poder e interés.
- [ ] Cada decisión tiene un DACI.
- [ ] Hay un solo aprobador.
- [ ] Se ha buscado el problema detrás de la petición.
- [ ] Hay al menos dos alternativas con sus costes.
- [ ] Se sabe si la decisión es reversible.
- [ ] La decisión queda registrada con fecha de revisión.
- [ ] Las personas clave se han consultado antes de la reunión.

:::callout[Idea clave]{type="key"}
Aclara quién decide antes de debatir, busca el problema detrás de cada petición y presenta opciones con costes. Registra la decisión y explica cada «no» con la estrategia.
:::
