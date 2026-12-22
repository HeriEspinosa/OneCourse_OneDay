---
title: Model Context Protocol (MCP)
slug: model-context-protocol-mcp
objective: Configurar un servidor MCP remoto eligiendo roles, primitivas, transporte y autorización adecuados, con controles frente a servidores y herramientas maliciosos.
minutes: 55
---

## Situación real

Eres ingeniera de plataforma en una empresa que vende un CRM a 2 000 organizaciones. Sus clientes usan asistentes de IA distintos (de escritorio, en el editor de código, dentro de su intranet) y todos piden lo mismo: «que mi asistente consulte mis oportunidades y cree tareas en el CRM». Hasta ahora el equipo construyó una integración a medida por asistente: tres desarrollos, tres modelos de autenticación y tres formas de fallar. Dirección quiere **un único servidor MCP remoto**, desplegado en seis réplicas, y seguridad exige que ningún cliente pueda ver datos de otro y que nada se cree sin confirmación.

## El concepto

Sin un estándar, conectar N asistentes con M servicios exige N × M integraciones. El **Model Context Protocol (MCP)**, publicado como estándar abierto en noviembre de 2024 y gobernado desde diciembre de 2025 por la Agentic AI Foundation (Linux Foundation), define una forma común: escribes **un servidor MCP** y funciona con cualquier aplicación compatible.

| Rol | Qué es | Ejemplo |
|---|---|---|
| **Host** | La aplicación de IA con la que trabaja la persona | Un asistente de escritorio o un editor |
| **Cliente** | El conector, dentro del host, que habla con un servidor | Uno por servidor conectado |
| **Servidor** | El programa que expone capacidades | El servidor MCP del CRM |

El servidor ofrece tres **primitivas**, que se distinguen por quién decide usarlas:

- **Tools**: funciones que decide invocar el **modelo** (crear una tarea, buscar contactos).
- **Resources**: datos que la **aplicación** lee y añade como contexto (el esquema del *pipeline* de ventas).
- **Prompts**: plantillas que elige la **persona** («preparar la reunión con este cliente»).

Los mensajes son **JSON-RPC 2.0** sobre dos transportes: **stdio** para servidores locales y **Streamable HTTP** para remotos, con autorización basada en **OAuth 2.1**. El antiguo transporte HTTP+SSE está obsoleto, con un año de transición.

La revisión vigente, **2026-07-28**, cambió el protocolo de raíz:

- **Núcleo sin estado.** Desaparecen el intercambio `initialize` y la cabecera `Mcp-Session-Id`. Cada petición lleva en `_meta` su versión del protocolo, la identidad del cliente y sus capacidades, así que cualquier réplica puede atenderla. Existe un `server/discover` opcional para conocer capacidades de antemano.
- **Peticiones de varias vueltas.** Si el servidor necesita un dato de la persona (confirmar una acción, elegir entre opciones), responde con `resultType: "input_required"` y el cliente repite la llamada original con las respuestas en `inputResponses`. Sustituye a las peticiones iniciadas por el servidor.
- **Enrutado por cabeceras.** Las peticiones HTTP incluyen `Mcp-Method` y `Mcp-Name`, de modo que un *gateway* puede limitar o auditar por herramienta sin leer el cuerpo.
- **Listas cacheables**: las respuestas de `tools/list` y similares llevan `ttlMs` y `cacheScope`.
- **Autorización reforzada**: el cliente valida el emisor (`iss`) de la respuesta de autorización (RFC 9207), las credenciales quedan ligadas al emisor que las creó y el registro dinámico de clientes queda obsoleto en favor de los *Client ID Metadata Documents*.
- **Extensiones**: tareas de larga duración, MCP Apps y autorización gestionada por la empresa. **Roots, Sampling y Logging** quedan obsoletos: siguen funcionando al menos doce meses, pero las implementaciones nuevas no deben adoptarlos.

## Ejemplo trabajado

**Paso 1. Primitivas.** Tools: `search_contacts` y `get_deal` (lectura) y `create_task` (escritura). Resource: el esquema de etapas del *pipeline*. Prompt: «preparar reunión con cliente».

**Paso 2. Despliegue.** Streamable HTTP detrás de un balanceador, seis réplicas sin sesiones pegajosas: el protocolo sin estado lo permite. Si una herramienta necesita continuidad, devuelve un identificador explícito que el modelo pasa en la siguiente llamada.

**Paso 3. Autorización.** OAuth 2.1 con el servidor de autorización del CRM, *scopes* mínimos (`crm.read` y `crm.tasks.write`) y tokens emitidos para la audiencia del servidor MCP. Cuando el servidor llama a la API interna del CRM, usa sus propias credenciales o un intercambio de token; **nunca reenvía** el token del usuario a otro servicio.

**Paso 4. Confirmación.** `create_task` responde `input_required` con un resumen («Crear tarea "Enviar propuesta" para Acme, vence el 15/01») y solo crea la tarea cuando el cliente repite la llamada con la confirmación.

**Paso 5. Operación.** El *gateway* aplica límites por herramienta con `Mcp-Method` y `Mcp-Name`, y cada llamada queda registrada con organización, herramienta y resultado.

Esta misma plataforma ofrece su servidor MCP en `/mcp`, con herramientas de búsqueda de cursos y rutas.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Guardar estado de sesión en memoria de una réplica | Errores aleatorios al escalar a varias réplicas | Protocolo sin estado e identificadores explícitos |
| Reenviar el token del usuario a otras APIs | Un servidor comprometido actúa como el usuario en todas partes | Credenciales propias o intercambio de token con audiencia correcta |
| Instalar servidores de terceros sin revisar | Herramientas con instrucciones ocultas en su descripción | Fuentes confiables, versiones fijadas y revisión de descripciones |
| Aceptar cambios de descripción sin aviso | Una herramienta aprobada cambia su comportamiento tras una actualización | Detectar cambios y volver a aprobarlos |
| Credenciales de administrador para todo | Un fallo expone todas las organizaciones | *Scopes* mínimos por herramienta y por organización |
| Adoptar Sampling en un servidor nuevo | Dependencia de una capacidad obsoleta | Usar peticiones de varias vueltas o tu propio modelo |

## Criterio profesional

- **¿MCP o integración directa?** Si tu herramienta solo la usará tu propia aplicación, una llamada de herramienta directa es más simple. MCP compensa cuando quieres que **muchos hosts** usen tus capacidades sin integraciones a medida.
- **Un servidor MCP es código con acceso.** Trátalo como cualquier dependencia: revisión, versiones fijadas, mínimo privilegio y monitorización.
- **El host es la última línea de defensa**: debe mostrar qué herramienta se ejecuta y con qué argumentos, y pedir aprobación para acciones con efectos.
- **Sigue la especificación.** Fija la versión del SDK, lee el registro de cambios de cada revisión y planifica las migraciones dentro de la ventana de transición.

## Checklist

- [ ] Elegí la primitiva correcta según quién decide: modelo, aplicación o persona.
- [ ] El servidor remoto usa Streamable HTTP sin estado y escala sin sesiones pegajosas.
- [ ] La autorización usa OAuth 2.1, *scopes* mínimos y validación del emisor, sin reenviar tokens.
- [ ] Las acciones con efectos piden confirmación mediante `input_required`.
- [ ] Los servidores de terceros están revisados, con versiones fijadas y alerta ante cambios de descripción.
- [ ] No adopto capacidades obsoletas (Roots, Sampling, Logging) en servidores nuevos.

:::callout[Idea clave]{type="key"}
MCP convierte N × M integraciones en un servidor estándar, pero un servidor MCP es código con acceso: sin estado para escalar, con mínimo privilegio, sin reenviar tokens y con confirmación humana para todo lo que tenga efectos.
:::
