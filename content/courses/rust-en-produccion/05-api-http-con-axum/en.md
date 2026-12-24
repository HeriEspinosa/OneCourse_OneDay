---
title: An HTTP API with axum and typed errors
slug: http-api-with-axum
objective: Build an HTTP API in Rust with axum using validated types and a single error enum that translates into HTTP responses.
minutes: 50
---

## A real situation

The first version of the bookings API works, but every handler ends in `.unwrap()` or in a tuple with a different text. A seat that does not exist returns `500`. Two people manage to book the same seat because one function forgot to check. And when the database fails, the client receives the full message, server name included. The language can prevent all three problems if you ask it to through types.

## The concept

**axum builds on Tokio and Tower.** A `Router` maps routes to ordinary `async` functions. There are no macros: the handler's parameters say what it needs.

**Extractors read the request:**

- `Path(seat): Path<u32>` reads `/seats/{seat}`. If it is not a number, it responds `400` without entering your function.
- `Query(filter): Query<Filter>` reads the URL parameters.
- `State(state): State<AppState>` gives access to what is shared: the database pool, the configuration.
- `Json(body): Json<T>` reads the body and **must come last**, because it consumes the request.

With `Json`, axum tells failures apart: `415` if the content type is not JSON, `400` if it is badly written and `422` if it is well written but does not fit your type.

**Anything that implements `IntoResponse` can be returned:** a `(StatusCode, Json<T>)` tuple, a text or your own error. A handler that returns `Result<T, ApiError>` can use `?` at every step.

**A single error enum.** Each variant is a situation your API knows how to explain. The conversion to HTTP lives in one `match`, and if you add a variant the compiler forces you to decide its code.

**Parse, don't validate.** Instead of checking a `u32` in every function, create a `Seat` type whose only constructor checks it. Whoever receives a `Seat` knows that it is correct. Forgetting the check is no longer possible.

## Worked example

**Step 1. The errors the API recognizes.**

```rust
#[derive(Debug, thiserror::Error)]
pub enum ApiError {
    #[error("seat {0} does not exist")]
    SeatNotFound(u32),
    #[error("seat {0} is already taken")]
    SeatTaken(u32),
    #[error("internal error")]
    Internal(#[from] std::io::Error),
}
```

`#[from]` lets `?` convert the technical error. Its public text is "internal error": the detail does not leave the server.

**Step 2. A single place where they become HTTP.**

```rust
impl IntoResponse for ApiError {
    fn into_response(self) -> Response {
        let status = match &self {
            ApiError::SeatNotFound(_) => StatusCode::NOT_FOUND,
            ApiError::SeatTaken(_) => StatusCode::CONFLICT,
            ApiError::Internal(cause) => {
                tracing::error!(%cause, "internal failure");
                StatusCode::INTERNAL_SERVER_ERROR
            }
        };
        (status, Json(serde_json::json!({ "error": self.to_string() }))).into_response()
    }
}
```

**Step 3. The handler reads like the use case.**

```rust
async fn hold_seat(
    State(state): State<AppState>,
    Path(seat): Path<u32>,
    Json(request): Json<HoldRequest>,
) -> Result<(StatusCode, Json<Hold>), ApiError> {
    if !(1..=50).contains(&seat) {
        return Err(ApiError::SeatNotFound(seat));
    }
    let mut seats = state.seats.lock().unwrap();
    if seats.contains_key(&seat) {
        return Err(ApiError::SeatTaken(seat));
    }
    seats.insert(seat, request.user.clone());
    Ok((StatusCode::CREATED, Json(Hold { seat, user: request.user })))
}
```

Checking and inserting under the **same** lock prevents double booking. With a database, a unique constraint plays that role: with several instances of the service, an in-memory `Mutex` is not enough.

**Step 4. Assemble the router and test it without opening a port.**

```rust
pub fn app(state: AppState) -> Router {
    Router::new()
        .route("/seats/{seat}/hold", post(hold_seat))
        .with_state(state)
}

#[tokio::test]
async fn a_seat_is_not_booked_twice() {
    let app = app(AppState::default());
    let first = app.clone().oneshot(hold(7, "ana")).await.unwrap();
    let second = app.oneshot(hold(7, "luis")).await.unwrap();
    assert_eq!(first.status(), StatusCode::CREATED);
    assert_eq!(second.status(), StatusCode::CONFLICT);
}
```

`oneshot`, from the `ServiceExt` trait in `tower`, sends a request to the in-memory router. The helper function `hold` creates the `POST` request.

**Step 5. Add cross-cutting concerns as layers.** `tower-http` provides time limits, compression, tracing and CORS with `.layer(…)`. For the database, `sqlx` checks your SQL queries at compile time.

:::callout[Try it on your machine]{type="tip"}
Create the project with `cargo add axum serde --features serde/derive` and `cargo add tokio --features full`. Use `curl -i` to try an invalid number, a truncated JSON document and one with an extra field: compare `400`, `400` and `422`. To reject unknown fields, add `#[serde(deny_unknown_fields)]`.
:::

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| `unwrap()` in a handler | The connection is cut without a response | `?` with `ApiError` |
| Building the error response in each function | Different formats | `IntoResponse` in a single place |
| Sending the database error to the client | Internal names in the response | An `Internal` variant with generic text |
| `Json` before other extractors | A compile error that is hard to read | `Json` last; `#[axum::debug_handler]` explains it |
| Checking and writing under two locks | Duplicate bookings | A single lock or a unique constraint |

## Professional judgment

axum is a good default choice: the Tokio team maintains it and everything from Tower works with it. Separate the domain from the transport: the bookings module should not import `StatusCode`. That way you can test it without HTTP and reuse it in a job or a command line. Do not create one error variant per possible failure, but one per **different response** the client must handle. And publish the contract: `utoipa` generates OpenAPI from your types.

## Checklist

- [ ] No handler uses `unwrap()` on external data.
- [ ] Every error goes through a single `IntoResponse`.
- [ ] Invalid data cannot be represented in the domain.
- [ ] Internal errors are logged and not sent.
- [ ] Routes are tested in memory with `oneshot`.

:::callout[Key idea]{type="key"}
Let the types do the work: valid data has its type, a failure has its variant and a single `match` decides what the client sees.
:::
