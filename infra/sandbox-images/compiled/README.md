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

## Paso 1. Construir y subir la imagen

Necesitas la CLI de Vercel con sesión iniciada en el equipo y el proyecto de la plataforma.

1. Abre una terminal en esta carpeta: `infra/sandbox-images/compiled`.
2. Inicia sesión en el registro de contenedores de Vercel:

   ```bash
   vercel vcr login docker
   ```

3. Construye y sube la imagen con una etiqueta de versión. Nunca uses `latest`:

   ```bash
   vercel vcr build docker . one-compiled:v1 --push
   ```

La construcción tarda varios minutos: descarga los tres compiladores y compila un programa de calentamiento en cada lenguaje. Ese calentamiento deja dentro de la imagen las cachés que los compiladores necesitan, porque las microVM no tienen red.

## Paso 2. Configurar la plataforma

1. En el proyecto de Vercel, añade la variable de entorno `SANDBOX_IMAGE_COMPILED` con el nombre de la imagen, por ejemplo `one-compiled:v1`.
2. Vuelve a desplegar la aplicación.

Si la variable no existe, los ejercicios de Rust, Go y C# responden con el mensaje «Este lenguaje todavía no está disponible en el entorno de ejecución». El resto de lenguajes no se ve afectado.

## Paso 3. Comprobar que funciona

1. Importa en un entorno de pruebas un curso que tenga un ejercicio de Rust, Go o C#.
2. Abre el ejercicio, pulsa «Probar» y después «Enviar».
3. Los tests visibles deben mostrar su resultado. La primera ejecución de C# puede tardar unos segundos más que las siguientes.

## Cómo actualizar una versión

1. Cambia el argumento correspondiente en el `Dockerfile` (`RUST_VERSION`, `GO_VERSION` con su `GO_SHA256`, o `DOTNET_SDK_VERSION`). El checksum de Go se copia de go.dev/dl.
2. Construye la imagen con una etiqueta nueva (`one-compiled:v2`).
3. Cambia `SANDBOX_IMAGE_COMPILED` y vuelve a desplegar. La etiqueta anterior sirve como vuelta atrás inmediata.

## Desarrollo local

En local no se usa esta imagen: el ejecutor `local-unsafe` llama a los compiladores instalados en la máquina (`rustc`, `go` y `dotnet`). Las pruebas de `packages/practice/src/code/compiled.test.ts` se omiten solas, indicando el motivo, para cualquier lenguaje cuyo compilador no esté instalado o completo.

Ing. Heri Espinosa
