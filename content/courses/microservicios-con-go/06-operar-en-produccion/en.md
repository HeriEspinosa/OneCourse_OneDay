---
title: Running a service in production
slug: running-in-production
objective: Configure a Go service for production with graceful shutdown, health checks and structured logs without sensitive data.
minutes: 50
---

## A real situation

Every time you deploy, some fifty customers see an error. The new code is not failing: Kubernetes stops the old version while it is still answering requests, and cuts them in half. On top of that, on Friday the database had a two-minute outage and every container restarted in a loop, turning two minutes into twenty. And when you investigated, the log held 40 GB of free text with customer emails inside.

## The concept

**Graceful shutdown.** On deployment, the orchestrator sends the `SIGTERM` signal and waits for a while, 30 seconds by default in Kubernetes, before killing the process. Your service must make use of it: stop accepting new connections, finish the ones it has and close the database. `http.Server.Shutdown` does the first two.

**Two different health questions:**

- **Are you alive?** (`/healthz`, *liveness*). If it fails, you get restarted. It must not query the database: restarting your process does not fix a database that is down, and it causes the restart loop.
- **Can you serve?** (`/readyz`, *readiness*). If it fails, traffic stops coming, without a restart. Here it does make sense to check the essentials, and to answer no during shutdown.

**Structured logs.** `log/slog` writes key and value pairs in JSON, which can be filtered and aggregated without regular expressions. A good log has one line per request, with its identifier, its status and its duration, and the right level: `ERROR` is something somebody must look at.

**What is never logged:** passwords, tokens, cookies, card numbers and, unless there is a justified reason, personal data. The `ReplaceAttr` function lets you hide them in a single place, even if somebody slips up elsewhere.

**Configuration comes from the environment.** The same binary runs in testing and in production. Read the variables at startup, validate them all and exit with a clear message if one is missing.

**The image, minimal.** Go compiles to a single binary. In an image without an operating system there is no shell and there are no packages to update.

## Worked example

**Step 1. Listen for the signal and shut down in order.**

```go
func run(ctx context.Context, server *http.Server) error {
	ctx, stop := signal.NotifyContext(ctx, os.Interrupt, syscall.SIGTERM)
	defer stop()

	serveErr := make(chan error, 1)
	go func() { serveErr <- server.ListenAndServe() }()

	select {
	case err := <-serveErr:
		return err // could not start: port in use, for example
	case <-ctx.Done():
	}

	shutdownCtx, cancel := context.WithTimeout(context.Background(), 20*time.Second)
	defer cancel()
	return server.Shutdown(shutdownCtx)
}
```

The shutdown uses a **new** context, because the previous one is already cancelled. The 20 seconds fit in the orchestrator's 30.

**Step 2. Separate the two checks.**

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

`shuttingDown` is an `atomic.Bool` that is set on receiving the signal, a few seconds before calling `Shutdown`: that way the load balancer stops sending traffic in time.

**Step 3. A log that hides what is sensitive.**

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

**Step 4. A small, unprivileged image.**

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

`ENTRYPOINT` in list form makes your program receive `SIGTERM` directly.

**Step 5. Measure four things:** traffic, errors, latency (p50 and p99) and saturation, such as the pool connections in use. With OpenTelemetry or Prometheus, use the route **template** (`/orders/{id}`), not the real URL: thousands of ids would create thousands of series.

:::callout[Try it on your machine]{type="tip"}
Add a handler that takes 5 seconds, call it with `curl` and stop the server with Ctrl+C halfway through. With `Shutdown` the response arrives complete; without it, `curl` shows an error. Also run `govulncheck ./...` to review your dependencies.
:::

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Exiting without `Shutdown` | Errors on every deployment | `signal.NotifyContext` and `Shutdown` |
| Querying the database in `/healthz` | Chained restarts when the database fails | Leave it for `/readyz` |
| `log.Printf` with sentences | Searching takes regular expressions | `slog` with fixed keys |
| `log.Fatal` inside a handler | One bad request turns the service off | Return the error |
| Default values for secrets | Production starts with the test key | Exit if the variable is missing |

## Professional judgment

A service is ready for production when someone else can run it without you at three in the morning. Start with shutdown, health and logs: they take an afternoon and prevent most scares. Add tracing when several services are chained. Alert on what the user notices, errors and latency, not on CPU. And rehearse a deployment with real traffic before you need it.

## Checklist

- [ ] The service finishes in-flight requests on receiving `SIGTERM`.
- [ ] `/healthz` depends on nothing external and `/readyz` does.
- [ ] There is one JSON line per request, with an identifier and a duration.
- [ ] Sensitive data is hidden in a central place.
- [ ] The process does not start if configuration is missing.

:::callout[Key idea]{type="key"}
Running a service means giving notice, shutting down well and leaving a trail: handle `SIGTERM`, separate "alive" from "ready" and log data you can search, never secrets.
:::
