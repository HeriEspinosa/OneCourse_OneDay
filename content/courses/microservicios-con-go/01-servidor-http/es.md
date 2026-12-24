---
title: Un servidor HTTP con la biblioteca estándar
slug: servidor-http
objective: Implementar una API HTTP con net/http que valide el JSON de entrada y responda con códigos y cabeceras correctos.
minutes: 50
---

## Situación real

El servicio de tareas de tu equipo usa un framework que nadie actualiza desde hace tres años. Tiene un fallo curioso: un cliente envía `{"titel": "Comprar pan"}`, con una errata, y la API responde `201` con una tarea sin título. Otro cliente manda un archivo de 2 GB por error y el servicio se queda sin memoria. Te piden reescribirlo con las mínimas dependencias posibles. Desde Go 1.22, el enrutador de la biblioteca estándar basta para la mayoría de los servicios.

## El concepto

**Todo gira alrededor de una interfaz:** `http.Handler`, con un único método `ServeHTTP(w, r)`. El servidor llama a ese método **en una goroutine por petición**, así que cualquier dato compartido necesita protección, por ejemplo un `sync.Mutex`.

**`http.ServeMux` entiende métodos y variables:**

- `"GET /tasks/{id}"` atiende solo `GET` (y `HEAD`). El valor se lee con `r.PathValue("id")`.
- Si la ruta existe con otro método, responde `405` con la cabecera `Allow`.
- Gana el patrón más específico: `GET /tasks/latest` tiene prioridad sobre `GET /tasks/{id}`.
- Dos patrones que compiten sin que uno sea más específico provocan un pánico **al registrar**, no en producción.

**El orden de la respuesta importa.** Primero las cabeceras, después `WriteHeader(código)` y por último el cuerpo. Una cabecera cambiada después de `WriteHeader` no se envía, y no hay ningún error que lo avise. Si escribes el cuerpo sin llamar antes a `WriteHeader`, el código es `200`.

**Leer JSON con cuidado.** `json.NewDecoder(r.Body).Decode(&v)` es permisivo de tres formas:

- ignora los campos desconocidos, y así pasan las erratas;
- lee **solo el primer valor**: en `{"title":"a"} basura` acepta el objeto y olvida el resto;
- no limita el tamaño del cuerpo.

Las tres se corrigen con `DisallowUnknownFields`, una comprobación de final y `http.MaxBytesReader`.

**`400` o `422`.** Usa `400` cuando no puedes ni leer la petición, y `422` cuando la lees pero incumple una regla, como un título vacío. Los parámetros de la query se leen con `r.URL.Query().Get("page")`: siempre son texto, y un valor ausente llega como texto vacío, así que conviértelos y valídalos igual que el cuerpo.

**Un servidor real necesita tiempos límite.** `http.ListenAndServe` no pone ninguno: un cliente lento puede mantener conexiones abiertas para siempre. Crea un `http.Server` y configúralos.

## Ejemplo trabajado

**Paso 1. Registra las rutas en una función que devuelve un `http.Handler`.** Así se puede probar sin abrir un puerto:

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

Fíjate en cada `return` después de un error: sin él, el código sigue y escribe dos respuestas.

**Paso 2. Centraliza la escritura de JSON.**

```go
func writeJSON(w http.ResponseWriter, status int, value any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	if err := json.NewEncoder(w).Encode(value); err != nil {
		slog.Error("escribir respuesta", "err", err)
	}
}
```

**Paso 3. Centraliza la lectura estricta.**

```go
func decodeJSON(w http.ResponseWriter, r *http.Request, dst any) error {
	decoder := json.NewDecoder(http.MaxBytesReader(w, r.Body, 1<<20)) // 1 MiB
	decoder.DisallowUnknownFields()
	if err := decoder.Decode(dst); err != nil {
		return err
	}
	if _, err := decoder.Token(); err != io.EOF {
		return errors.New("hay datos después del objeto JSON")
	}
	return nil
}
```

Con esto, `{"titel": "…"}` produce el error `json: unknown field "titel"` y un `400` para el cliente.

**Paso 4. Arranca con tiempos límite.**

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

:::callout[Práctica en tu máquina]{type="tip"}
Arranca el servidor y prueba con `curl -i` un JSON con un campo de más, uno seguido de basura y un `PUT` a una ruta que solo admite `GET`. Después lanza `go run -race .` y varias peticiones a la vez para comprobar que no hay carreras de datos.
:::

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Olvidar `return` tras un error | *superfluous response.WriteHeader call* en el registro | `return` justo después de `writeError` |
| Cabeceras después de `WriteHeader` | El cliente recibe `text/plain` | Cabeceras, código y cuerpo, en ese orden |
| Un map compartido sin proteger | `fatal error: concurrent map writes` | `sync.Mutex` o una base de datos |
| `http.ListenAndServe` en producción | Conexiones que nunca se cierran | `http.Server` con tiempos límite |
| Usar `http.DefaultServeMux` | Un paquete importado añade rutas sin que lo sepas | `http.NewServeMux()` propio |

## Criterio profesional

Empieza con la biblioteca estándar: es estable, la conoce todo el mundo y no hay que actualizarla aparte. Un enrutador externo como `chi` se justifica si necesitas agrupar muchas rutas con middlewares distintos, y es compatible con `http.Handler`. Desconfía de los frameworks que imponen su propio tipo de contexto, porque todo tu código queda atado a ellos. Mantén los manejadores finos: leer la petición, llamar a la lógica y escribir la respuesta.

## Checklist

- [ ] Registro las rutas con método en un `ServeMux` propio.
- [ ] El JSON de entrada tiene límite de tamaño y no admite campos desconocidos.
- [ ] Escribo cabeceras, código y cuerpo en ese orden.
- [ ] Todo dato compartido entre peticiones está protegido.
- [ ] El `http.Server` tiene tiempos límite.

:::callout[Idea clave]{type="key"}
`net/http` te da el enrutador y el servidor; el rigor lo pones tú: entrada estricta y limitada, respuestas en orden y tiempos límite en todo.
:::
