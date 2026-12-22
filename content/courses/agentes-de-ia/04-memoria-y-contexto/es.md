---
title: Contexto y memoria en agentes de larga duración
slug: contexto-y-memoria-en-agentes
objective: Implementar la gestión del contexto de un agente de larga duración limpiando resultados antiguos, descartando historial y protegiendo la información clave.
minutes: 55
---

## Situación real

Eres ingeniero de IA en una empresa de software como servicio. El agente de diagnóstico investiga incidencias leyendo registros, métricas y despliegues; una investigación típica dura dos horas y hace unas **180 llamadas a herramientas**. Alrededor de la llamada 60, la ventana de 200 000 tokens se llena con salidas de registros, la calidad cae en picado y el agente **vuelve a comprobar hipótesis que ya había descartado**. A veces incluso olvida el objetivo inicial. El equipo de SRE te pide que el agente aguante investigaciones largas sin perder el hilo ni disparar el coste.

## El concepto

El contexto de un modelo es un recurso finito y, además, **se degrada**: con contextos muy largos, el modelo presta peor atención a lo que hay en medio. La **ingeniería de contexto para agentes** decide qué se queda, qué se resume y qué se guarda fuera de la ventana. Las técnicas más usadas:

| Técnica | Qué hace | Cuándo usarla |
|---|---|---|
| **Limpieza de resultados de herramientas** | Sustituye salidas antiguas por un marcador breve («resultado eliminado») | Salidas grandes que ya cumplieron su función |
| **Compactación** | Resume el historial antiguo en un resumen estructurado y conserva lo reciente | Conversaciones largas con decisiones que hay que recordar |
| **Notas externas** | El agente escribe hipótesis, decisiones y pendientes en un archivo o una base de datos y los relee | Tareas de horas o de varias sesiones |
| **Subagentes** | Un agente auxiliar explora con su propio contexto y devuelve un resumen condensado | Exploraciones amplias que ensuciarían el contexto principal |
| **Carga bajo demanda** | Se guardan identificadores o rutas, y el contenido se carga solo cuando hace falta | Documentos, archivos y registros grandes |
| **Capacidades por divulgación progresiva** | El agente ve solo el nombre y la descripción de cada capacidad y carga las instrucciones completas al usarla | Agentes con muchas habilidades disponibles |

Hay información que **nunca** debe salir del contexto: el prompt del sistema, el objetivo de la tarea, las decisiones marcadas como importantes y el último mensaje. El resto se gestiona por antigüedad y por tamaño.

La **memoria a largo plazo** (preferencias de un usuario, hechos aprendidos entre sesiones) es otra cosa: datos persistentes que el agente lee y escribe. Por eso es un objetivo de ataque: el OWASP Top 10 for Agentic Applications la recoge como **ASI06 Memory & Context Poisoning**. Lo que se escribe en memoria se valida, se aísla por usuario y lleva su procedencia.

## Ejemplo trabajado

**Paso 1. Fijar umbrales.** Con una ventana de 200 000 tokens, la gestión se activa al 70 % de ocupación (140 000 tokens) para dejar margen a la salida y al razonamiento.

**Paso 2. Marcar lo protegido.** El prompt del sistema, el mensaje con el objetivo (*pinned*) y el último mensaje no se tocan nunca.

**Paso 3. Limpiar primero lo barato.** Los resultados de herramientas antiguos se sustituyen por un marcador de unos 20 tokens, de más antiguo a más reciente, conservando los dos resultados más recientes, que el modelo probablemente todavía usa. Cada limpieza es reversible: el agente puede volver a pedir la herramienta si la necesita.

**Paso 4. Descartar solo si no basta.** Si tras limpiar sigue por encima del presupuesto, se descartan los mensajes más antiguos no protegidos hasta caber. Antes de descartar, un resumen de las decisiones se escribe en `NOTES.md`.

**Paso 5. Informar.** La función devuelve qué se limpió, qué se descartó, los tokens finales y si cabe. Si ni siquiera lo protegido cabe, lo dice (`fits: false`) en lugar de romper el objetivo.

En la práctica implementarás este algoritmo como función pura. Con él, el agente de diagnóstico mantiene el coste por investigación estable y deja de repetir comprobaciones porque las decisiones viven en sus notas.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Recortar el historial por el principio a ciegas | El agente olvida su objetivo o el prompt del sistema | Proteger sistema, objetivo y decisiones fijadas |
| Resumir todo en cada turno | Coste extra y pérdida de detalles recientes | Compactar solo al superar un umbral y conservar lo reciente |
| Borrar el último resultado de herramienta | El agente repite la misma llamada | Conservar los resultados más recientes |
| Separar una llamada de herramienta de su resultado | Errores de formato o razonamiento incoherente | Limpiar o descartar llamada y resultado como una unidad |
| Escribir en memoria todo lo que dice el modelo | Instrucciones maliciosas persisten entre sesiones | Validar, aislar por usuario y registrar la procedencia |
| Usar subagentes para tareas pequeñas | Coste multiplicado sin ganancia | Subagentes solo para exploraciones amplias e independientes |

## Criterio profesional

- **Empieza por lo reversible.** Limpiar resultados de herramientas pierde poca información porque se pueden volver a pedir; resumir y descartar pierden más.
- **Notas antes que memoria mágica.** Un archivo de notas estructurado (hipótesis, descartes, pendientes) es auditable y fácil de depurar.
- **La memoria persistente es un dato personal.** Aplica retención, derecho de borrado y control de acceso como en cualquier otro dato.
- **Mide el efecto.** Compara tasa de éxito, pasos y coste de tareas largas con y sin cada técnica; algunas mejoran el coste y empeoran la calidad.

## Checklist

- [ ] La gestión del contexto se activa con un umbral que deja margen para la salida.
- [ ] El prompt del sistema, el objetivo y el último mensaje están protegidos.
- [ ] Limpio resultados antiguos de herramientas antes de descartar mensajes.
- [ ] Las decisiones importantes se guardan en notas antes de descartar historial.
- [ ] La memoria persistente se valida, se aísla por usuario y registra su procedencia.
- [ ] Mido éxito, pasos y coste de tareas largas antes y después de cada cambio.

:::callout[Idea clave]{type="key"}
El contexto de un agente es un presupuesto: protege lo esencial, limpia primero lo que se puede recuperar, descarta solo lo antiguo y guarda fuera de la ventana lo que debe sobrevivir.
:::
