---
title: Middleware and request context
slug: middleware-and-context
objective: Compose identification, recovery and authentication middlewares in Go and pass request data with context.
minutes: 50
---

## A real situation

Every handler in your service repeats the same twenty lines: check the token, measure the time and log the request. In three of them someone forgot the token, and one of those returns invoices. When support asks about an error, there is no way to match the complaint with a log line. And a nil pointer in a handler cuts the connection without answering anything: the client sees a network error.

## The concept

**A middleware wraps a handler and returns another one:**

```go
type Middleware func(http.Handler) http.Handler
```

It can act before calling the next one, after it or instead of it. Since input and output have the same type, they can be chained without limit.

**The order is a design decision.** The outermost one runs first on the way in and last on the way out. Whatever must **always** be present, such as the request identifier, goes outside everything else. If authentication were further out, the `401` responses would leave without an identifier.

**`context.Context` travels with the request.** `r.Context()` carries two things:

- **The stop signal.** It is cancelled when the client disconnects or a time limit expires. Pass it as the first parameter to anything that waits: queries, HTTP calls, channels.
- **Request data**, such as the user or the identifier. It is not meant for passing dependencies or optional parameters: those go in the function signature.

The key of a value must have an **unexported type of your own**. With a string, two packages using `"user"` would overwrite each other.

**A panic does not bring the server down, but it cuts the connection.** `net/http` catches it per request, writes the trace and closes. The client receives an `EOF`, not a `500`. A recovery middleware turns that cut into a response. It only works in the same goroutine: a panic in a goroutine you start **does** end the process.

**A middleware should not read the body** unless it makes it available again: `r.Body` can only be read once, and the handler would find it empty.

## Worked example

**Step 1. A function to chain in reading order.**

```go
func chain(h http.Handler, middlewares ...Middleware) http.Handler {
	for i := len(middlewares) - 1; i >= 0; i-- {
		h = middlewares[i](h)
	}
	return h
}

handler := chain(mux, withRequestID, withRecovery, withAccessLog, withAuth)
```

It reads from the outside in: identifier, recovery, logging and authentication.

**Step 2. Store and read a value with your own key.**

```go
type requestIDKey struct{}

func withRequestID(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		id := rand.Text()
		w.Header().Set("X-Request-ID", id)
		ctx := context.WithValue(r.Context(), requestIDKey{}, id)
		next.ServeHTTP(w, r.WithContext(ctx))
	})
}

func requestIDFrom(ctx context.Context) string {
	id, _ := ctx.Value(requestIDKey{}).(string)
	return id
}
```

`rand.Text` comes from `crypto/rand`. The `requestIDFrom` function keeps the rest of the code from knowing the key.

**Step 3. Recover from panics.**

```go
func withRecovery(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		defer func() {
			value := recover()
			if value == nil {
				return
			}
			if value == http.ErrAbortHandler {
				panic(value)
			}
			slog.Error("panic", "request_id", requestIDFrom(r.Context()),
				"value", value, "stack", string(debug.Stack()))
			http.Error(w, "internal", http.StatusInternalServerError)
		}()
		next.ServeHTTP(w, r)
	})
}
```

`http.ErrAbortHandler` is the official way to cut a response on purpose, so it is let through. The client receives a generic text; the trace stays in the log.

**Step 4. Capture the status code for the log.** `http.ResponseWriter` does not let you read it, so you wrap it:

```go
type statusRecorder struct {
	http.ResponseWriter
	status int
}

func (s *statusRecorder) WriteHeader(code int) {
	s.status = code
	s.ResponseWriter.WriteHeader(code)
}

func (s *statusRecorder) Unwrap() http.ResponseWriter { return s.ResponseWriter }
```

Create it with `status: http.StatusOK`, because a handler can write without calling `WriteHeader`. `Unwrap` lets `http.ResponseController` still find the original's functions, such as `Flush`.

:::callout[Try it on your machine]{type="tip"}
Add a handler that does `panic("test")` and call it with `curl -i` with and without the recovery middleware. Without it you will see `Empty reply from server`. Then swap the order of two middlewares and watch which headers disappear from a `401`.
:::

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Authenticating inside each handler | Some route is left open | A middleware that closes by default |
| A context key of type `string` | `go vet` or `staticcheck` warn | `type userKey struct{}` |
| Using `context.Background()` inside a request | Work goes on after the client leaves | `r.Context()` |
| Storing the context in a struct | Requests that share cancellation | Pass it as the first parameter |
| Starting a goroutine without recovery | A panic ends the process | `recover` inside that goroutine |

## Professional judgment

Put in middlewares whatever is **cross-cutting**: identity, logging, metrics, size and rate limits. Business logic, including the check that a resource belongs to the user, goes in the handler or the service, where the resource is known. Keep the chain short and visible in a single file: a newcomer should be able to read in ten seconds where a request goes through.

## Checklist

- [ ] The identifier appears in every response, errors included.
- [ ] A panic answers `500` and leaves the trace in the log.
- [ ] Routes require a session by default, and the public ones are a short list.
- [ ] Context keys are unexported types of my own.
- [ ] `r.Context()` reaches every query and external call.

:::callout[Key idea]{type="key"}
One middleware wraps another, and the order decides what errors get to see. The context carries the cancellation and the identity of the request, never your dependencies.
:::
