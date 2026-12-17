---
title: Services, Gateway API y configuración
slug: services-gateway-api-y-configuracion
objective: Exponer una aplicación con Services y Gateway API, y separar su configuración en ConfigMaps y Secrets.
minutes: 45
---

## El problema: los Pods cambian de IP

Cada Pod tiene su IP, pero los Pods se crean y destruyen constantemente. Nadie puede apuntar a ellos directamente. Un **Service** da una dirección **estable** y un nombre DNS que reparte el tráfico entre los Pods que coinciden con su selector:

```yaml
apiVersion: v1
kind: Service
metadata:
  name: api
spec:
  selector: { app: api }
  ports:
    - port: 80
      targetPort: 3000
```

Dentro del clúster, otra aplicación llega a la API con `http://api` (o `api.<namespace>.svc.cluster.local`).

| Tipo de Service | Alcance |
|---|---|
| `ClusterIP` (por defecto) | Solo dentro del clúster |
| `NodePort` | Un puerto en cada nodo; útil para pruebas |
| `LoadBalancer` | Un balanceador del proveedor de nube con IP pública |

## Tráfico HTTP desde fuera: Gateway API

Para publicar varios servicios bajo un dominio con rutas y TLS, Kubernetes tenía el recurso **Ingress**, cuya API está congelada. El controlador comunitario más usado, **ingress-nginx**, se retiró en marzo de 2026: ya no recibe versiones ni parches de seguridad. La recomendación oficial es migrar a **Gateway API** (o a otro controlador mantenido):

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
      backendRefs: [{ name: api, port: 80 }]
```

Gateway API separa roles: el equipo de plataforma gestiona el `Gateway` (puertos, certificados) y cada equipo de producto sus `HTTPRoute`.

## Configuración fuera de la imagen

- **ConfigMap:** configuración no sensible (URL de servicios, niveles de log).
- **Secret:** credenciales. Ojo: por defecto se guardan en **base64, que no es cifrado**. Activa el cifrado en reposo del clúster, limita quién puede leerlos con RBAC o usa un gestor externo de secretos.

Ambos se inyectan como variables de entorno o archivos, así la misma imagen sirve para pruebas y producción.

:::callout[Mínimo privilegio también dentro del clúster]{type="tip"}
Usa un Namespace por entorno o equipo, RBAC para limitar quién puede hacer qué y *NetworkPolicies* para decidir qué Pods pueden hablar entre sí.
:::
