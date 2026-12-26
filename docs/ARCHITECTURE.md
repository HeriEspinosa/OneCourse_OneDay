# Arquitectura de OneCourse OneDay

> Autor: **Ing. Heri Espinosa** · Última revisión: diciembre de 2026
>
> Este documento explica cómo está construida la plataforma, capa por capa, y cómo viaja una petición desde el navegador hasta la base de datos. Está escrito para leerse en voz alta: cada sección se puede usar como guion de un video.

---

## 1. Visión general

OneCourse OneDay es una plataforma de cursos cortos guiada por el **Método ONE**: un concepto, una práctica, un día. Técnicamente es un **monorepo** gestionado con **pnpm** y **Turborepo**, con una sola aplicación web y seis paquetes de dominio e infraestructura.

La arquitectura sigue los principios de la **arquitectura hexagonal** (puertos y adaptadores):

- El **dominio** (las leyes del método, la certificación, el grafo de recomendaciones y los motores de práctica) no conoce ni Next.js ni Prisma.
- La **infraestructura** (base de datos, almacenamiento, correo, ejecución de código) implementa los puertos que el dominio necesita.
- La **presentación** (Next.js) solo compone servicios y pinta resultados.

```mermaid
flowchart TB
  subgraph Presentación["Presentación · apps/web"]
    UI["Páginas y Server Components<br/>(App Router, Cache Components)"]
    SA["Server Actions<br/>(validación Zod)"]
    API["REST /api/v1 · MCP /mcp · oEmbed"]
    PX["Proxy<br/>(idioma y estado HTTP de certificados)"]
  end
  subgraph Dominio["Dominio (TypeScript puro)"]
    CORE["@one/core<br/>Leyes ONE · ONE Check · certificación · grafo"]
    PRACTICE["@one/practice<br/>quiz · código · SQL · HTML/CSS · simulación"]
    CONTENT["@one/content<br/>Markdown + directivas → HTML saneado"]
    CONTRACTS["@one/contracts<br/>Esquemas Zod de la API"]
  end
  subgraph Infra["Infraestructura"]
    DB["@one/db<br/>Prisma 7 + PostgreSQL"]
    RUN["Ejecutores de código<br/>local · Vercel Sandbox · PGlite"]
    EXT["Upstash · Resend · R2 · Stream · MCLog"]
  end
  UI --> DB
  SA --> DB
  API --> DB
  PX --> DB
  DB --> CORE
  DB --> PRACTICE
  DB --> CONTENT
  PRACTICE --> RUN
  UI --> EXT
  API --> CONTRACTS
```

## 2. Estructura del repositorio

| Carpeta              | Capa            | Responsabilidad                                                                                                                    |
| -------------------- | --------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `apps/web`           | Presentación    | Sitio público, Studio de autoría, API REST, servidor MCP, embeds, Proxy                                                            |
| `packages/core`      | Dominio         | Leyes ONE, ONE Check, objetivos verificables, certificación, grafo de recomendaciones, puertos (`ports.ts`)                        |
| `packages/practice`  | Dominio         | Motor anti-trampa: variantes por intento, calificación de quiz, código, SQL, HTML/CSS y simulaciones, señales de integridad        |
| `packages/content`   | Dominio         | Compilación de Markdown con directivas (video, PDF, Lottie, Rive, notas) a HTML saneado; importadores de HTML y PDF                |
| `packages/contracts` | Dominio         | Esquemas Zod compartidos por la API REST (OpenAPI) y el MCP                                                                        |
| `packages/db`        | Infraestructura | Prisma, modelo de borrador y modelo publicado, servicios de aplicación (aprendizaje, publicación, certificados, editorial, cuenta) |
| `packages/ui`        | Presentación    | Tokens de diseño y logotipo                                                                                                        |
| `tools/cli`          | Infraestructura | Contenido como código: importar, publicar, conceder roles, claves de API, revocar certificados                                     |
| `content/`           | Datos           | Catálogo versionado: taxonomía, cursos, rutas y especializaciones en YAML y Markdown                                               |

## 3. Las capas, una por una

### 3.1 Dominio: `@one/core`

Aquí viven las reglas que hacen único al producto. Son funciones puras, sin acceso a red ni a disco, y todas tienen pruebas:

- **Leyes ONE** (`one/laws.ts`): de 3 a 8 conceptos por curso, un máximo de 60 minutos por concepto y de 360 por curso.
- **ONE Check** (`one/one-check.ts`): decide si un curso se puede publicar. Revisa el método, el SEO, la accesibilidad y que ambos idiomas estén completos.
- **Objetivos verificables** (`one/objective.ts`): un objetivo debe empezar con un verbo de acción; se rechazan verbos vagos como «entender».
- **Certificación** (`one/certification.ts`): reglas versionadas para los certificados de ruta y de especialización.
- **Grafo** (`graph/`): recomendación del siguiente curso e intersecciones profesión × tecnología.

### 3.2 Dominio: `@one/practice`

El motor de prácticas garantiza que **el navegador nunca recibe las respuestas**:

1. Al empezar un intento, el servidor genera una **variante** con una semilla propia: los números del quiz, el orden de las opciones o los datos de prueba cambian en cada intento.
2. El navegador solo recibe el enunciado de esa variante.
3. Al entregar, el servidor califica contra la clave secreta (`PracticeKey`) y los **tests ocultos**.
4. Se registran señales de integridad no invasivas (entrega demasiado rápida, mucho pegado, cambios de pestaña). No castigan automáticamente, pero cuentan para la certificación.

### 3.3 Infraestructura: `@one/db`

Prisma 7 sobre PostgreSQL con dos modelos separados:

- **Modelo de borrador** (`Course`, `Concept`, `Practice`, `PracticeDraft`…): lo que edita el Studio o importa la CLI.
- **Modelo publicado** (`PublishedCourse`, `PublishedConcept`, `SearchDocument`): una instantánea desnormalizada, rápida de leer y cacheable. Publicar es copiar del borrador al publicado tras pasar el ONE Check.

Los servicios de aplicación (`services/*.ts`) se crean con una fábrica que recibe la conexión (`createLearning(db, deps)`, `createCertificates(db)`), lo que permite probarlos contra una base real sin depender de Next.js.

### 3.4 Presentación: `apps/web`

Next.js 16 con App Router y **Cache Components** activado:

- Las páginas del catálogo leen el modelo publicado con `'use cache'`, `cacheLife('max')` y etiquetas (`cacheTag`). Al publicar se invalidan solo las etiquetas afectadas.
- Lo personal (sesión, progreso, certificados propios) se lee en tiempo de petición dentro de `<Suspense>`, sin volver dinámica toda la página.
- Las mutaciones son **Server Actions** validadas con Zod, que comprueban sesión y permisos dentro de cada acción.
- El **Proxy** (`src/proxy.ts`) tiene tres tareas: redirigir las rutas sin idioma a `/es` o `/en`, fijar el estado HTTP real (200, 308 o 404) de las páginas de certificado antes de que empiece el streaming, y aplicar dinámicamente la lista blanca de dominios (`Organization.domains`) en la cabecera `Content-Security-Policy` (`frame-ancestors`) de `/embed`.

### 3.5 Módulo Studio y Administración

Studio agrupa los flujos de autoría y operación en dos niveles de autorización verificados en el servidor (`apps/web/src/lib/studio-auth.ts`):

```mermaid
flowchart LR
  subgraph Editorial["Editorial · EDITOR / ADMIN"]
    S1["/studio · Panel y directorio"]
    S2["/studio/import · Subida (carpeta, paquete, docs)"]
    S3["/studio/courses/[id] · Editor curso + Salud ONE"]
    S4["/studio/courses/[id]/concepts/[cid] · Editor O·N·E"]
    S5["/studio/media · Biblioteca de recursos"]
    S6["/studio/taxonomy · Grafo"]
    S7["/studio/paths · Rutas y especializaciones"]
    S8["/studio/analytics · Analítica"]
    S9["/studio/feedback · Reportes de conceptos"]
    S10["/studio/ratings · Valoraciones de la plataforma"]
  end
  subgraph Admin["Administración · solo ADMIN"]
    A1["/studio/users · Usuarios y roles"]
    A2["/studio/certificates · Certificados"]
    A3["/studio/api-keys · Organizaciones, API y MCP"]
    A4["/studio/site · Banner y textos legales"]
    A5["/studio/system · Caché, mantenimiento y auditoría"]
    A6["/studio/donations · Donaciones (Stripe)"]
  end
  S1 --> S3 --> S4
  S2 --> S1
  S5 -. "MediaPicker" .-> S3
  S5 -. "Directivas" .-> S4
  A4 -. "site:announcement · site:legal" .-> Sitio["Sitio público"]
```

#### Navegación, secciones plegables y paginación

La interfaz de Studio se apoya en cuatro piezas reutilizables, cada una con una sola responsabilidad:

| Pieza              | Archivo                                                                                                                 | Responsabilidad                                                                                                                                                                                                                          |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Mapa de navegación | `apps/web/src/lib/studio-nav.ts`                                                                                        | Única fuente de las pantallas de Studio: zonas (Editorial, Administración), grupos temáticos, permisos `adminOnly` y contadores. La barra lateral y la paleta `Ctrl+K` la consumen.                                                      |
| Panel plegable     | `apps/web/src/components/studio/collapsible-panel.tsx` (vía `Panel collapsible`)                                        | Patrón acordeón WAI-ARIA (`aria-expanded`, `aria-controls`); el contenido plegado queda en el DOM con `hidden` y se abre solo si un enlace apunta a su ancla.                                                                            |
| Estado recordado   | `apps/web/src/lib/use-persistent-toggle.ts`                                                                             | Guarda abierto/cerrado en `localStorage` con `useSyncExternalStore`: el servidor usa el valor por defecto (sin desajuste de hidratación) y hay respaldo en memoria si el almacenamiento está bloqueado.                                  |
| Paginación         | `apps/web/src/lib/pagination.ts`, `apps/web/src/lib/use-pagination.ts`, `apps/web/src/components/shared/pagination.tsx` | Lógica pura (rango, ventana de páginas con «…», URLs), hook para listas en memoria y una barra que funciona con enlaces (servidor) o botones (cliente). La comparten el sitio público y Studio; sus textos están en `common.pagination`. |

```mermaid
flowchart TB
  subgraph Servidor["Paginación en servidor · tablas sin límite"]
    U["URL ?page=3&q=…"] --> P["parsePageParam + getPageInfo"]
    P --> Q["Prisma count + findMany(skip, take)"]
    Q --> B1["Pagination con hrefFor (enlaces)"]
  end
  subgraph Cliente["Paginación en cliente · listas ya cargadas"]
    F["Filtros y orden (estado React)"] --> H["usePagination(items, resetKey)"]
    H --> B2["Pagination con onPageChange (botones)"]
  end
```

- **En servidor:** Usuarios, Certificados, Donaciones, Feedback, Sistema (actividad y bitácora, cada una con su parámetro) y organizaciones de API y MCP. Si la página pedida no existe, se muestra la última.
- **En cliente:** directorio de cursos, Analítica, Grafo y Rutas, que ya traen la lista completa para filtrar al instante.

La gestión administrativa persiste ajustes dinámicos y trazabilidad mediante tres modelos adicionales en `@one/db`: `SiteSetting` (banner global validado con Zod), `LegalOverride` (versiones Markdown personalizadas de Privacidad y Términos) y `AuditLog` (bitácora de operaciones administrativas).

### 3.6 Retención, Equipos B2B, Portafolio, PWA y Monetización

- **PWA sin conexión:** `public/sw.js` precarga `/es/offline` y `/en/offline`, cachea assets estáticos y guarda páginas públicas de cursos/nociones para lectura offline sin almacenar nunca rutas privadas (`/api`, `/studio`, `/mi-aprendizaje`).
- **Recordatorios 7 días (`ONE-E`):** el cron `/api/cron/reminders` detecta certificados de ruta con ≥ 7 días elegibles para consolidación de Especialización, envía correos idempotentes registrados en `ReminderLog` y respeta la preferencia `User.emailReminders`.
- **Feedback, notas y portafolio:** cada concepto ofrece marcadores/notas privadas (`ConceptNote`) y reporte de errores (`ConceptFeedback`) conectado a Studio (`/studio/feedback`). Quien active `User.publicProfile` obtiene un portafolio verificable en `/es/perfiles/<handle>` (`/en/profiles/<handle>`).
- **Equipos gratuitos y Donaciones con Stripe:** `/es/equipos` (`/en/teams`) permite gestionar miembros (`OrganizationMember`), asignar rutas (`OrganizationPathAssignment`) y ver la matriz real de progreso y certificados sin costo. `/es/apoyar` (`/en/donate`) y `/api/webhooks/stripe` (firma HMAC verificada) reciben donaciones voluntarias registradas en `Donation` sin paywalls ni membresías.
- **Valoración de la plataforma:** cualquier persona con sesión valora OneCourse OneDay (1–5 estrellas + comentario) desde el botón flotante, el pie de página o el aviso de curso terminado; las tres ubicaciones comparten la misma valoración (`PlatformRating`, una por usuario). El flujo atraviesa las capas así:

```mermaid
flowchart LR
  UI["PlatformRatingForm (cliente)"] -->|"savePlatformRatingAction · Zod + sesión + rate limit"| SA["Server Action"]
  SA -->|"savePlatformRating (upsert)"| DB[("PlatformRating")]
  SA -->|"revalidateTag(platformRatingTag)"| C["getPublicPlatformRating · 'use cache'"]
  C -->|"summarizeRatings + umbral (@one/core)"| H["Home y pie: promedio si ≥ 5"]
  DB --> ST["/studio/ratings · promedio, distribución, comentarios"]
```

- **Salud del servicio:** dos chequeos separados. `/api/health` (ligero) confirma que la aplicación responde, sin tocar dependencias; es el indicado para monitores frecuentes. `/api/health/ready` (completo) comprueba PostgreSQL y Upstash Redis sin exponer secretos: responde 503 si falla la base y `degraded` si solo falla Redis.

## 4. Flujos principales

### 4.1 Un estudiante aprueba una práctica

```mermaid
sequenceDiagram
  actor E as Estudiante
  participant P as Página del concepto
  participant SA as Server Action
  participant L as createLearning (@one/db)
  participant G as Motor (@one/practice)
  participant C as createCertificates
  E->>P: Abre el concepto
  P->>SA: start(conceptId)
  SA->>L: start(userId, conceptId)
  L->>G: generar variante (semilla nueva)
  G-->>L: enunciado público + clave privada
  L-->>P: solo el enunciado
  E->>P: Responde y entrega
  P->>SA: submit(attemptId, respuestas, señales)
  SA->>L: submitQuiz / submitCode / chooseSimulation
  L->>G: calificar contra la clave y los tests ocultos
  G-->>L: nota + aprobado
  L->>L: guardar intento, progreso y día ONE
  L->>C: issueEligible(userId)
  C-->>L: certificados nuevos (si se cumplen los requisitos)
  L-->>P: resultado + certificados ganados
```

### 4.2 Un editor publica un curso

1. El editor escribe en el Studio, o el equipo edita `content/` y ejecuta `pnpm content:import`.
2. El borrador se guarda en el modelo de borrador.
3. `publishCourse` ejecuta el **ONE Check**. Si hay errores, la publicación se detiene y se muestran.
4. En las prácticas de código se ejecuta la solución de referencia: debe producir el resultado esperado de cada test visible (y, en HTML/CSS, cumplir todos los requisitos mientras el código inicial no los cumple). Si no, no se publica.
5. Se copia al modelo publicado, se actualiza el índice de búsqueda y se invalidan las etiquetas de caché.
6. Se avisa a los buscadores con IndexNow.

### 4.3 Alguien verifica un certificado

1. Abre `/es/certificados/<código>`.
2. El **Proxy** normaliza el código: si está en minúsculas redirige con 308 a la forma canónica; si no existe, reescribe al verificador con estado **404**.
3. Si existe, la página muestra el certificado (vigente o revocado), su JSON-LD `EducationalOccupationalCredential` y una imagen Open Graph para compartirlo.

### 4.4 Importación web de un curso desde Studio

1. El editor sube una carpeta nativa (`course.yaml` + subcarpetas `01-concepto/`), un paquete YAML/JSON o documentos `.md`/`.pdf` en `/es/studio/import`.
2. El parser puro (`@one/content` → `readCourseFiles` / `parseCoursePackageText`) construye los objetos y `@one/contracts` (`CoursePackageSchema`) los valida con Zod.
3. En modo **previsualización**, el servidor comprueba conflictos de clave y términos de taxonomía existentes sin escribir nada.
4. En modo **importación**, `importCourseBundle` (`@one/db`) guarda el borrador con `upsertCourseDraft` y `setCourseRelations`. Si el autor activó la publicación automática, se ejecuta `publishWithAudit` pasando el ONE Check, se reindexa el grafo y se registra la operación en `AuditLog`.

## 5. Canales de distribución

| Canal                         | Ruta                                              | Para quién                       |
| ----------------------------- | ------------------------------------------------- | -------------------------------- |
| Sitio web                     | `/es/…`, `/en/…`                                  | Estudiantes                      |
| API REST v1                   | `/api/v1` (OpenAPI en `/api/v1/openapi.json`)     | Empresas e integraciones         |
| MCP                           | `/mcp` (Streamable HTTP)                          | Asistentes de IA                 |
| Embeds y oEmbed               | `/<idioma>/embed/courses/<curso>` · `/api/oembed` | Intranets y blogs                |
| `llms.txt`, sitemap, IndexNow | `/llms.txt`, `/sitemap.xml`                       | Buscadores y modelos de lenguaje |

## 6. Seguridad por diseño

- **Respuestas fuera del navegador:** la clave de cada práctica vive solo en `PracticeDraft` y `PracticeKey`; hay pruebas automáticas que lo comprueban en el HTML, la API, el MCP y el modelo publicado.
- **Autorización en el servidor:** cada Server Action obtiene la sesión y comprueba el rol (`LEARNER`, `EDITOR`, `ADMIN`) o la propiedad del recurso.
- **Validación con Zod** en Server Actions, API y MCP.
- **Código del estudiante aislado:** en producción se ejecuta en Vercel Sandbox; el ejecutor local sin aislamiento solo se permite en desarrollo y CI, y la app no arranca en producción con él.
- **Límites anti-abuso** con Upstash (búsqueda, API, envíos y enlaces de acceso), con respaldo en memoria.
- **Cabeceras de seguridad** y CSP base definidas en `next.config.ts`.
