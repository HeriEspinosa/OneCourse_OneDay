---
title: Flujos, prevención de errores y carga cognitiva
slug: flujos-y-prevencion-de-errores
objective: Diseñar flujos que previenen errores mediante divulgación progresiva, defaults inteligentes y confirmación proporcional al riesgo.
minutes: 50
---

## Situación real

En PulseFlow, el formulario para crear una integración tiene 18 campos en una sola pantalla y marca en rojo cada campo desde la primera tecla. El 41 % de quienes empiezan lo abandonan. Además, cada acción pide confirmación con «¿Estás seguro?», incluso archivar una tarea. El mes pasado, un cliente borró el espacio de trabajo de producción pulsando «Confirmar» por costumbre: llevaba meses aceptando diálogos sin leerlos. Irene y Diego deben rediseñar el flujo para prevenir errores, no solo explicarlos.

## El concepto

**Prevenir es mejor que explicar.** La heurística número 5 de Nielsen lo dice: es mejor un diseño que evite el error que un buen mensaje después. Don Norman distingue dos tipos de error que piden defensas distintas:

- **Deslices:** la intención era correcta, pero la ejecución falla por automatismo, cansancio o controles demasiado juntos, como pulsar `Eliminar` en lugar de `Archivar`. Se previenen con separación visual, restricciones y la opción de **deshacer**.
- **Equivocaciones:** la persona actúa con un modelo mental erróneo porque la interfaz no comunicó las consecuencias, por ejemplo al creer que pausar un plan borra el historial. Se previenen con estructura clara, una vista previa del impacto y textos precisos.

**Carga cognitiva.** Cada opción irrelevante añade carga y alarga la decisión, como describe la ley de Hick. Conviene eliminar campos opcionales innecesarios, dividir tareas largas en pasos breves y no pedir dos veces lo mismo en una sesión (WCAG 2.2, criterio 3.3.7, entrada redundante).

**Divulgación progresiva.** Se muestran primero las opciones esenciales, que cubren la mayoría de los casos, y los ajustes avanzados (delimitadores CSV, cabeceras de webhook, zonas horarias) quedan en un panel desplegable. La ruta principal queda limpia sin quitar control a los usuarios expertos. Nunca se esconden controles críticos tras varios niveles.

**Defaults inteligentes.** Se preselecciona la opción más segura, frecuente y beneficiosa para la persona: visibilidad privada al crear un documento, idioma según la configuración regional o fechas coherentes. Un default que beneficia al negocio a costa del usuario ya no es inteligente: es un patrón oscuro.

**Entrada indulgente.** Se aceptan espacios o guiones en tarjetas y teléfonos y se normalizan después; se deshabilitan las fechas imposibles; y se valida al salir del campo, no desde la primera tecla. La regla es «premiar pronto, castigar tarde»: confirmar en cuanto el dato es correcto y señalar el error solo cuando la persona termina.

**Confirmación proporcional al riesgo.** Pedir «¿Estás seguro?» para todo genera **fatiga de diálogos**: se memoriza el clic y se acepta incluso lo catastrófico.

| Riesgo | Ejemplos | Patrón recomendado |
|---|---|---|
| Bajo, reversible | Archivar, quitar una etiqueta, mover una tarjeta | Ejecutar y mostrar un aviso accesible con **Deshacer** durante 5–10 segundos |
| Medio, afecta a terceros | Enviar un boletín a 500 clientes, publicar cambios | Resumen previo del impacto o una ventana corta de cancelación |
| Alto, irreversible | Borrar producción, revocar una clave API, transferir fondos | Confirmación deliberada: consecuencias explícitas, escribir el nombre del recurso y el botón destructivo sin foco inicial |

Para las acciones legales o financieras, WCAG 2.2 (criterio 3.3.4) pide que sean reversibles, se verifiquen o se confirmen.

## Ejemplo trabajado

1. **Diagnóstico.** La analítica muestra que el 70 % de las integraciones usan los valores por defecto en 14 de los 18 campos.
2. **Divulgación progresiva.** El formulario pasa a 4 campos esenciales y un panel «Opciones avanzadas».
3. **Defaults y entrada indulgente.** La zona horaria se toma de la cuenta, la URL acepta espacios al principio y al final, y la validación se hace al salir del campo.
4. **Confirmaciones.** Archivar y mover pasan a ejecutarse con **Deshacer**. Borrar un espacio de trabajo exige escribir su nombre, muestra «Se eliminarán 312 proyectos y 9 integraciones» y deja el foco en `Cancelar`.
5. **Resultado.** El abandono del formulario baja del 41 % al 17 %, y en seis meses no hay ningún borrado accidental de un espacio de trabajo.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Todos los campos a la vez | Carga cognitiva y abandono | Divulgación progresiva |
| Validar desde la primera tecla | Castiga antes de tiempo | Validar al salir del campo |
| Formatos estrictos | Errores evitables | Aceptar y normalizar |
| Confirmar cada acción | Fatiga de diálogos | Deshacer para lo reversible |
| Confirmación débil en lo irreversible | Borrados catastróficos | Consecuencias explícitas y escribir el nombre |
| Defaults en beneficio del negocio | Rompen la confianza | La opción más segura para la persona |

## Criterio profesional

Quien diseña flujos con criterio busca que el error no llegue a ocurrir: reduce opciones, ordena la información, elige defaults pensando en la persona y acepta entradas flexibles. Ajusta la fricción al riesgo real: deshacer para lo reversible y confirmaciones deliberadas solo para lo irreversible, de modo que cada diálogo que aparece merezca ser leído.

## Checklist

- [ ] Se distingue entre deslices y equivocaciones.
- [ ] El flujo muestra solo lo esencial al principio.
- [ ] Los ajustes avanzados están a un clic.
- [ ] Los defaults son los más seguros para la persona.
- [ ] La entrada acepta formatos flexibles.
- [ ] La validación ocurre al salir del campo.
- [ ] Lo reversible usa deshacer, no confirmación.
- [ ] Lo irreversible exige una confirmación deliberada.

:::callout[Idea clave]{type="key"}
No pongas un diálogo de confirmación donde Deshacer resuelve el error. Reserva las barreras para lo irreversible y para lo que tiene impacto legal, financiero o sobre datos compartidos.
:::
