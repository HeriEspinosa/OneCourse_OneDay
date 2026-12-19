---
title: Las 5 métricas DORA, el marco SPACE y la Ley de Goodhart
slug: metricas-dora-y-space
objective: Diagnosticar la salud de entrega de un equipo combinando las 5 métricas DORA y el marco SPACE sin inducir gaming ni sesgos por la Ley de Goodhart.
minutes: 50
---

## Por qué fallan las métricas ingenuas de ingeniería

Medir ingeniería por líneas de código, puntos de historia o cantidad de commits distorsiona el trabajo real: premia inflar cambios, fragmentar entregas artificialmente y descuidar la arquitectura. Para diagnosticar el sistema de entrega con rigor empírico, el estándar de la industria combina las **5 métricas DORA** (sistema de entrega) con el **marco SPACE** (sostenibilidad y productividad multidimensional).

## Las 5 métricas DORA vigentes

La investigación de DORA (Google Cloud) demostró que velocidad y estabilidad no son polos opuestos: los equipos de alto desempeño mejoran ambas reduciendo el tamaño de los lotes y automatizando pruebas y despliegues. Al cuarteto clásico se sumó una quinta métrica clave, **Deployment Rework Rate**, que hace visible el coste oculto de apagar fuegos en producción.

| Métrica DORA | Eje | Qué mide exactamente | Qué alerta su deterioro |
|---|---|---|---|
| **Deployment Frequency** | Flujo (*Throughput*) | Frecuencia con la que el equipo despliega cambios con éxito a producción | Lotes gigantes, miedo a desplegar o aprobaciones manuales |
| **Lead Time for Changes** | Flujo (*Throughput*) | Tiempo desde que un commit entra al repositorio hasta llegar a producción | Revisiones bloqueadas, CI lento o dependencias entre squads |
| **Failed Deployment Recovery Time** | Estabilidad | Tiempo en restaurar el servicio tras un **despliegue fallido** (no caídas ajenas) | Rollbacks manuales, falta de *feature flags* o baja observabilidad |
| **Change Fail Rate** | Estabilidad | Porcentaje de despliegues que causan degradación o fallo en producción | Pruebas frágiles, acoplamiento entre módulos o falta de *canary* |
| **Deployment Rework Rate** | Estabilidad | Porcentaje de despliegues **no planificados** dedicados a corregir incidentes o regresiones | Deuda técnica activa devorando capacidad planificada |

**Change Fail Rate** y **Deployment Rework Rate** se complementan: si un único despliegue defectuoso obliga a lanzar cuatro *hotfixes* urgentes para estabilizar el sistema, el Change Fail Rate registra un fallo, mientras que el Deployment Rework Rate expone que gran parte del esfuerzo real del equipo se fue en retrabajo reactivo.

## El marco SPACE: productividad en cinco dimensiones

Incluso con métricas DORA saludables, un equipo puede sostener la velocidad a base de horas extra y desgaste. El marco **SPACE** (Forsgren et al.) corrige ese punto ciego exigiendo combinar **al menos tres dimensiones**, mezclando telemetría objetiva con encuestas breves al equipo:

- **Satisfaction and well-being:** satisfacción con herramientas, carga cognitiva y señales tempranas de *burnout*.
- **Performance:** impacto en el usuario y resultados de negocio (fiabilidad, conversión, retención), nunca volumen de código.
- **Activity:** conteo de acciones (PRs, despliegues, revisiones); útil solo como contexto junto a otras dimensiones.
- **Communication and collaboration:** latencia en *code reviews*, calidad documental y fluidez entre equipos.
- **Efficiency and flow:** tiempo de foco sin interrupciones, estabilidad de CI y minimización de *handoffs*.

## La Ley de Goodhart y el uso ético de métricas

La **Ley de Goodhart** advierte que *«cuando una medida se convierte en objetivo, deja de ser una buena medida»*. Usar métricas DORA o de actividad para **rankear individuos** o calcular bonos destruye al equipo: incentiva partir cambios triviales en diez PRs, evitar tareas de deuda técnica complejas, dejar de mentorizar y ocultar incidentes para maquillar el Change Fail Rate.

- `✗` Publicar un ranking semanal de ingenieros por número de PRs fusionados y atar el bono trimestral al Lead Time individual.
- `✓` Revisar en equipo las 5 métricas DORA junto a una encuesta trimestral SPACE (foco, fricción en CI, bienestar) para financiar mejoras del sistema.

:::callout[Métricas para diagnosticar sistemas, jamás para juzgar personas]{type="warning"}
Las métricas DORA y SPACE miden la salud del **sistema sociotécnico** a nivel de equipo o flujo de valor. En el instante en que un Engineering Manager las usa como marcador individual, pierde tanto la confianza del equipo como la validez de los datos.
:::
