# Manual de usuario de OneCourse OneDay

> Autor: **Ing. Heri Espinosa** · Última revisión: diciembre de 2026
>
> Guía paso a paso para estudiantes, editores y administradores. Cada sección está pensada para leerse en voz alta como guion de un video corto: empieza por el objetivo, sigue con los pasos y termina con lo que verás en pantalla.

---

## 1. Qué es OneCourse OneDay

OneCourse OneDay enseña con el **Método ONE**: **un concepto, una práctica, un día**. Cada curso se termina en una jornada y cada concepto tiene tres partes:

- **O, Objetivo:** lo que serás capaz de hacer al terminar.
- **N, Noción:** la explicación justa, con texto, ejemplos, video o animaciones.
- **E, Ejecución:** una práctica que demuestra que lo dominas (un test, un ejercicio de código o una simulación).

Hoy el catálogo tiene cursos de desarrollo web, backend, datos, DevOps, inteligencia artificial, ventas, negociación, finanzas, marketing y gestión de proyectos, en español y en inglés.

## 2. Para estudiantes

### 2.1 Crear tu cuenta y entrar
1. Pulsa **Entrar** en la parte superior.
2. Escribe tu correo electrónico y pulsa **Enviar enlace**.
3. Abre el correo que recibes y pulsa el enlace: entrarás sin contraseña.
4. Si está habilitado, también puedes entrar con Google o GitHub.

### 2.2 Encontrar qué aprender
- **Buscar:** pulsa la lupa o `Ctrl+K` y escribe un tema («SQL», «negociación»). La búsqueda ignora los acentos.
- **Explorar:** navega por **Profesiones**, **Tecnologías**, **Industrias** o **Secciones** para ver cursos agrupados.
- **Rutas:** secuencias de 2 o 3 cursos, uno por día, hacia una competencia concreta (por ejemplo, «DevOps esencial»).
- **Especializaciones:** varias rutas encadenadas hacia un perfil profesional completo (por ejemplo, «Ingeniería de software moderna»).

### 2.3 Hacer un curso
1. Abre un curso y pulsa el primer concepto.
2. Lee el **Objetivo** y estudia la **Noción**.
3. Haz la **práctica**:
   - **Test:** preguntas de opción única o múltiple, verdadero o falso, ordenar pasos, completar o calcular. Los números cambian en cada intento.
   - **Código:** escribe la función que se pide en JavaScript, TypeScript, Python, SQL o HTML/CSS. Puedes probarla con los tests visibles; al entregar se ejecutan también tests ocultos.
   - **Simulación:** tomas decisiones en un caso real; cada decisión lleva a un final distinto.
4. Si apruebas, el concepto queda dominado y verás tu nota. Si no, revisa la explicación y vuelve a intentarlo: cada intento es una variante nueva.

> Para que el aprendizaje sea real, hay un número máximo de intentos al día y un breve tiempo de espera entre intentos.

### 2.4 Mi aprendizaje
En **Mi aprendizaje** ves tus cursos en curso, tu racha de días ONE, tus certificados y el progreso hacia los siguientes.

### 2.5 Obtener un certificado
Hay dos tipos:

| Certificado | Requisitos |
|---|---|
| **De ruta** (`ONE-R-…`) | Aprobar todos los conceptos de la ruta, con una nota media de al menos 85 %, al menos una aprobación limpia por concepto y tantos días distintos de práctica como cursos tenga la ruta |
| **De especialización** (`ONE-E-…`) | Tener certificadas todas sus rutas, nota media de al menos 85 % y volver a aprobar un concepto de cada ruta 7 días o más después de certificarla |

Pasos:
1. En **Mi aprendizaje**, escribe tu nombre en **Nombre en tus certificados**. Sin nombre no se emite nada, porque el certificado es público.
2. Al aprobar la práctica que completa el último requisito, el certificado se emite solo. Si terminaste antes de poner tu nombre, pulsa **Emitir mis certificados**.
3. Abre tu certificado para **imprimirlo o guardarlo en PDF**, copiar su enlace o pulsar **Añadir a LinkedIn**.

### 2.6 Verificar un certificado
Cualquier persona puede comprobar un certificado en **Certificados**: escribe el código (por ejemplo `ONE-R-6B6E-RKXA-EAAZ`) y pulsa **Verificar**. Da igual escribirlo en minúsculas. Si el código no existe, verás el aviso «No existe ningún certificado con ese código»; si fue revocado, la página lo indica claramente.

### 2.7 Tus datos
Desde tu cuenta puedes **descargar todos tus datos** (incluidos intentos y certificados) o **borrar tu cuenta**. Al borrarla se eliminan tu progreso y tus certificados.

## 3. Para editores (Studio)

Necesitas el rol `EDITOR` o `ADMIN` (ver sección 4).

### 3.1 Crear un curso
1. Abre **Studio** (`/es/studio`) y crea un curso.
2. Añade de 3 a 8 conceptos. Cada concepto necesita objetivo, noción y práctica en **los dos idiomas**.
3. Escribe la noción en Markdown con vista previa en vivo. Con `/` se abre el menú para insertar notas, video, PDF, animaciones, código o tablas.
4. Configura la práctica con el editor visual o en YAML.
5. Pulsa **Publicar**. El **ONE Check** revisa el método, el SEO, la accesibilidad y los idiomas; si algo falla, te dice qué y dónde.

### 3.2 Revisión opcional
- **Enviar a revisión** avisa al equipo. Otra persona puede aprobar y publicar, o pedir cambios con una nota.
- Mientras se revisa, la versión publicada sigue en línea.
- Cada concepto guarda su historial de versiones: puedes compararlas y restaurar una anterior.

### 3.3 Contenido como código
El equipo técnico también puede editar `content/` en el repositorio y publicar con `pnpm content:import` (ver [TECHNICAL.md](TECHNICAL.md), sección 4).

## 4. Para administradores

| Tarea | Cómo |
|---|---|
| Dar acceso al Studio | `pnpm admin:grant persona@correo.com EDITOR` (o `ADMIN`) |
| Crear una API key para una empresa | Studio → **API keys**, o `pnpm api:key <organización> <nombre>` |
| Revocar un certificado (fraude o error) | `pnpm cert:revoke <código> <motivo>` |
| Gestionar rutas y taxonomía | Studio → **Rutas** y **Taxonomía**, o `content/paths.yaml`, `specializations.yaml` y `taxonomy.yaml` |

## 5. Instalación local (equipo técnico)

```bash
pnpm install
cp .env.example .env
pnpm db:up            # PostgreSQL, Redis y Mailpit en Docker
pnpm db:deploy        # migraciones
pnpm content:import   # catálogo
pnpm dev              # http://localhost:3000
```

Los enlaces de acceso llegan a Mailpit: http://localhost:8026. El detalle de producción está en el [README](../README.md).

## 6. Solución de problemas

| Síntoma | Causa probable | Qué hacer |
|---|---|---|
| No llega el enlace para entrar | Correo en spam o, en local, Mailpit apagado | Revisa spam; en local ejecuta `pnpm db:up` y abre http://localhost:8026 |
| «Alcanzaste el máximo de intentos de hoy» | Límite diario de la práctica | Vuelve mañana: forma parte del método |
| Apruebo pero no se emite el certificado | Falta tu nombre o algún requisito | Escribe tu nombre en **Mi aprendizaje** y revisa la lista de requisitos de la ruta |
| El código de un certificado no se encuentra | Código incompleto o mal copiado | Copia el código completo `ONE-R-XXXX-XXXX-XXXX` |
| `pnpm content:import` falla con un error de Prisma | PostgreSQL local detenido | `pnpm db:up` (o arranca el contenedor `onecourse-db-1`) |
| El ONE Check rechaza un curso | Falta un idioma, un objetivo empieza con un verbo vago o una práctica no es válida | Lee el mensaje: indica el concepto y el idioma |
| `pnpm content:import` tarda mucho contra producción | Cada consulta a la base remota paga la latencia de red | La importación ya se salta los cursos publicados sin cambios; `--only=<curso>` limita a uno. Para más paralelismo sube `DB_POOL_MAX` al ejecutar la CLI (ver [TECHNICAL.md](TECHNICAL.md), sección 4) |
| Cambié el código de la plataforma y `content:import` dice «sin cambios» | La importación solo compara el contenido | Ejecuta `pnpm content:import --force` para republicar todo |
| Al final aparece «caché del sitio no invalidada (401)» | `REVALIDATE_SECRET` del `.env` local distinto al configurado en Vercel | Copia el mismo valor en ambos lados; los cursos sí quedaron publicados, solo falta refrescar la caché |
| Tras migrar la base, `next dev` da errores raros | El servidor conserva el cliente Prisma anterior | Detén y vuelve a arrancar `pnpm dev` |
| La página se recarga en bucle tras editar `next.config.ts` | Reinicio automático de Next.js 16.4 | Detén y vuelve a arrancar `pnpm dev` |
