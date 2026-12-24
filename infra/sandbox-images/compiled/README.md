# Imagen de ejecución para Rust, Go y C#

Esta carpeta contiene la imagen que usa la plataforma para ejecutar, en producción, los ejercicios de código escritos en Rust, Go y C#.

## Para qué sirve

Los ejercicios de JavaScript, TypeScript y Python se ejecutan en las imágenes que Vercel ya ofrece. Rust, Go y C# no tienen imagen gestionada, así que esta imagen añade los tres compiladores. Cada envío de un estudiante arranca una microVM nueva, sin acceso a la red, a partir de esta imagen.

Versiones fijadas en el `Dockerfile`:

| Lenguaje | Versión                         | Verificación de la descarga                               |
| -------- | ------------------------------- | --------------------------------------------------------- |
| Rust     | 1.100.1 (rustup, perfil mínimo) | `rustup-init` contra su archivo `.sha256` oficial         |
| Go       | 1.27.5                          | SHA-256 publicado en go.dev/dl, fijado en el `Dockerfile` |
| .NET SDK | 11.0.100                        | Script oficial `dotnet-install.sh` con la versión exacta  |

## Seguridad

El código del estudiante no corre nunca con el usuario por defecto de la imagen (`ubuntu`), que tiene sudo. El runner lo ejecuta así:

1. Cambia al usuario `student`, que se crea en esta imagen, no está en sudoers y no tiene shell de inicio de sesión. Lo hace con `setpriv --no-new-privs`, que impide recuperar privilegios con binarios setuid.
2. Aplica límites duros de CPU, tamaño de archivo, procesos y memoria, que el programa no puede subir.
3. Recorta la salida dentro de la propia microVM.
4. Lee el resultado con los permisos de `student`.

El detalle está en la decisión D13 de `docs/TECHNICAL.md`.

La imagen y el runner comparten un contrato. Si cambias alguna de estas rutas, cambia también `vercel-sandbox-runner.ts`:

- `rustc`, `go` y `dotnet` están enlazados en `/usr/local/bin`. `rustc` apunta al binario real, no al proxy de rustup.
- La caché de Go está en `/opt/go-cache` y los paquetes de NuGet en `/opt/nuget-packages`, ambas propiedad de `student`.

## Paso 0. Probar la imagen en local (recomendado antes de subirla)

Con Docker Desktop:

1. Construye la imagen desde la raíz del repositorio:

   ```bash
   docker build --platform linux/amd64 -t one-sandbox-compiled:local infra/sandbox-images/compiled
   ```

2. Ejecuta las pruebas de integración contra ella. Simulan la microVM con un contenedor sin red:

   ```bash
   ONE_SANDBOX_IMAGE=one-sandbox-compiled:local pnpm --filter @one/practice exec vitest run src/code/runners/micro-vm.docker.test.ts
   ```

   En PowerShell:

   ```powershell
   $env:ONE_SANDBOX_IMAGE = 'one-sandbox-compiled:local'; pnpm --filter @one/practice exec vitest run src/code/runners/micro-vm.docker.test.ts
   ```

3. Todas deben pasar. Compilan y ejecutan Rust, Go y C#, y comprueban:
   - que el código no corre como root, que no puede usar sudo, que no lee `/etc/shadow` y que no tiene red;
   - que una «fork bomb», un archivo enorme y un exceso de memoria se cortan;
   - que el truco del enlace simbólico no funciona.

## Paso 1. Construir y subir la imagen

Necesitas la CLI de Vercel con sesión iniciada en el equipo y el proyecto de la plataforma.

1. Abre una terminal en esta carpeta: `infra/sandbox-images/compiled`. Docker Desktop debe estar abierto.
2. Enlaza la carpeta con el proyecto de Vercel de la plataforma. Es importante elegir ese mismo proyecto: por defecto, una microVM solo puede usar imágenes de su propio proyecto. Crea una carpeta `.vercel` que Git ignora.

   ```bash
   vercel link
   ```

3. Inicia sesión en el registro de contenedores de Vercel. La sesión dura 12 horas:

   ```bash
   vercel vcr login docker
   ```

4. Construye y sube la imagen con una etiqueta de versión. Nunca uses `latest`. No hace falta crear antes el repositorio:

   ```bash
   vercel vcr build docker . one-compiled:v1 --push
   ```

5. En el panel de Vercel, espera a que la imagen aparezca como **Ready**. Hasta entonces, las ejecuciones fallan con `image_not_ready`.

La construcción tarda varios minutos: descarga los tres compiladores y compila un programa de calentamiento en cada lenguaje. Ese calentamiento deja dentro de la imagen las cachés que los compiladores necesitan, porque las microVM no tienen red.

## Paso 2. Configurar la plataforma

1. En el proyecto de Vercel, abre **Settings → Environment Variables** y añade `SANDBOX_IMAGE_COMPILED` con el nombre de la imagen, por ejemplo `one-compiled:v1`, para los entornos Production y Preview. También se admite el nombre completo: `vcr.vercel.com/<equipo>/<proyecto>/one-compiled:v1`.
2. Comprueba que `CODE_RUNNER` vale `vercel-sandbox` en esos mismos entornos.
3. Vuelve a desplegar la aplicación: las variables nuevas solo se aplican a los despliegues posteriores.

Si la variable no existe, los ejercicios de Rust, Go y C# responden con el mensaje «Este lenguaje todavía no está disponible en el entorno de ejecución». El resto de lenguajes no se ve afectado.

## Paso 3. Comprobar que funciona

1. Importa en un entorno de pruebas un curso que tenga un ejercicio de Rust, Go o C#.
2. Abre el ejercicio, pulsa «Probar» y después «Enviar».
3. Los tests visibles deben mostrar su resultado. La primera ejecución de C# puede tardar unos segundos más que las siguientes.
4. Si en los registros del servidor aparece «No se pudo aislar la ejecución en la microVM», el runner se negó a ejecutar porque no pudo garantizar el aislamiento: falló cerrado. Revisa que la imagen desplegada sea la de esta carpeta.

## Cómo actualizar una versión

1. Cambia el argumento correspondiente en el `Dockerfile` (`RUST_VERSION`, `GO_VERSION` con su `GO_SHA256`, o `DOTNET_SDK_VERSION`). El checksum de Go se copia de go.dev/dl.
2. Construye la imagen con una etiqueta nueva (`one-compiled:v2`).
3. Cambia `SANDBOX_IMAGE_COMPILED` y vuelve a desplegar. La etiqueta anterior sirve como vuelta atrás inmediata.

## Publicar contenido con esta imagen

Con la imagen construida en local (paso 0), el importador comprueba las prácticas de Rust, Go y C# sin que instales sus compiladores:

```bash
pnpm content:import --docker
```

Para usar otra etiqueta: `--docker=<imagen>`. Los contenedores se ejecutan de uno en uno, así que no lances dos importaciones con `--docker` a la vez.

## Desarrollo local

Al probar ejercicios en la web en local no se usa esta imagen: el ejecutor `local-unsafe` llama a los compiladores instalados en la máquina (`rustc`, `go` y `dotnet`). Las pruebas de `packages/practice/src/code/compiled.test.ts` se omiten solas, indicando el motivo, para cualquier lenguaje cuyo compilador no esté instalado o completo.

Ing. Heri Espinosa
