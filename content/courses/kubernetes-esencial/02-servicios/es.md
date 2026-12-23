---
title: Services, Gateway API y configuración
slug: services-gateway-api-y-configuracion
objective: Exponer una aplicación con Services y Gateway API, y separar su configuración en ConfigMaps y Secrets.
minutes: 50
---

## Situación real

Inés se une al equipo de la plataforma de reservas cuando ya tiene seis microservicios en Kubernetes. En su primera semana encuentra tres problemas. El servicio de notificaciones llama a la API usando la IP de un Pod copiada a mano, y cada despliegue lo rompe. La entrada pública depende del controlador comunitario Ingress NGINX, retirado en marzo de 2026, que ya no recibe parches de seguridad. Y la contraseña de la base de datos está en un ConfigMap que cualquier desarrollador puede leer, mientras la URL del proveedor de pagos va dentro de la imagen, así que cambiarla obliga a reconstruir y desplegar.

El equipo de seguridad le da un mes para migrar la entrada a una alternativa mantenida, y producto quiere poder probar versiones nuevas con un pequeño porcentaje del tráfico. Inés necesita ordenar tres capas: cómo se encuentran los servicios dentro del clúster, cómo entra el tráfico desde fuera y dónde vive la configuración.

## El concepto

**Services: una dirección estable.** Los Pods nacen y mueren con IPs distintas. Un **Service** ofrece una IP virtual y un nombre DNS estables (`api`, o `api.reservas.svc.cluster.local` desde otro namespace) y reparte el tráfico entre los Pods que coinciden con su `selector`. Kubernetes mantiene la lista real de destinos en objetos **EndpointSlice** y solo incluye Pods cuya readiness está en verde.

| Tipo de Service | Alcance | Uso habitual |
|---|---|---|
| `ClusterIP` (defecto) | Solo dentro del clúster | Comunicación entre servicios |
| `NodePort` | Un puerto en cada nodo | Pruebas o integraciones específicas |
| `LoadBalancer` | Balanceador del proveedor con IP externa | Exponer un servicio TCP concreto |
| Headless (`clusterIP: None`) | DNS que devuelve las IPs de los Pods | Bases de datos con StatefulSet |

**Gateway API: la entrada HTTP.** El recurso Ingress está congelado y su controlador comunitario más usado está retirado. El estándar actual es **Gateway API**, que separa responsabilidades en tres objetos: la **GatewayClass** (qué implementación usa el clúster), el **Gateway** (puertos, dominios y certificados TLS, gestionado por plataforma) y las **HTTPRoute** (rutas, cabeceras y reparto de tráfico, gestionadas por cada equipo de producto). Admite de forma nativa repartos por peso para canarios, redirecciones y reescrituras que en Ingress dependían de anotaciones propietarias.

**Configuración fuera de la imagen.** La misma imagen debe servir para pruebas y producción. Los **ConfigMaps** guardan configuración no sensible y los **Secrets** credenciales. Un Secret se almacena en **base64, que no es cifrado**: hay que activar el cifrado en reposo del clúster, restringir con RBAC quién puede leerlos y, en producción, sincronizarlos desde un gestor externo (por ejemplo con External Secrets Operator). Inyectados como variables de entorno, los cambios solo se aplican al reiniciar el Pod; montados como archivos, se actualizan en caliente, aunque la aplicación debe releerlos.

## Ejemplo trabajado

Inés empieza por lo interno: crea un Service `ClusterIP` para la API y cambia el servicio de notificaciones para que use `http://api.reservas`. Los despliegues dejan de romperlo.

Después migra la entrada. El equipo de plataforma instala una implementación mantenida de Gateway API y crea un `Gateway` con el certificado de `api.reservas.com`. Cada equipo define su ruta:

```yaml
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: api
spec:
  parentRefs: [{ name: public-gateway }]
  hostnames: ["api.reservas.com"]
  rules:
    - matches: [{ path: { type: PathPrefix, value: /v1 } }]
      backendRefs:
        - { name: api-stable, port: 80, weight: 90 }
        - { name: api-canary, port: 80, weight: 10 }
```

Durante dos días ambos controladores conviven y el DNS se cambia de forma gradual. El reparto 90/10 permite a producto probar la versión nueva: con 20 000 peticiones por hora, unas 2 000 llegan al canario, suficientes para comparar errores y latencia antes de subir el peso.

Por último, mueve la contraseña a un gestor externo de secretos sincronizado como Secret, restringe su lectura al ServiceAccount de la API y saca la URL de pagos de la imagen a un ConfigMap. Cambiar de proveedor de pagos pasa a ser una modificación del ConfigMap en Git seguida de un reinicio progresivo con `kubectl rollout restart`.

## Errores frecuentes y antipatrones

| Antipatrón | Consecuencia | Alternativa profesional |
|---|---|---|
| Apuntar a IPs de Pods | Cada despliegue rompe la integración | Nombre DNS del Service |
| Seguir con Ingress NGINX tras su retirada | Vulnerabilidades sin parche en la puerta de entrada | Migrar a Gateway API u otro controlador mantenido |
| Un `LoadBalancer` por cada microservicio | Coste y superficie de ataque multiplicados | Un Gateway compartido y rutas por servicio |
| Contraseñas en ConfigMaps | Cualquiera con lectura del namespace las ve | Secrets con cifrado en reposo y RBAC, o gestor externo |
| Creer que base64 protege un Secret | Decodificarlo es trivial | Cifrado en reposo y acceso mínimo |
| Configuración horneada en la imagen | Cambiar un valor exige reconstruir y desplegar | ConfigMaps y Secrets inyectados en tiempo de ejecución |

## Criterio profesional

Separa siempre identidad de ubicación: los servicios se encuentran por nombre, nunca por IP. Esto es lo que permite a Kubernetes mover Pods libremente sin que nadie lo note.

En la entrada, elige tecnología mantenida y con un modelo de responsabilidades claro. Gateway API permite que plataforma controle certificados y puertos mientras cada equipo gestiona sus rutas sin pedir permisos especiales. Planifica las migraciones con convivencia temporal y un cambio gradual del DNS, nunca con un corte brusco.

Trata la configuración como código, pero los secretos como algo aparte: la configuración puede vivir en Git en claro; los secretos, en un gestor dedicado con auditoría y rotación. Pregúntate siempre quién puede leer cada Secret y si ese acceso es el mínimo necesario.

## Checklist

- [ ] Los servicios se comunican por nombre DNS de Service, no por IP.
- [ ] La entrada pública usa Gateway API o un controlador mantenido.
- [ ] Puedo repartir tráfico por peso para probar versiones nuevas.
- [ ] Las credenciales están en Secrets cifrados en reposo y con acceso mínimo.
- [ ] Ninguna configuración de entorno está horneada en la imagen.

:::callout[Idea clave]{type="key"}
Los Services dan identidad estable dentro del clúster, Gateway API controla la entrada con roles claros y repartos de tráfico, y ConfigMaps y Secrets separan la configuración de la imagen. Recuerda que base64 no es cifrado.
:::
