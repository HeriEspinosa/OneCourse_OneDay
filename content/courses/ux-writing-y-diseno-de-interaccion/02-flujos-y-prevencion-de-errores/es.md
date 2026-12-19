---
title: Flujos, prevención de errores y carga cognitiva
slug: flujos-y-prevencion-de-errores
objective: Diseñar flujos que previenen errores mediante divulgación progresiva, defaults inteligentes y confirmación proporcional al riesgo.
minutes: 45
---

## Deslices frente a equivocaciones y carga cognitiva

Prevenir un fallo mediante el diseño del flujo siempre es superior a explicarlo después (heurística #5 de Nielsen). Don Norman distingue dos causas raíz que requieren defensas distintas:

- **Deslices (*slips*):** la persona tenía la intención correcta, pero falló en la ejecución por automatismo, fatiga o controles demasiado cercanos (por ejemplo, pulsar `Eliminar` en lugar de `Archivar`). Se previenen con separación visual, restricciones de entrada y **deshacer**.
- **Equivocaciones (*mistakes*):** la persona actuó con un modelo mental erróneo porque la interfaz no comunicó consecuencias ni reglas (por ejemplo, suponer que pausar un plan borra el historial). Se previenen con estructura clara, vista previa del impacto y microcopy preciso.

Cada opción irrelevante añade **carga cognitiva** (ley de Hick) y eleva la probabilidad de error. Elimina campos opcionales innecesarios, agrupa tareas largas en pasos breves y evita repetir información ya introducida en la misma sesión (**WCAG 2.2 SC 3.3.7 Entrada redundante**).

## Divulgación progresiva y defaults inteligentes

La **divulgación progresiva** muestra primero las opciones esenciales que cubren la mayoría de los casos (cerca del 80 % de las tareas) y desplaza ajustes avanzados —como delimitadores CSV, cabeceras de webhook o zonas horarias personalizadas— a un panel secundario desplegable. Así mantienes limpia la ruta principal sin privar de control a usuarios expertos; la regla es nunca ocultar controles críticos tras tres niveles anidados.

Los **defaults inteligentes** preseleccionan la opción más segura, frecuente y beneficiosa para el usuario (por ejemplo, visibilidad privada al crear un documento, idioma según la configuración regional o fechas coherentes en un selector). Combínalos con **entrada indulgente y restricciones**: acepta espacios o guiones en tarjetas y teléfonos, deshabilita fechas pasadas en reservas y valida en `blur` o tras corregir un fallo, no en rojo desde la primera tecla (*reward early, punish late*).

- ✗ **Flujo propenso a error:** mostrar 18 campos en una sola pantalla, validar en rojo al primer carácter y exigir formato estricto sin espacios.
- ✓ **Flujo preventivo:** pedir solo 4 datos esenciales, mostrar opciones avanzadas bajo demanda, normalizar formato automáticamente y validar al salir del campo.

## Confirmación proporcional al riesgo: deshacer frente a modales

Pedir «¿Estás seguro?» para cada acción trivial genera **fatiga de modales**: las personas memorizan el clic en `Confirmar` y terminan aceptando incluso borrados catastróficos sin leer. Calibra la fricción según reversibilidad e impacto:

| Nivel de riesgo | Ejemplos | Patrón de interacción recomendado |
|---|---|---|
| **Bajo (reversible al instante)** | Archivar ticket, quitar etiqueta, mover tarjeta | Ejecutar de inmediato + *toast* accesible con **Deshacer** (5–10 s y atajo :kbd[Ctrl+Z]) |
| **Medio (afecta a terceros o cuesta revertir)** | Enviar boletín a 500 clientes, publicar cambios | Resumen previo de impacto (`Enviar a 500 contactos`) o ventana corta de cancelación |
| **Alto (irreversible, legal o financiero)** | Borrar entorno de producción, revocar clave API, transferir fondos | Confirmación deliberada (**WCAG 2.2 SC 3.3.4**): detalle de consecuencias, escritura de confirmación y botón destructivo sin foco inicial |

:::callout[Regla de oro contra la fatiga de modales]{type="warning"}
Nunca interpongas un modal de confirmación cuando **Deshacer** resuelve el desliz de forma segura. Reserva las barreras explícitas para acciones irreversibles o con impacto financiero, legal o sobre datos compartidos.
:::
