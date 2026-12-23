---
title: GitOps, Helm y operación del clúster
slug: gitops-y-operacion
objective: Organizar despliegues con Helm o Kustomize y GitOps, y planificar actualizaciones del clúster sin cortes.
minutes: 50
---

## Situación real

Gabriel hereda la plataforma de una aseguradora con tres clústeres: desarrollo, preproducción y producción. Nadie sabe con certeza qué corre en cada uno. Los despliegues se hacen con `kubectl apply` desde los portátiles de cuatro personas, los manifiestos se copian y pegan entre entornos con pequeñas diferencias y, cuando algo falla en producción, alguien lo arregla con `kubectl edit` y olvida llevar el cambio al repositorio.

Además, los tres clústeres siguen en Kubernetes 1.34, que ya no recibe parches de seguridad, y la entrada de tráfico depende de Ingress NGINX, retirado en marzo de 2026. La dirección quiere un plan concreto: cómo saber en todo momento qué hay desplegado, cómo promover cambios entre entornos con revisión y cómo llegar a una versión soportada sin interrumpir la contratación de pólizas.

## El concepto

**Empaquetar la configuración.** Copiar manifiestos entre entornos multiplica las diferencias accidentales. Hay dos enfoques habituales para evitarlo:

| Herramienta | Enfoque | Cuándo encaja |
|---|---|---|
| **Kustomize** | Una base común y *overlays* por entorno que parchean solo lo que cambia | Aplicaciones propias con pocas variaciones |
| **Helm** | *Charts* con plantillas y valores por entorno, versionados como paquetes | Software de terceros o aplicaciones distribuidas a muchos equipos |

**GitOps: Git como fuente de verdad.** En lugar de que una persona o la CI empujen cambios al clúster, un agente que vive dentro del clúster (**Argo CD** o **Flux**) observa un repositorio y **reconcilia** continuamente el estado real con el declarado. Las consecuencias son importantes: cada cambio pasa por una *pull request* revisada, el historial de Git es el registro de auditoría, la vuelta atrás es un `git revert` y cualquier cambio manual en el clúster se detecta como **deriva** (*drift*) y se corrige o se señala. Los secretos no se guardan en claro en Git: se referencian desde un gestor externo o se cifran con herramientas como SOPS.

**Actualizar el clúster.** Kubernetes publica tres versiones menores al año y solo las tres más recientes reciben parches, lo que da algo más de un año de soporte por versión. Las actualizaciones siguen reglas fijas:

1. **Una versión menor cada vez**: de 1.34 a 1.37 hay que pasar por 1.35 y 1.36.
2. **APIs retiradas primero**: antes de cada salto, se buscan manifiestos que usen APIs eliminadas en la versión de destino.
3. **Plano de control antes que nodos**: los nodos pueden ir hasta varias versiones por detrás del plano de control, nunca por delante.
4. **Nodos de forma progresiva**: grupos de nodos nuevos con *surge*, drenaje respetando los PodDisruptionBudgets y verificación tras cada grupo.
5. **Complementos compatibles**: el plugin de red, el controlador de entrada, los operadores y el autoscaler deben soportar la versión de destino.

## Ejemplo trabajado

Gabriel empieza por el orden. Reorganiza los manifiestos de cada aplicación en una base de Kustomize con tres overlays (`dev`, `staging`, `prod`) que solo cambian réplicas, recursos y dominios. Instala Argo CD en cada clúster con una `Application` por servicio y entorno, y retira los permisos de escritura de los portátiles. A partir de ahí, promover una versión a producción es una pull request que cambia la etiqueta de imagen en el overlay `prod`, revisada por dos personas.

En la primera semana, Argo CD marca como derivados 11 recursos de producción: cambios hechos con `kubectl edit` que nunca llegaron a Git. Gabriel revisa cada uno, incorpora al repositorio los que eran correctos y deja que la reconciliación revierta el resto.

Después planifica la actualización. Un análisis de los manifiestos encuentra 6 recursos que usan versiones de API retiradas, que se migran antes del primer salto. Cada salto (1.34 → 1.35 → 1.36 → 1.37) sigue el mismo guion: preproducción primero y una semana de observación; después producción, con el plano de control y luego los grupos de nodos con surge de uno en uno, protegidos por los PDB de los servicios críticos. En paralelo, sustituye Ingress NGINX por una implementación de Gateway API, con ambos controladores conviviendo durante el cambio gradual del DNS. En siete semanas los tres clústeres están en 1.37, sin ninguna interrupción visible para los clientes.

## Errores frecuentes y antipatrones

| Antipatrón | Consecuencia | Alternativa profesional |
|---|---|---|
| `kubectl apply` desde portátiles | Nadie sabe qué está desplegado ni quién lo cambió | GitOps con Argo CD o Flux y PR revisadas |
| Arreglos en caliente con `kubectl edit` | Deriva entre Git y el clúster que reaparece en el siguiente despliegue | Corregir en Git y dejar que se reconcilie |
| Copiar manifiestos completos por entorno | Diferencias accidentales difíciles de detectar | Base común con overlays o valores de Helm |
| Secretos en claro en el repositorio | Cualquiera con acceso al repositorio los lee | Gestor externo de secretos o cifrado con SOPS |
| Saltar varias versiones menores de golpe | La actualización no está soportada y puede romper el clúster | Una versión menor cada vez, preproducción primero |
| Actualizar sin revisar APIs retiradas | Despliegues que fallan justo después del salto | Detectar y migrar APIs antes de cada actualización |

## Criterio profesional

Operar Kubernetes bien consiste en que nada importante dependa de la memoria de una persona. Si un cambio no está en Git, no existe; si una actualización no tiene un guion repetible, saldrá mal en el peor momento. GitOps convierte la operación en revisión de código, con su trazabilidad y su facilidad para deshacer.

Elige la herramienta de empaquetado más simple que resuelva tu caso: Kustomize para variaciones pequeñas de aplicaciones propias, Helm cuando distribuyes o consumes software empaquetado. Mezclar ambas está bien siempre que cada repositorio tenga una convención clara.

Planifica las actualizaciones como un proceso continuo, no como un proyecto cada dos años. Con tres versiones al año, quedarse atrás significa encadenar saltos bajo presión. Reserva capacidad cada trimestre para actualizar y retira los componentes que su comunidad deja de mantener antes de que se conviertan en un riesgo.

## Checklist

- [ ] Todo lo que corre en el clúster está declarado en Git y lo aplica un agente GitOps.
- [ ] Las diferencias entre entornos viven en overlays o valores, no en copias.
- [ ] Los cambios a producción pasan por pull requests revisadas.
- [ ] Los clústeres están en una versión con soporte y hay un calendario de actualización.
- [ ] Antes de cada salto reviso APIs retiradas y compatibilidad de complementos.

:::callout[Idea clave]{type="key"}
Con GitOps, Git es la fuente de verdad y el clúster se reconcilia solo; Kustomize o Helm evitan copiar manifiestos. Actualiza una versión menor cada vez, preproducción primero, con APIs revisadas y PDB que protejan los servicios críticos.
:::
