---
title: Fast and reliable tests
slug: testing
objective: Design table tests, HTTP handler tests and tests for time-dependent code in Go that are fast and never flaky.
minutes: 50
---

## A real situation

Your service's suite takes eleven minutes, and one run in five fails for no reason. The team has learned to press "retry" until it turns green, and that is how a bug the tests **did** detect reached production. When you look at them, you find `time.Sleep(2 * time.Second)` everywhere, fixed ports and tests that depend on the order in which they run.

## The concept

**The basics come built in.** A `_test.go` file, a `TestSomething(t *testing.T)` function and `go test ./...`. `t.Errorf` records the failure and goes on; `t.Fatalf` stops that test. Use `Fatalf` when it makes no sense to continue.

**Table tests.** The cases are data and the logic is written once. With `t.Run`, each case has a name, can be run separately with `-run` and does not hide the others when it fails.

**`httptest` tests HTTP without an external network:**

- `httptest.NewRecorder()` captures the response of a handler without opening any port. It is the fastest option. Read the outcome with `rec.Result()`, which shows what the client would receive.
- `httptest.NewServer(handler)` starts a real server on a free port. Use it to test **your client** against a simulated provider.

**Doubles without libraries.** Since Go interfaces are satisfied implicitly, declare a small one where you use it and write a five-line fake type by hand.

**Time is controlled, not waited for.** `testing/synctest` runs the test in a bubble with a virtual clock: when every goroutine is blocked, time jumps forward. An "expires in one hour" test finishes in milliseconds and always gives the same result.

**Tools that find what you did not imagine:**

- `go test -race` detects data races in the code that runs.
- `go test -fuzz` generates inputs until it finds one that breaks your function.
- `go test` also runs part of `go vet`: for example, it rejects a call to `slog` with a key that has no value.

**The order should not matter.** With `-shuffle=on`, Go runs the tests in random order and prints the seed so that you can repeat it. If something fails, two tests share state.

**Cleanup and context.** `t.Cleanup` undoes what you created, `t.TempDir` gives you a folder that deletes itself and `t.Context()` is cancelled when the test ends.

## Worked example

**Step 1. A table for the handler.**

```go
func TestCreateTask(t *testing.T) {
	tests := []struct {
		name string
		body string
		want int
	}{
		{"valid", `{"title":"Read"}`, http.StatusCreated},
		{"unknown field", `{"titel":"Read"}`, http.StatusBadRequest},
		{"empty title", `{"title":"  "}`, http.StatusUnprocessableEntity},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			rec := httptest.NewRecorder()
			req := httptest.NewRequest("POST", "/tasks", strings.NewReader(tt.body))
			newAPI().ServeHTTP(rec, req)
			if got := rec.Result().StatusCode; got != tt.want {
				t.Errorf("POST %s: status %d, want %d", tt.body, got, tt.want)
			}
		})
	}
}
```

Each case creates its own API, so none depends on another. The message says what was sent, what came back and what was expected.

**Step 2. A fake provider to test your client.**

```go
func TestGetRateServerError(t *testing.T) {
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusServiceUnavailable)
	}))
	defer server.Close()

	_, err := getRate(t.Context(), server.URL)
	if status, ok := errors.AsType[*StatusError](err); !ok || status.Code != 503 {
		t.Fatalf("error = %v, want StatusError 503", err)
	}
}
```

**Step 3. A session that expires, without waiting.**

```go
func TestSessionExpires(t *testing.T) {
	synctest.Test(t, func(t *testing.T) {
		store := NewSessionStore(30 * time.Minute)
		store.Save("s1", "ana")

		time.Sleep(29 * time.Minute)
		if _, ok := store.Get("s1"); !ok {
			t.Error("the session expired too early")
		}
		time.Sleep(2 * time.Minute)
		if _, ok := store.Get("s1"); ok {
			t.Error("the session is still alive after 31 minutes")
		}
	})
}
```

The 31 minutes are virtual. `NewSessionStore` uses the ordinary `time.Now`, without injecting clocks.

**Step 4. Run what matters at each moment.** While you code: `go test ./tasks -run TestCreateTask`. In continuous integration: `go test -race ./...`. To rule out flaky tests: `go test -count=50 -shuffle=on ./tasks`.

:::callout[Try it on your machine]{type="tip"}
Look for tests with `time.Sleep` in your project and rewrite one with `testing/synctest`. Then write a `FuzzDecode` for your JSON reader and leave it running for a minute with `go test -fuzz=FuzzDecode -fuzztime=60s`.
:::

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| A real `time.Sleep` to wait for a goroutine | Slowness and failures on busy machines | `synctest`, a channel or a `WaitGroup` |
| Shared global state | Fails with `-shuffle=on` | Create the data in each test |
| Messages such as "failed" | You have to debug to know what happened | Input, got and want |
| Faking everything | Green even though the SQL is wrong | A real database in a container for repositories |
| Retrying until it turns green | Nobody trusts the suite | Fix or delete the flaky test |

## Professional judgment

Test the **observable behavior**: what the handler answers, not which internal functions it calls. That way you can rewrite the inside without touching the tests. Have many fast tests on the logic, some integration tests with the real database and very few end-to-end ones. A flaky test is worse than none, because it teaches people to ignore failures. And coverage tells you what you have **not** tested, not that the rest is right.

## Checklist

- [ ] My table tests have names that explain the case.
- [ ] Each test creates and cleans up its own data.
- [ ] No test waits for real time.
- [ ] Continuous integration uses `-race`.
- [ ] A failure can be understood by reading only its message.

:::callout[Key idea]{type="key"}
A good test is fast, independent and explains itself when it fails. Control the time and the data, and never learn to ignore a red.
:::
