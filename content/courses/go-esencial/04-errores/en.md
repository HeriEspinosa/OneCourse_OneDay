---
title: Errors as values
slug: errors
objective: Handle errors as values with %w, errors.Is and errors.As to validate records and report the exact cause of each rejection.
minutes: 50
---

## A real situation

The orders API responds `500 Internal Server Error` when a customer asks for an order that does not exist. The handler compares strings: `if err.Error() == "not found"`. But the repository now returns `"order 123: not found"` and the comparison fails. On top of that, every layer logs the error before returning it: a single failed request produces four identical log lines. Support asks you for correct HTTP codes and one useful log line per failure.

## The concept

**In Go, errors are values.** A function that can fail returns `error` as its last result, and the caller checks it right away:

```go
order, err := repo.Find(ctx, id)
if err != nil {
	return fmt.Errorf("load order %s: %w", id, err)
}
```

There are no exceptions: the error path is explicit and visible in the code. `error` is a single-method interface, `Error() string`.

**Wrapping with `%w`.** `fmt.Errorf("context: %w", err)` creates a new error that **keeps** the original inside. Each layer adds its context, and the final message tells the whole story: `close invoice F-88: load order 123: not found`. With `%v`, only the text is copied and the chain breaks.

**Sentinel errors and `errors.Is`.** A sentinel is an exported error value you compare against:

```go
var ErrNotFound = errors.New("not found")

if errors.Is(err, ErrNotFound) { /* 404 */ }
```

`errors.Is` walks the whole chain of wrapped errors looking for that value, so it keeps working even when the repository adds context. Comparing with `==` or with the text only works if nobody wraps the error.

**Error types and `errors.As`.** When the error must carry data (which field failed, which limit was exceeded), define a type:

```go
type ValidationError struct {
	Field  string
	Reason string
}

func (e *ValidationError) Error() string { return e.Field + ": " + e.Reason }
```

`errors.As(err, &target)` searches the chain for an error of that type and assigns it to `target`. Since Go 1.26, `errors.AsType[*ValidationError](err)` does the same and returns the value directly.

**Several errors at once.** `errors.Join(e1, e2)` groups several errors into one. `errors.Is` and `errors.As` find any of them, which is handy for validating every field of a form in one pass.

**`panic` is not for normal flow.** It is reserved for bugs, that is, invariants your own code guarantees. Input data, the network and files produce errors, not panics.

## Worked example

**Step 1. The repository wraps with context.**

```go
func (r *Repo) Find(ctx context.Context, id string) (*Order, error) {
	row := r.db.QueryRowContext(ctx, "SELECT … WHERE id = $1", id)
	var o Order
	if err := row.Scan(&o.ID, &o.Cents); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, fmt.Errorf("order %s: %w", id, ErrNotFound)
		}
		return nil, fmt.Errorf("order %s: %w", id, err)
	}
	return &o, nil
}
```

It translates the technical error (`sql.ErrNoRows`) into the domain error (`ErrNotFound`). Upper layers do not need to know there is SQL underneath.

**Step 2. The handler decides at the edge.**

```go
func statusFor(err error) int {
	var verr *ValidationError
	switch {
	case errors.Is(err, ErrNotFound):
		return http.StatusNotFound
	case errors.As(err, &verr):
		return http.StatusUnprocessableEntity
	default:
		return http.StatusInternalServerError
	}
}
```

**Step 3. Log once.** Intermediate layers **return** the wrapped error and do not log it. Only the handler writes one log line with the full message and the `request_id`. The four duplicated lines become one that already tells the whole story.

**Step 4. Validate in bulk.** To import records, apply a function that returns `error` to each one, translate each error into a code with `errors.Is` and move on to the next. One bad record does not stop the batch.

:::callout[Try it on your machine]{type="tip"}
In your project, run `go vet ./...`: the *printf* analyzer warns when an `fmt.Errorf` call misuses `%w`. Also add `errcheck` or `golangci-lint` to CI to catch ignored errors. The platform exercises use the standard library only.
:::

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Comparing `err.Error()` with a string | Breaks as soon as context is added | A sentinel with `errors.Is` |
| Wrapping with `%v` | `errors.Is` returns `false` even though that is the cause | Use `%w` |
| Logging and returning in every layer | The same error repeated in the log | Return with context and log only at the edge |
| Ignoring the error with `_` | Silent failures and half-written data | Check it, or document why it is ignored |
| `panic` on invalid data | The service crashes on one bad request | Return an `error` with the cause |

## Professional judgment

Use **sentinels** for conditions the caller tells apart without needing data (`ErrNotFound`, `ErrConflict`). Use **error types** when the caller needs details (field, limit, retry after N seconds). Export only the errors that are part of your contract: each one you export is a compatibility promise. Add context in every layer, without repeating what the wrapped error already says. And translate technical errors into domain errors at the package boundary.

## Checklist

- [ ] I check every `err` right after the call.
- [ ] I wrap with `%w`, adding what I was doing.
- [ ] I tell causes apart with `errors.Is` and `errors.As`, never by comparing strings.
- [ ] I log each error once, at the edge.
- [ ] Input data never causes a `panic`.

:::callout[Key idea]{type="key"}
In Go an error is a value: wrap it with %w to keep the cause, tell it apart with errors.Is or errors.As, and decide what to do with it only at the edge.
:::
