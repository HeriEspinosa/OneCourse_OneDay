---
title: Rol del Product Manager y los cuatro riesgos de producto
slug: rol-y-cuatro-riesgos
objective: Distinguir un equipo empoderado de una fábrica de funcionalidades y asignar los cuatro riesgos de producto al trío de producto.
minutes: 50
---

## Situación real

Paula acaba de incorporarse como product manager en Agendo, un software de citas para clínicas y centros de estética. El equipo entrega cada dos semanas sin falta, pero la cancelación de clientes no baja desde hace un año. El backlog lo llenan peticiones de ventas y de dirección, ya convertidas en soluciones: «recordatorios por WhatsApp», «nuevo calendario», «exportar a PDF». Ingeniería solo ve las propuestas cuando ya están diseñadas, para estimarlas. La anterior product manager pasaba el día redactando tickets. Paula quiere cambiar la forma de trabajar, no solo la lista de tareas.

## El concepto

**Fábrica de funcionalidades frente a equipo empoderado.** John Cutler llamó **fábrica de funcionalidades** (*feature factory*) a los equipos que entregan sin parar sin mover ningún indicador. Marty Cagan, en *Empowered* (2020), los contrapone a los **equipos de producto empoderados**. La diferencia no está en la metodología ni en la herramienta de tickets, sino en quién decide qué problema resolver y cómo se mide el éxito.

| Dimensión | Fábrica de funcionalidades | Equipo empoderado |
|---|---|---|
| Origen del trabajo | Soluciones cerradas pedidas por otras áreas | Un problema o resultado asignado al equipo |
| Papel del PM | Coordinar entregas y redactar requisitos ajenos | Responder del valor y la viabilidad |
| Ingeniería | Entra al final para estimar y programar | Participa desde el principio y propone soluciones |
| Éxito | Funcionalidades entregadas en fecha | Cambio medible en el comportamiento del usuario |

**Qué hace un product manager.** No es un «mini director general» con autoridad sobre diseño e ingeniería, ni un secretario que convierte peticiones en historias de usuario. Aporta conocimiento profundo de cuatro fuentes:

- **Los clientes.**
- **Los datos.**
- **El mercado.**
- **El negocio:** finanzas, ventas, legal y soporte.

Con ese conocimiento, el equipo decide qué merece construirse. El trabajo se hace en un **trío de producto**: product manager, diseño y un ingeniero de referencia, que investigan, prototipan y deciden juntos.

**Product manager y product owner.** En Scrum, *product owner* es una responsabilidad centrada en maximizar el valor del backlog de un equipo. *Product management* es una disciplina más amplia: estrategia, descubrimiento, precios y viabilidad comercial. En muchos equipos el product manager asume también el papel de product owner. La coordinación de calendarios y dependencias entre áreas corresponde a la gestión de proyectos o de entrega.

**Los cuatro riesgos de producto.** Cagan resume en cuatro lo que puede fallar en una solución. El trío los aborda antes de comprometer toda la capacidad de ingeniería:

| Riesgo | Pregunta | Responsable principal | Validación temprana |
|---|---|---|---|
| Valor | ¿Lo elegirán o pagarán por ello? | Product manager | Entrevistas, pruebas de demanda |
| Usabilidad | ¿Sabrán usarlo sin fricción? | Diseño | Prototipos y pruebas de usabilidad |
| Factibilidad | ¿Podemos construirlo con nuestro tiempo, tecnología y escala? | Ingeniería | Spikes y pruebas de concepto |
| Viabilidad de negocio | ¿Funciona para legal, márgenes, ventas y soporte? | Product manager | Revisión con legal, finanzas y operaciones |

Cada riesgo tiene un responsable principal, pero ninguno se evalúa en solitario. Si ingeniería solo ve el diseño cuando ya está aprobado, o si legal revisa la semana del lanzamiento, el equipo paga el retrabajo completo.

## Ejemplo trabajado

Paula aplica el enfoque a la petición más urgente: «recordatorios por WhatsApp», que ventas promete a varios clientes.

1. **Del pedido al problema.** Paula pregunta qué problema resuelve. Detrás está el **absentismo**: las clínicas pierden de media el 12 % de sus citas porque el paciente no se presenta. Ese es el resultado que el equipo puede mover.
2. **Valor.** En ocho entrevistas, seis clínicas confirman que el absentismo les cuesta dinero, pero tres ya envían SMS manualmente y siguen teniendo ausencias. Quizá el problema no sea el canal, sino que no es fácil cancelar o cambiar la cita.
3. **Usabilidad.** El diseñador prueba un prototipo: el mensaje incluye botones de confirmar, cambiar y cancelar. Cinco de seis pacientes lo usan sin ayuda.
4. **Factibilidad.** La ingeniera de referencia comprueba en un spike de dos días que la plataforma de mensajería exige plantillas aprobadas y que el envío masivo tiene límites diarios.
5. **Viabilidad.** Con finanzas calculan el coste por mensaje frente al precio del plan. Con legal revisan el consentimiento de los pacientes para recibir mensajes.
6. **Decisión.** El trío propone recordatorios con opción de reprogramar, primero por SMS y correo, y WhatsApp como segunda fase. El objetivo es bajar el absentismo del 12 % al 8 %.

Ventas recibe una explicación clara: qué se hará, por qué y cómo se medirá el éxito.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| PM como redactor de tickets | Se construye sin validar el problema | Responder del valor y la viabilidad |
| PM como «mini director general» | Anula a diseño e ingeniería | Decidir en trío |
| Ingeniería solo al final | Se pierden soluciones y riesgos técnicos | Implicarla desde el descubrimiento |
| Medir solo entregas | No se sabe si sirvió | Medir resultados |
| Revisar legal y márgenes al final | Retrabajo o bloqueo | Validar la viabilidad pronto |
| Tratar los riesgos por separado | Cada área optimiza lo suyo | Revisarlos juntos en el trío |

## Criterio profesional

Quien gestiona producto con criterio convierte peticiones en problemas y problemas en resultados medibles. Trabaja en trío y aporta lo que sabe de clientes, datos, mercado y negocio, sin imponer soluciones. Aborda los cuatro riesgos antes de comprometer la capacidad del equipo y comunica con claridad qué se hará y por qué, también cuando la respuesta es «todavía no».

## Checklist

- [ ] Cada petición se traduce en un problema.
- [ ] El equipo tiene un resultado medible asignado.
- [ ] El trío decide junto qué construir.
- [ ] Ingeniería participa desde el descubrimiento.
- [ ] El riesgo de valor tiene evidencia de clientes.
- [ ] La usabilidad se ha probado con un prototipo.
- [ ] La factibilidad se ha comprobado con un spike.
- [ ] La viabilidad se ha revisado con legal y finanzas.

:::callout[Idea clave]{type="key"}
Un equipo empoderado recibe problemas, no listas de funcionalidades. El trío aborda los riesgos de valor, usabilidad, factibilidad y viabilidad antes de comprometer la capacidad de ingeniería.
:::
