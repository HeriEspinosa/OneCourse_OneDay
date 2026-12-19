---
title: Priorización de vulnerabilidades con EPSS v4 y respuesta ante incidentes
slug: priorizacion-epss-y-respuesta-a-incidentes
objective: Priorizar vulnerabilidades combinando CVSS, EPSS v4 y CISA KEV para dirigir la contención, rotación de credenciales y comunicación de un incidente.
minutes: 50
---

## Por qué priorizar solo por CVSS colapsa al equipo

**CVSS** mide la severidad técnica teórica de una vulnerabilidad si llegara a explotarse, no la probabilidad de que alguien la ataque. Más de la mitad de los CVE publicados reciben puntuación alta o crítica, pero solo una pequeña fracción se explota en producción. Parchear a ciegas todo lo que supere CVSS 9.0 satura a ingeniería mientras un fallo CVSS 7.8 bajo ataque activo queda esperando en el backlog.

## El modelo de triaje de tres señales

Una priorización madura combina evidencia de ataque, probabilidad estadística y contexto real de exposición:

- **CISA KEV (*Known Exploited Vulnerabilities*):** señal binaria de explotación confirmada en el mundo real. Si el componente es alcanzable en producción, sube de inmediato a emergencia.
- **EPSS v4** (publicado por FIRST en marzo de 2025): modelo probabilístico que estima entre `0` y `1` la probabilidad de explotación real en los próximos **30 días**, cubriendo más de 12 000 vulnerabilidades mensuales con telemetría ampliada de amenazas y exploits públicos.
- **Alcanzabilidad y exposición (VEX + criticidad del activo):** comprueba si la función vulnerable realmente se invoca en ejecución, si el servicio está expuesto a internet y qué privilegios IAM o datos sensibles maneja.

| Señal combinada | Prioridad | Acción operativa |
|---|---|---|
| En **CISA KEV** + servicio expuesto y alcanzable | **P0 (horas)** | Contener, parchear de inmediato y buscar indicadores de compromiso |
| **EPSS v4 ≥ 0,20** + expuesto y alcanzable | **P1 (24–72 h)** | Aplicar parche verificado o mitigación virtual temporal (WAF/política) |
| **CVSS ≥ 9,0** pero **EPSS < 0,05**, fuera de KEV e interno | **P2 (siguiente sprint)** | Planificar actualización ordinaria sin fatiga de guardias |
| No alcanzable verificado en **VEX** | **Baja / documentar** | Registrar estado `not_affected` y actualizar en mantenimiento rutinario |

## Respuesta ante incidentes en la nube: el orden importa

Cuando confirmas explotación activa, improvisar destruye pruebas o amplía el radio de impacto. Ejecuta cuatro fases en secuencia estricta:

1. **Preservar y contener:** captura CloudTrail, logs del servicio y flujo de red antes de destruir pods o instancias; aísla el tráfico saliente (*egress*) y revoca sesiones IAM activas mediante denegación por `aws:TokenIssueTime`.
2. **Cerrar el vector y buscar persistencia:** despliega una imagen parcheada construida desde fuente limpia y verificada con firma/SLSA; audita si el atacante creó usuarios IAM, roles de respaldo o reglas modificadas en CI.
3. **Rotar credenciales:** rota llaves, secretos y certificados **después** de cerrar el vector de entrada y revocar sesiones; hacerlo antes permite al atacante capturar las credenciales nuevas en segundos.
4. **Comunicar con hechos:** entrega informes breves con marca de tiempo a dirección y Legal/DPO (para evaluar plazos regulatorios como 72 h bajo GDPR), notifica el alcance confirmado a clientes afectados y cierra con un postmortem sin culpas.

```json
{
  "Effect": "Deny",
  "Action": "*",
  "Resource": "*",
  "Condition": {
    "DateLessThan": { "aws:TokenIssueTime": "2026-12-19T10:15:00Z" }
  }
}
```

## Antipatrones frecuentes

- ✗ **Borrar pods comprometidos para «limpiar» antes de capturar logs** → ✓ Aislar la red, volcar evidencia forense y luego reemplazar con artefactos limpios.
- ✗ **Rotar secretos mientras el servicio vulnerable sigue expuesto** → ✓ Cerrar primero la brecha y revocar sesiones activas antes de rotar.
- ✗ **Ocultar un acceso confirmado o enviar comunicados optimistas sin terminar el análisis forense** → ✓ Informar solo hechos verificados con hora exacta del siguiente corte.

:::callout[Contén antes de rotar, preserva antes de destruir]{type="warning"}
Terminar una instancia comprometida sin capturar telemetría borra la única prueba del alcance real de la brecha. Y rotar secretos con la puerta abierta solo entrega credenciales frescas al atacante.
:::
