---
title: Operar un servicio en producción
slug: operar-en-produccion
objective: Configurar un servicio Go para producción con apagado ordenado, comprobaciones de salud y registros estructurados sin datos sensibles.
minutes: 50
---

## Situación real

Cada vez que despliegas, unos cincuenta clientes ven un error. No falla el código nuevo: Kubernetes detiene la versión antigua mientras aún responde peticiones, y las corta por la mitad. El viernes, además, la base de datos tuvo un corte de dos minutos y todos los contenedores se reiniciaron en bucle, lo que convirtió dos minutos en veinte. Y al investigar, el registro tenía 40 GB de texto libre con correos de clientes dentro.

## El concepto

**Apagado ordenado.** Al desplegar, el orquestador envía la señal `SIGTERM` y espera un tiempo, 30 segundos por defecto en Kubernetes, antes de matar el proceso. Tu servicio debe aprovecharlo: dejar de aceptar conexiones nuevas, terminar las que tiene y cerrar la base de datos. `http.Server.Shutdown` hace las dos primeras cosas.

**Dos preguntas de salud distintas:**

- **¿Estás vivo?** (`/healthz`, *liveness*). Si falla, te reinician. No debe consultar la base de datos: reiniciar tu proceso no arregla una base caída, y provoca el bucle de reinicios.
- **¿Puedes atender?** (`/readyz`, *readiness*). Si falla, dejan de enviarte tráfico, sin reiniciarte. Aquí sí tiene sentido comprobar lo imprescindible, y responder que no durante el apagado.

**Registros estructurados.** `log/slog` escribe pares de clave y valor en JSON, que se filtran y agregan sin expresiones regulares. Un buen registro tiene una línea por petición, con su identificador, su estado y su duración, y el nivel adecuado: `ERROR` es algo que alguien debe mirar.

**Lo que nunca se registra:** contraseñas, tokens, cookies, números de tarjeta y, salvo motivo justificado, datos personales. La función `ReplaceAttr` permite ocultarlos en un solo punto, aunque alguien se despiste en otro.

**La configuración viene del entorno.** El mismo binario se ejecuta en pruebas y en producción. Lee las variables al arrancar, valida todas y termina con un mensaje claro si falta alguna.

**La imagen, mínima.** Go compila a un único binario. En una imagen sin sistema operativo no hay intérprete de comandos ni paquetes que actualizar.

## Ejemplo trabajado

**Paso 1. Escucha la señal y apaga en orden.**

```go
func run(ctx context.Context, server *http.Server) error {
	ctx, stop := signal.NotifyContext(ctx, os.Interrupt, syscall.SIGTERM)
	defer stop()

	serveErr := make(chan error, 1)
	go func() { serveErr <- server.ListenAndServe() }()

	select {
	case err := <-serveErr:
		return err // no pudo arrancar: puerto ocupado, por ejemplo
	case <-ctx.Done():
	}

	shutdownCtx, cancel := context.WithTimeout(context.Background(), 20*time.Second)
	defer cancel()
	return server.Shutdown(shutdownCtx)
}
```

El apagado usa un contexto **nuevo**, porque el anterior ya está cancelado. Los 20 segundos caben en los 30 del orquestador.

**Paso 2. Separa las dos comprobaciones.**

```go
mux.HandleFunc("GET /healthz", func(w http.ResponseWriter, r *http.Request) {
	w.WriteHeader(http.StatusOK)
})
mux.HandleFunc("GET /readyz", func(w http.ResponseWriter, r *http.Request) {
	ctx, cancel := context.WithTimeout(r.Context(), time.Second)
	defer cancel()
	if shuttingDown.Load() || db.PingContext(ctx) != nil {
		w.WriteHeader(http.StatusServiceUnavailable)
		return
	}
	w.WriteHeader(http.StatusOK)
})
```

`shuttingDown` es un `atomic.Bool` que se activa al recibir la señal, unos segundos antes de llamar a `Shutdown`: así el balanceador deja de enviar tráfico a tiempo.

**Paso 3. Un registro que oculta lo sensible.**

```go
logger := slog.New(slog.NewJSONHandler(os.Stdout, &slog.HandlerOptions{
	Level: slog.LevelInfo,
	ReplaceAttr: func(groups []string, attr slog.Attr) slog.Attr {
		if attr.Key == "authorization" {
			return slog.String(attr.Key, "[REDACTED]")
		}
		return attr
	},
}))
logger.With("request_id", id).Info("request", "method", "GET", "status", 200, "ms", 12)
```

**Paso 4. Una imagen pequeña y sin privilegios.**

```dockerfile
FROM golang:1.27 AS build
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /app ./cmd/api

FROM gcr.io/distroless/static-debian12:nonroot
COPY --from=build /app /app
ENTRYPOINT ["/app"]
```

`ENTRYPOINT` en formato de lista hace que tu programa reciba `SIGTERM` directamente.

**Paso 5. Mide cuatro cosas:** tráfico, errores, latencia (p50 y p99) y saturación, como las conexiones del pool en uso. Con OpenTelemetry o Prometheus, usa la **plantilla** de la ruta (`/orders/{id}`), no la URL real: miles de ids crearían miles de series.

:::callout[Práctica en tu máquina]{type="tip"}
Añade un manejador que tarde 5 segundos, llámalo con `curl` y detén el servidor con Ctrl+C a mitad. Con `Shutdown` la respuesta llega completa; sin él, `curl` muestra un error. Ejecuta también `govulncheck ./...` para revisar tus dependencias.
:::

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Terminar sin `Shutdown` | Errores en cada despliegue | `signal.NotifyContext` y `Shutdown` |
| Consultar la base en `/healthz` | Reinicios en cadena cuando la base falla | Dejarlo para `/readyz` |
| `log.Printf` con frases | Buscar exige expresiones regulares | `slog` con claves fijas |
| `log.Fatal` dentro de un manejador | Una petición mala apaga el servicio | Devolver el error |
| Valores por defecto para secretos | Producción arranca con la clave de pruebas | Terminar si falta la variable |

## Criterio profesional

Un servicio está listo para producción cuando otra persona puede operarlo sin ti a las tres de la mañana. Empieza por el apagado, la salud y los registros: cuestan una tarde y evitan la mayoría de los sustos. Añade trazas cuando haya varios servicios encadenados. Alerta sobre lo que nota el usuario, errores y latencia, no sobre la CPU. Y ensaya un despliegue con tráfico real antes de necesitarlo.

## Checklist

- [ ] El servicio termina las peticiones en curso al recibir `SIGTERM`.
- [ ] `/healthz` no depende de nada externo y `/readyz` sí.
- [ ] Hay una línea JSON por petición, con identificador y duración.
- [ ] Los datos sensibles se ocultan en un punto central.
- [ ] El proceso no arranca si falta configuración.

:::callout[Idea clave]{type="key"}
Operar es avisar, apagar bien y dejar rastro: atiende `SIGTERM`, separa «vivo» de «listo» y registra datos que se puedan buscar, nunca secretos.
:::
