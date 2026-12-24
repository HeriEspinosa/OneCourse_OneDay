# Imagen de Vercel Sandbox para los ejercicios de Rust, Go y C#.
#
# Vercel no ofrece imágenes gestionadas con estos compiladores, así que se construye esta y se sube
# al Vercel Container Registry (VCR). El runner de producción la usa cuando la variable
# SANDBOX_IMAGE_COMPILED contiene su nombre. Guía paso a paso: README.md de esta carpeta.
#
# Reglas de esta imagen:
#  - Versiones fijadas (nunca "latest") y descargas verificadas con su checksum cuando se publica.
#  - Las microVM arrancan SIN red (deny-all): todo lo que los compiladores necesiten debe quedar
#    dentro de la imagen. Por eso al final se compila un programa de calentamiento por lenguaje.
#  - El código del estudiante NUNCA corre como el usuario por defecto (que tiene sudo): el runner
#    cambia al usuario sin privilegios `student` con setpriv y no_new_privs, y le pone límites
#    duros con ulimit (packages/practice/src/code/runners/sandbox-isolation.ts).
#  - Contrato con el runner: rustc, go y dotnet están en /usr/local/bin; la caché de Go está en
#    /opt/go-cache y los paquetes de NuGet en /opt/nuget-packages, ambas propiedad de `student`.
FROM --platform=linux/amd64 ubuntu:24.04

ARG RUST_VERSION=1.100.1
ARG GO_VERSION=1.27.5
ARG GO_SHA256=174b28eaedab04ef98bf14ee72d24122d14f66fcde618c76028b61d9f88fff91
ARG DOTNET_SDK_VERSION=11.0.100

ENV DEBIAN_FRONTEND=noninteractive \
    RUSTUP_HOME=/opt/rustup \
    CARGO_HOME=/opt/cargo \
    GOROOT=/usr/local/go \
    GOCACHE=/opt/go-cache \
    GOTOOLCHAIN=local \
    CGO_ENABLED=0 \
    DOTNET_ROOT=/usr/share/dotnet \
    DOTNET_CLI_TELEMETRY_OPTOUT=1 \
    DOTNET_NOLOGO=1 \
    DOTNET_SKIP_FIRST_TIME_EXPERIENCE=1 \
    NUGET_PACKAGES=/opt/nuget-packages

ENV PATH=/opt/cargo/bin:/usr/local/go/bin:/usr/share/dotnet:$PATH

# Utilidades de sistema, enlazador de C (rustc lo necesita para generar el binario) y sudo.
# sudo replica la configuración de las imágenes gestionadas de Vercel (usuario `ubuntu` con sudo
# sin contraseña), de la que dependen los comandos `sudo: true` del SDK. `student` no está en
# sudoers y además corre con no_new_privs, que anula cualquier binario setuid.
RUN apt-get update \
 && apt-get install -y --no-install-recommends ca-certificates curl gcc libc6-dev libicu74 sudo \
 && rm -rf /var/lib/apt/lists/* \
 && printf '%s\n' 'ubuntu ALL=(ALL) NOPASSWD:ALL' 'Defaults always_set_home' 'Defaults !env_reset' 'Defaults !fqdn' \
    > /etc/sudoers.d/sandbox \
 && chmod 0440 /etc/sudoers.d/sandbox \
 && visudo -c \
 && useradd --system --create-home --shell /usr/sbin/nologin student

# Rust: binario oficial rustup-init verificado con su .sha256, toolchain fijada y perfil mínimo
# (sin documentación ni herramientas extra).
RUN cd /tmp \
 && curl --retry 5 --retry-all-errors --proto '=https' --tlsv1.2 -sSfO https://static.rust-lang.org/rustup/dist/x86_64-unknown-linux-gnu/rustup-init \
 && curl --retry 5 --retry-all-errors --proto '=https' --tlsv1.2 -sSf https://static.rust-lang.org/rustup/dist/x86_64-unknown-linux-gnu/rustup-init.sha256 \
    | sed 's#\*\?[^ ]*rustup-init#rustup-init#' | sha256sum -c - \
 && chmod +x rustup-init \
 && ./rustup-init -y --no-modify-path --profile minimal --default-toolchain "${RUST_VERSION}" \
 && rm rustup-init \
 && ln -s "$(rustc --print sysroot)/bin/rustc" /usr/local/bin/rustc \
 && /usr/local/bin/rustc --version

# Go: archivo oficial verificado con el SHA-256 publicado en go.dev/dl.
RUN curl --retry 5 --retry-all-errors -sSfL "https://go.dev/dl/go${GO_VERSION}.linux-amd64.tar.gz" -o /tmp/go.tgz \
 && echo "${GO_SHA256}  /tmp/go.tgz" | sha256sum -c - \
 && tar -C /usr/local -xzf /tmp/go.tgz \
 && rm /tmp/go.tgz \
 && ln -s /usr/local/go/bin/go /usr/local/bin/go \
 && /usr/local/bin/go version

# .NET SDK con el script oficial de instalación y la versión exacta.
RUN curl --retry 5 --retry-all-errors -sSfL https://dot.net/v1/dotnet-install.sh -o /tmp/dotnet-install.sh \
 && bash /tmp/dotnet-install.sh --version "${DOTNET_SDK_VERSION}" --install-dir "${DOTNET_ROOT}" \
 && rm /tmp/dotnet-install.sh \
 && ln -s "${DOTNET_ROOT}/dotnet" /usr/local/bin/dotnet \
 && /usr/local/bin/dotnet --version

# Calentamiento: deja en la imagen la caché de la biblioteca estándar de Go y los paquetes que
# `dotnet build` restaura para una «file-based app». Sin esto, la primera compilación dentro de una
# microVM sin red fallaría o tardaría mucho más.
# net/http/httptest arrastra casi toda la biblioteca estándar que usan los ejercicios de servicios en
# Go: sin precompilarla, cada envío la compilaría desde cero.
RUN mkdir -p /tmp/warm && cd /tmp/warm \
 && printf 'fn main() { println!("ok"); }\n' > warm.rs \
 && rustc --edition 2024 -C opt-level=1 -o warm_rs warm.rs && ./warm_rs \
 && printf 'package main\n\nimport (\n\t"encoding/json"\n\t"fmt"\n\t"reflect"\n\t"time"\n)\n\nfunc main() {\n\tb, _ := json.Marshal(map[string]int{"ok": 1})\n\tfmt.Println(string(b), reflect.TypeOf(b), time.Second)\n}\n' > warm.go \
 && go build -o warm_go warm.go && ./warm_go \
 && CGO_ENABLED=0 go build net/http/httptest log/slog hash/fnv maps slices \
 && printf 'public static class Warm { public static void Main() { var w = new System.Text.Json.Utf8JsonWriter(new System.IO.MemoryStream()); w.WriteStartObject(); w.WriteEndObject(); w.Flush(); System.Console.WriteLine("ok"); } }\n' > warm.cs \
 && dotnet build warm.cs -o out --nologo -v q && dotnet out/warm.dll \
 && cd / && rm -rf /tmp/warm \
 && chown -R student:student /opt/go-cache /opt/nuget-packages

# Mismo usuario y directorio por defecto que las imágenes gestionadas de Vercel.
RUN install -d -o ubuntu -g ubuntu /vercel && usermod --home /vercel ubuntu
ENV HOME=/vercel
USER ubuntu
WORKDIR /vercel
