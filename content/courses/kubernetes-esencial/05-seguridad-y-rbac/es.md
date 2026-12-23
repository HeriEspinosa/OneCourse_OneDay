---
title: Seguridad del clúster con RBAC, Pod Security y políticas de red
slug: seguridad-y-rbac
objective: Aplicar mínimo privilegio en Kubernetes con RBAC, ServiceAccounts, Pod Security Standards y NetworkPolicies.
minutes: 50
---

## Situación real

Beatriz acaba de incorporarse como responsable de seguridad en una empresa de software para clínicas. Antes de la auditoría de certificación, revisa el clúster de Kubernetes y encuentra un panorama preocupante. Los 42 desarrolladores tienen el rol `cluster-admin`, igual que el token que usa la CI. Un tercio de los Pods corre como `root` y dos tienen `privileged: true` «porque si no, no funcionaba». No hay ninguna NetworkPolicy, así que cualquier Pod puede hablar con cualquier otro, incluida la base de datos de historiales clínicos. Y todos los Pods montan automáticamente el token de su ServiceAccount, aunque casi ninguno llama a la API de Kubernetes.

Un pentest confirma el riesgo: aprovechando una vulnerabilidad en el servicio que procesa imágenes, el equipo atacante consigue una shell en el Pod, lee el token montado y, con él, lista todos los Secrets del clúster. Beatriz tiene seis semanas para que ese camino quede cerrado sin paralizar a los equipos de producto.

## El concepto

La seguridad de un clúster se construye en capas, y cada una responde a una pregunta distinta.

**¿Quién puede hacer qué? RBAC.** El control de acceso basado en roles combina **Roles** (permisos dentro de un namespace) o **ClusterRoles** (permisos en todo el clúster) con **RoleBindings** o **ClusterRoleBindings**, que los asignan a usuarios, grupos o ServiceAccounts. Los permisos se expresan como verbos (`get`, `list`, `create`, `delete`…) sobre recursos. Con `kubectl auth can-i --list --as=<identidad>` compruebas qué puede hacer realmente cada identidad. Ten en cuenta que `list` sobre Secrets ya permite leer su contenido.

**¿Con qué identidad corren los Pods? ServiceAccounts.** Cada Pod tiene una ServiceAccount. Si la aplicación no necesita la API de Kubernetes, desactiva el montaje del token con `automountServiceAccountToken: false`; si la necesita, crea una ServiceAccount propia con el mínimo permiso. Los tokens actuales son proyectados, de corta duración y ligados al Pod.

**¿Qué puede hacer un contenedor en su nodo? Pod Security.** La admisión **Pod Security** aplica los **Pod Security Standards** por namespace mediante etiquetas, en tres niveles: `privileged` (sin restricciones), `baseline` (bloquea las escaladas conocidas) y `restricted` (exige buenas prácticas de endurecimiento). Cada nivel puede aplicarse en modo `enforce`, `audit` o `warn`, lo que permite medir antes de bloquear.

```yaml
securityContext:
  runAsNonRoot: true
  allowPrivilegeEscalation: false
  readOnlyRootFilesystem: true
  capabilities: { drop: ["ALL"] }
  seccompProfile: { type: RuntimeDefault }
```

**¿Quién puede hablar con quién? NetworkPolicies.** Por defecto, toda la red del clúster está abierta. Una **NetworkPolicy** que selecciona todos los Pods de un namespace sin reglas de entrada implanta una denegación por defecto; después se permiten solo los flujos necesarios. Requiere un plugin de red que las aplique.

**Reglas propias de la organización.** Las **ValidatingAdmissionPolicy** (estables desde 1.30) y **MutatingAdmissionPolicy** (estables desde 1.36) permiten exigir o corregir reglas con expresiones CEL sin desplegar webhooks; herramientas como Kyverno cubren casos más avanzados, como verificar firmas de imágenes.

## Ejemplo trabajado

Beatriz empieza por las identidades. Reduce `cluster-admin` a tres personas de plataforma con acceso de emergencia auditado. Cada equipo recibe el ClusterRole `edit` mediante un RoleBinding en su propio namespace y `view` en el resto. La CI pasa a usar una ServiceAccount por namespace con permisos solo sobre Deployments, Services y ConfigMaps. Tras el cambio, `kubectl auth can-i list secrets --as=system:serviceaccount:clinica:ci` responde `no`.

Después ataca los Pods. Etiqueta los namespaces de aplicación con `pod-security.kubernetes.io/warn: restricted` y `audit: restricted` durante dos semanas. Los avisos muestran que 17 de 60 Deployments incumplen el nivel: la mayoría solo necesita `runAsNonRoot` y descartar capacidades; los dos privilegiados resultan necesitar únicamente un volumen escribible en `/tmp`. Una vez corregidos, cambia a `enforce: restricted`. Además, añade `automountServiceAccountToken: false` en los 54 Deployments que no usan la API.

Por último, aplica una política de denegación por defecto en el namespace `clinica` y permite solo los flujos documentados: gateway → API en el puerto 3000 y API → PostgreSQL en el 5432. En el pentest de repetición, el atacante vuelve a entrar en el Pod de imágenes, pero no encuentra token montado, no puede escalar privilegios en el nodo y sus conexiones a la base de datos se agotan sin respuesta.

## Errores frecuentes y antipatrones

| Antipatrón | Riesgo | Alternativa profesional |
|---|---|---|
| `cluster-admin` para desarrolladores y CI | Una credencial robada controla todo el clúster | Roles por namespace y acceso de emergencia auditado |
| Dar `list` sobre Secrets «solo para ver nombres» | `list` devuelve también el contenido | Excluir Secrets de los roles que no los necesitan |
| Montar el token de ServiceAccount en todos los Pods | Un Pod comprometido habla con la API del clúster | `automountServiceAccountToken: false` por defecto |
| Contenedores como root o `privileged: true` | Escalada al nodo tras una intrusión | Nivel `restricted` y `securityContext` endurecido |
| Red plana sin NetworkPolicies | Movimiento lateral libre hacia datos sensibles | Denegación por defecto y flujos explícitos |
| Aplicar `enforce` sin medir antes | Despliegues bloqueados en producción | Modos `warn` y `audit` antes de `enforce` |

## Criterio profesional

El mínimo privilegio en Kubernetes no es una configuración puntual, sino un hábito: cada identidad, cada Pod y cada flujo de red deben tener el permiso justo para su función y ninguno más. Diseña asumiendo que algún contenedor será comprometido y pregúntate cuánto puede avanzar el atacante desde ahí.

Introduce los controles de forma progresiva para no frenar a los equipos: mide con `warn` y `audit`, corrige con ellos y solo después bloquea. Convierte las excepciones en decisiones documentadas con fecha de revisión, nunca en permisos permanentes.

Mantén también la plataforma al día: solo las tres últimas versiones menores de Kubernetes reciben parches de seguridad. Un clúster con RBAC perfecto pero una versión sin soporte sigue siendo vulnerable.

## Checklist

- [ ] Nadie usa `cluster-admin` en el día a día y la CI tiene permisos por namespace.
- [ ] Reviso periódicamente los permisos con `kubectl auth can-i --list`.
- [ ] Los Pods que no usan la API no montan el token de ServiceAccount.
- [ ] Los namespaces de aplicación aplican el nivel `restricted` de Pod Security.
- [ ] Cada namespace tiene denegación de red por defecto y flujos explícitos.

:::callout[Idea clave]{type="key"}
Limita en capas lo que puede hacer un atacante dentro del clúster: RBAC mínimo para personas y CI, ServiceAccounts sin token innecesario, Pods en nivel `restricted` y red con denegación por defecto.
:::
