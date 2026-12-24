---
title: An HTTP server with the standard library
slug: http-server
objective: Implement an HTTP API with net/http that validates incoming JSON and answers with the right codes and headers.
minutes: 50
---

## A real situation

Your team's tasks service uses a framework nobody has updated for three years. It has a curious flaw: a client sends `{"titel": "Buy bread"}`, with a typo, and the API answers `201` with a task that has no title. Another client sends a 2 GB file by mistake and the service runs out of memory. You are asked to rewrite it with as few dependencies as possible. Since Go 1.22, the standard library router is enough for most services.

## The concept

**Everything revolves around one interface:** `http.Handler`, with a single method `ServeHTTP(w, r)`. The server calls that method **in one goroutine per request**, so any shared data needs protection, for example a `sync.Mutex`.

**`http.ServeMux` understands methods and variables:**

- `"GET /tasks/{id}"` only serves `GET` (and `HEAD`). The value is read with `r.PathValue("id")`.
- If the route exists with another method, it answers `405` with the `Allow` header.
- The most specific pattern wins: `GET /tasks/latest` takes priority over `GET /tasks/{id}`.
- Two patterns that compete without one being more specific cause a panic **when registering**, not in production.

**The order of the response matters.** First the headers, then `WriteHeader(code)` and finally the body. A header changed after `WriteHeader` is not sent, and no error warns you. If you write the body without calling `WriteHeader` first, the code is `200`.

**Read JSON carefully.** `json.NewDecoder(r.Body).Decode(&v)` is lenient in three ways:

- it ignores unknown fields, so typos get through;
- it reads **only the first value**: in `{"title":"a"} garbage` it accepts the object and forgets the rest;
- it does not limit the size of the body.

All three are fixed with `DisallowUnknownFields`, an end-of-input check and `http.MaxBytesReader`.

**`400` or `422`.** Use `400` when you cannot even read the request, and `422` when you can read it but it breaks a rule, such as an empty title. Query parameters are read with `r.URL.Query().Get("page")`: they are always text, and a missing value arrives as an empty string, so convert and validate them just like the body.

**A real server needs time limits.** `http.ListenAndServe` sets none: a slow client can keep connections open forever. Create an `http.Server` and configure them.

## Worked example

**Step 1. Register the routes in a function that returns an `http.Handler`.** That way it can be tested without opening a port:

```go
func newAPI(store *TaskStore) http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /tasks/{id}", func(w http.ResponseWriter, r *http.Request) {
		id, err := strconv.Atoi(r.PathValue("id"))
		if err != nil {
			writeError(w, http.StatusNotFound, "not_found")
			return
		}
		task, ok := store.Find(id)
		if !ok {
			writeError(w, http.StatusNotFound, "not_found")
			return
		}
		writeJSON(w, http.StatusOK, task)
	})
	return mux
}
```

Notice each `return` after an error: without it, the code goes on and writes two responses.

**Step 2. Centralize writing JSON.**

```go
func writeJSON(w http.ResponseWriter, status int, value any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	if err := json.NewEncoder(w).Encode(value); err != nil {
		slog.Error("write response", "err", err)
	}
}
```

**Step 3. Centralize strict reading.**

```go
func decodeJSON(w http.ResponseWriter, r *http.Request, dst any) error {
	decoder := json.NewDecoder(http.MaxBytesReader(w, r.Body, 1<<20)) // 1 MiB
	decoder.DisallowUnknownFields()
	if err := decoder.Decode(dst); err != nil {
		return err
	}
	if _, err := decoder.Token(); err != io.EOF {
		return errors.New("there is data after the JSON object")
	}
	return nil
}
```

With this, `{"titel": "…"}` produces the error `json: unknown field "titel"` and a `400` for the client.

**Step 4. Start with time limits.**

```go
server := &http.Server{
	Addr:              ":8080",
	Handler:           newAPI(store),
	ReadHeaderTimeout: 5 * time.Second,
	ReadTimeout:       10 * time.Second,
	WriteTimeout:      15 * time.Second,
	IdleTimeout:       60 * time.Second,
}
log.Fatal(server.ListenAndServe())
```

:::callout[Try it on your machine]{type="tip"}
Start the server and use `curl -i` to try a JSON document with an extra field, one followed by garbage and a `PUT` to a route that only supports `GET`. Then run `go run -race .` and several requests at once to check that there are no data races.
:::

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Forgetting `return` after an error | *superfluous response.WriteHeader call* in the log | `return` right after `writeError` |
| Headers after `WriteHeader` | The client receives `text/plain` | Headers, code and body, in that order |
| An unprotected shared map | `fatal error: concurrent map writes` | `sync.Mutex` or a database |
| `http.ListenAndServe` in production | Connections that never close | `http.Server` with time limits |
| Using `http.DefaultServeMux` | An imported package adds routes without your knowledge | Your own `http.NewServeMux()` |

## Professional judgment

Start with the standard library: it is stable, everybody knows it and it does not need separate updates. An external router such as `chi` pays off if you need to group many routes with different middlewares, and it is compatible with `http.Handler`. Be wary of frameworks that impose their own context type, because all your code ends up tied to them. Keep handlers thin: read the request, call the logic and write the response.

## Checklist

- [ ] I register routes with a method in my own `ServeMux`.
- [ ] Incoming JSON has a size limit and does not accept unknown fields.
- [ ] I write headers, code and body in that order.
- [ ] All data shared between requests is protected.
- [ ] The `http.Server` has time limits.

:::callout[Key idea]{type="key"}
`net/http` gives you the router and the server; the rigor is up to you: strict and bounded input, responses in order and time limits everywhere.
:::
