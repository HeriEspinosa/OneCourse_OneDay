---
title: Model Context Protocol (MCP)
slug: model-context-protocol-mcp
objective: Distinguir los roles y primitivas de MCP para conectar un asistente con herramientas, recursos y prompts de forma segura.
minutes: 45
---

## El problema que resuelve

Sin un estándar, cada aplicación de IA necesitaría una integración a medida con cada sistema: N asistentes × M servicios. El **Model Context Protocol (MCP)**, publicado por Anthropic en noviembre de 2024 como estándar abierto, define una forma común de conectar asistentes con herramientas y datos: escribes **un servidor MCP** y funciona con cualquier aplicación compatible. En diciembre de 2025 el protocolo pasó a la **Agentic AI Foundation**, bajo la Linux Foundation, y lo admiten los principales asistentes y editores.

## Roles

| Rol | Qué es | Ejemplo |
|---|---|---|
| **Host** | La aplicación de IA con la que trabaja la persona | Un asistente de escritorio, un editor de código |
| **Cliente** | El conector, dentro del host, que habla con un servidor | Uno por cada servidor conectado |
| **Servidor** | El programa que expone capacidades | Un servidor de GitHub, de tu base de datos, de tu CRM |

Los mensajes viajan en **JSON-RPC 2.0** sobre dos transportes: **stdio** (servidor local, como un proceso hijo) y **Streamable HTTP** (servidor remoto). Para servidores remotos, la autorización se basa en **OAuth 2.1**.

## Lo que cambió en la especificación 2026-07-28

La revisión vigente del protocolo (28 de julio de 2026) lo hizo **sin estado**, para que un servidor remoto escale como cualquier API HTTP:

- **Sin apretón de manos ni sesiones:** desaparecen `initialize` y la cabecera `Mcp-Session-Id`. **Cada petición** lleva su versión del protocolo y las capacidades del cliente, así que cualquier réplica del servidor puede atenderla. Si necesitas recordar algo entre llamadas, la herramienta devuelve un identificador explícito y el modelo lo pasa en la siguiente llamada.
- **Peticiones de varias vueltas:** si a mitad de una llamada el servidor necesita un dato de la persona (por ejemplo, confirmar un importe), responde `input_required` y el cliente repite la petición con la respuesta.
- **Autorización reforzada:** el cliente debe validar el emisor (`iss`) de la respuesta de autorización y no reutilizar credenciales con otro servidor de autorización.
- **Extensiones:** las capacidades opcionales (tareas de larga duración, apps) se anuncian como extensiones; *sampling* y *roots* quedan obsoletas.

Si mantienes un servidor, actualiza el SDK: la versión anterior (2025-11-25) sigue funcionando durante la transición, pero las novedades solo llegan a la nueva.

## Las tres primitivas del servidor

- **Tools (herramientas):** funciones que el **modelo** decide invocar (crear una incidencia, consultar un pedido).
- **Resources (recursos):** datos que la **aplicación** puede leer y pasar como contexto (un archivo, un esquema de base de datos).
- **Prompts:** plantillas reutilizables que **la persona** elige (por ejemplo, «revisar este Pull Request»).

Esta misma plataforma ofrece su servidor MCP en `/mcp`, con herramientas de búsqueda de cursos y rutas.

## Seguridad: un servidor MCP es código con acceso

| Riesgo | Defensa |
|---|---|
| Servidor de terceros malicioso o comprometido | Instala solo servidores de fuentes confiables y fija versiones |
| **Envenenamiento de herramientas**: descripciones con instrucciones ocultas para el modelo | Revisa las descripciones; muéstralas a la persona; desconfía de cambios inesperados |
| Inyección de prompts desde recursos (un documento que dice «ignora tus instrucciones») | Trata el contenido como datos no confiables; confirma las acciones sensibles |
| Permisos excesivos | Credenciales de mínimo privilegio por servidor; nunca reenvíes el token del usuario a otros servicios |

:::callout[El host debe pedir permiso]{type="tip"}
Un buen host muestra qué herramienta se va a ejecutar y con qué argumentos, y pide aprobación para las acciones con efectos. Esa confirmación es tu última línea de defensa.
:::
