---
title: RBAC, ABAC y autorización en servidor
slug: rbac-abac-y-autorizacion
objective: Implementar un motor de autorización en servidor con denegación por defecto que combine RBAC, propiedad del recurso y atributos ABAC.
minutes: 50
---

## Por qué el control de acceso roto sigue liderando OWASP A01:2025

Autenticar responde **quién eres**; autorizar responde **qué puedes hacer sobre este recurso concreto en este contexto**. En **OWASP Top 10:2025**, **A01 Broken Access Control** mantiene el primer lugar —ahora integrando también SSRF— porque los equipos siguen ocultando botones solo en el frontend o validando únicamente el rol sin comprobar a qué *tenant* o propietario pertenece el objeto (**BOLA / IDOR**).

La regla arquitectónica es innegociable: toda decisión de acceso debe evaluarse en el servidor, dentro de un **Policy Decision Point (PDP)** centralizado, con **denegación por defecto (*default deny*)** antes de leer datos o ejecutar mutaciones. Además, devolver un motivo estructurado por decisión alimenta la auditoría de seguridad (OWASP A09).

## RBAC, ABAC y el enfoque híbrido de producción

Elegir un solo modelo rara vez alcanza en aplicaciones reales; los sistemas maduros combinan capas complementarias:

| Modelo | Base de decisión | Fortaleza principal | Límite habitual | Cuándo elegirlo |
|---|---|---|---|---|
| **RBAC** | Permisos asignados a roles (`admin`, `editor`) | Sencillo de auditar y mantener | Explosión de roles ante reglas contextuales | Capacidades base por perfil funcional |
| **ABAC** | Políticas sobre atributos de sujeto, recurso, acción y entorno | Expresa reglas dinámicas (MFA, IP, estado) | Mayor complejidad si sustituye todo el modelo | Guardas de contexto y cumplimiento |
| **Híbrido RBAC + ABAC** | Rol base + aislamiento/propiedad + guardas contextuales | Equilibra legibilidad y precisión fina | Exige orden de precedencia explícito | Estándar práctico en SaaS y APIs B2B |
| **ReBAC** | Grafo de relaciones entre usuarios y objetos | Modela compartición arbitraria (carpetas, equipos) | Infraestructura adicional (Zanzibar/OpenFGA) | Colaboración documental con herencia profunda |

En el enfoque **híbrido**, **RBAC** define el techo de capacidades del rol, las comprobaciones de **propiedad y *tenant*** cierran accesos laterales y **ABAC** añade guardas contextuales (por ejemplo, exigir `mfaVerified` para documentos confidenciales, red confiable para acciones destructivas o impedir que un aprobador apruebe sus propios borradores).

## Precedencia estricta y antipatrones críticos

Un motor robusto evalúa las reglas con **precedencia determinista** y **fallo cerrado (*fail closed*)**: si un atributo falta, llega mal formado o el rol no existe, la respuesta siempre es denegar. Además, en flujos financieros o de cumplimiento conviene añadir **separación de funciones (*separation of duties*)**, impidiendo que quien crea un registro pueda aprobarlo aunque posea el rol adecuado.

- ✗ **Comprobar solo el rol y permitir por omisión:** `if (user.role === 'editor') allow()` sin verificar `tenantId`, `ownerId` ni estado del recurso, o asumir que un `404` en la interfaz protege el endpoint.
- ✓ **Denegación explícita prioritaria en un PDP único:** cualquier falla de aislamiento o guarda ABAC deniega inmediatamente, incluso para roles privilegiados como `admin`.

```js
// Orden determinista: acción válida → aislamiento de tenant → guardas ABAC → RBAC/propiedad → denegar
function authorize(subject, action, resource, env) {
  if (subject.tenantId !== resource.tenantId) {
    return { allowed: false, reason: 'tenant_mismatch' };
  }
  // Guardas ABAC (MFA, red confiable, estado) antes de evaluar roles...
  return { allowed: false, reason: 'unknown_role' };
}
```

### Pruebas de políticas como código

Trata el PDP como una función pura y desacoplada del framework HTTP: así puedes ejecutar pruebas unitarias exhaustivas sobre cada ruta de denegación (cruce de *tenant*, falta de MFA, red no confiable, autoaprobación, rol desconocido) antes de desplegar cambios en producción.

:::callout[Aislamiento de tenant antes que cualquier permiso de rol]{type="key"}
En aplicaciones multi-tenant, valida `subject.tenantId === resource.tenantId` antes de consultar la matriz de roles. Un rol `admin` de un cliente jamás debe cruzar fronteras de *tenant*; el soporte de plataforma requiere un canal administrativo separado y auditado.
:::
