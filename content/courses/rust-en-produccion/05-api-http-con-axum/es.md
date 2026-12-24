---
title: Una API HTTP con axum y errores tipados
slug: api-http-con-axum
objective: Construir una API HTTP en Rust con axum usando tipos validados y un único enum de errores que se traduce a respuestas HTTP.
minutes: 50
---

## Situación real

La primera versión de la API de reservas funciona, pero cada manejador termina en `.unwrap()` o en una tupla con un texto distinto. Un asiento inexistente devuelve `500`. Dos personas consiguen reservar el mismo asiento porque una función olvidó comprobarlo. Y cuando la base de datos falla, el cliente recibe el mensaje completo, con el nombre del servidor incluido. El lenguaje puede evitar los tres problemas si se lo pides con los tipos.

## El concepto

**axum construye sobre Tokio y Tower.** Un `Router` asocia rutas con funciones `async` normales. No hay macros: los parámetros del manejador dicen qué necesita.

**Los extractores leen la petición:**

- `Path(seat): Path<u32>` lee `/seats/{seat}`. Si no es un número, responde `400` sin entrar en tu función.
- `Query(filter): Query<Filter>` lee los parámetros de la URL.
- `State(state): State<AppState>` da acceso a lo compartido: el pool de la base, la configuración.
- `Json(body): Json<T>` lee el cuerpo y **debe ir el último**, porque consume la petición.

Con `Json`, axum distingue los fallos: `415` si el tipo de contenido no es JSON, `400` si está mal escrito y `422` si está bien escrito pero no encaja en tu tipo.

**Todo lo que implementa `IntoResponse` se puede devolver:** una tupla `(StatusCode, Json<T>)`, un texto o tu propio error. Un manejador que devuelve `Result<T, ApiError>` puede usar `?` en cada paso.

**Un solo enum de errores.** Cada variante es una situación que tu API sabe explicar. La conversión a HTTP está en un único `match`, y si añades una variante el compilador te obliga a decidir su código.

**Analiza, no valides.** En lugar de comprobar un `u32` en cada función, crea un tipo `Seat` cuyo único constructor lo comprueba. Quien recibe un `Seat` sabe que es correcto. Olvidar la comprobación deja de ser posible.

## Ejemplo trabajado

**Paso 1. Los errores que la API reconoce.**

```rust
#[derive(Debug, thiserror::Error)]
pub enum ApiError {
    #[error("el asiento {0} no existe")]
    SeatNotFound(u32),
    #[error("el asiento {0} ya está reservado")]
    SeatTaken(u32),
    #[error("error interno")]
    Internal(#[from] std::io::Error),
}
```

`#[from]` permite que `?` convierta el error técnico. Su texto público es «error interno»: el detalle no sale del servidor.

**Paso 2. Un único lugar donde se convierten en HTTP.**

```rust
impl IntoResponse for ApiError {
    fn into_response(self) -> Response {
        let status = match &self {
            ApiError::SeatNotFound(_) => StatusCode::NOT_FOUND,
            ApiError::SeatTaken(_) => StatusCode::CONFLICT,
            ApiError::Internal(cause) => {
                tracing::error!(%cause, "fallo interno");
                StatusCode::INTERNAL_SERVER_ERROR
            }
        };
        (status, Json(serde_json::json!({ "error": self.to_string() }))).into_response()
    }
}
```

**Paso 3. El manejador se lee como el caso de uso.**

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

Comprobar e insertar bajo el **mismo** bloqueo impide la doble reserva. Con una base de datos, ese papel lo hace una restricción única: con varias instancias del servicio, un `Mutex` en memoria no basta.

**Paso 4. Monta el enrutador y pruébalo sin abrir un puerto.**

```rust
pub fn app(state: AppState) -> Router {
    Router::new()
        .route("/seats/{seat}/hold", post(hold_seat))
        .with_state(state)
}

#[tokio::test]
async fn un_asiento_no_se_reserva_dos_veces() {
    let app = app(AppState::default());
    let first = app.clone().oneshot(hold(7, "ana")).await.unwrap();
    let second = app.oneshot(hold(7, "luis")).await.unwrap();
    assert_eq!(first.status(), StatusCode::CREATED);
    assert_eq!(second.status(), StatusCode::CONFLICT);
}
```

`oneshot`, del trait `ServiceExt` de `tower`, envía una petición al enrutador en memoria. La función auxiliar `hold` crea la petición `POST`.

**Paso 5. Añade lo transversal como capas.** `tower-http` aporta límites de tiempo, compresión, trazas y CORS con `.layer(…)`. Para la base de datos, `sqlx` comprueba tus consultas SQL al compilar.

:::callout[Práctica en tu máquina]{type="tip"}
Crea el proyecto con `cargo add axum serde --features serde/derive` y `cargo add tokio --features full`. Prueba con `curl -i` un número inválido, un JSON cortado y uno con un campo de más: compara `400`, `400` y `422`. Para rechazar campos desconocidos, añade `#[serde(deny_unknown_fields)]`.
:::

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| `unwrap()` en un manejador | La conexión se corta sin respuesta | `?` con `ApiError` |
| Construir la respuesta de error en cada función | Formatos distintos | `IntoResponse` en un solo sitio |
| Enviar el error de la base al cliente | Nombres internos en la respuesta | Variante `Internal` con texto genérico |
| `Json` antes que otros extractores | Un error de compilación difícil de leer | `Json` el último; `#[axum::debug_handler]` lo explica |
| Comprobar y escribir en dos bloqueos | Reservas duplicadas | Un solo bloqueo o una restricción única |

## Criterio profesional

axum es una buena elección por defecto: lo mantiene el equipo de Tokio y todo lo de Tower le sirve. Separa el dominio del transporte: el módulo de reservas no debería importar `StatusCode`. Así puedes probarlo sin HTTP y reutilizarlo en una tarea o en una línea de comandos. No crees una variante de error por cada fallo posible, sino por cada **respuesta distinta** que el cliente deba manejar. Y publica el contrato: `utoipa` genera OpenAPI a partir de tus tipos.

## Checklist

- [ ] Ningún manejador usa `unwrap()` con datos externos.
- [ ] Todos los errores pasan por un único `IntoResponse`.
- [ ] Los datos inválidos no se pueden representar en el dominio.
- [ ] Los errores internos se registran y no se envían.
- [ ] Las rutas se prueban en memoria con `oneshot`.

:::callout[Idea clave]{type="key"}
Deja que los tipos trabajen: un dato válido tiene su tipo, un fallo tiene su variante y un solo `match` decide qué ve el cliente.
:::
