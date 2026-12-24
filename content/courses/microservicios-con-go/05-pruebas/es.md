---
title: Pruebas rápidas y fiables
slug: pruebas
objective: Diseñar pruebas de tabla, de manejadores HTTP y de código con tiempo en Go que sean rápidas y no fallen al azar.
minutes: 50
---

## Situación real

La suite de tu servicio tarda once minutos y una de cada cinco ejecuciones falla sin motivo. El equipo ha aprendido a pulsar «repetir» hasta que sale verde, y así llegó a producción un fallo que las pruebas **sí** detectaban. Al mirarlas, encuentras `time.Sleep(2 * time.Second)` por todas partes, puertos fijos y pruebas que dependen del orden en que se ejecutan.

## El concepto

**Lo básico viene de serie.** Un archivo `_test.go`, una función `TestAlgo(t *testing.T)` y `go test ./...`. `t.Errorf` anota el fallo y sigue; `t.Fatalf` detiene esa prueba. Usa `Fatalf` cuando no tenga sentido continuar.

**Pruebas de tabla.** Los casos son datos y la lógica se escribe una vez. Con `t.Run`, cada caso tiene nombre, se ejecuta por separado con `-run` y su fallo no oculta los demás.

**`httptest` prueba HTTP sin red externa:**

- `httptest.NewRecorder()` captura la respuesta de un manejador sin abrir ningún puerto. Es lo más rápido. Lee el resultado con `rec.Result()`, que muestra lo que recibiría el cliente.
- `httptest.NewServer(handler)` levanta un servidor real en un puerto libre. Úsalo para probar **tu cliente** contra un proveedor simulado.

**Dobles sin bibliotecas.** Como las interfaces de Go se cumplen de forma implícita, declara una pequeña donde la usas y escribe a mano un tipo falso de cinco líneas.

**El tiempo se controla, no se espera.** `testing/synctest` ejecuta la prueba en una burbuja con un reloj virtual: cuando todas las goroutines están bloqueadas, el tiempo avanza de golpe. Una prueba de «caduca en una hora» termina en milisegundos y siempre da el mismo resultado.

**Herramientas que encuentran lo que no imaginaste:**

- `go test -race` detecta carreras de datos en el código que se ejecuta.
- `go test -fuzz` genera entradas hasta encontrar una que rompe tu función.
- `go test` pasa además parte de `go vet`: por ejemplo, rechaza una llamada a `slog` con una clave sin valor.

**El orden no debe importar.** Con `-shuffle=on`, Go ejecuta las pruebas en orden aleatorio e imprime la semilla para repetirlo. Si algo falla, dos pruebas comparten estado.

**Limpieza y contexto.** `t.Cleanup` deshace lo que creaste, `t.TempDir` da una carpeta que se borra sola y `t.Context()` se cancela al terminar la prueba.

## Ejemplo trabajado

**Paso 1. Una tabla para el manejador.**

```go
func TestCreateTask(t *testing.T) {
	tests := []struct {
		name string
		body string
		want int
	}{
		{"válida", `{"title":"Leer"}`, http.StatusCreated},
		{"campo desconocido", `{"titel":"Leer"}`, http.StatusBadRequest},
		{"título vacío", `{"title":"  "}`, http.StatusUnprocessableEntity},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			rec := httptest.NewRecorder()
			req := httptest.NewRequest("POST", "/tasks", strings.NewReader(tt.body))
			newAPI().ServeHTTP(rec, req)
			if got := rec.Result().StatusCode; got != tt.want {
				t.Errorf("POST %s: estado %d, se esperaba %d", tt.body, got, tt.want)
			}
		})
	}
}
```

Cada caso crea su propia API, así que ninguno depende de otro. El mensaje dice qué se envió, qué se obtuvo y qué se esperaba.

**Paso 2. Un proveedor falso para probar tu cliente.**

```go
func TestGetRateServerError(t *testing.T) {
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusServiceUnavailable)
	}))
	defer server.Close()

	_, err := getRate(t.Context(), server.URL)
	if status, ok := errors.AsType[*StatusError](err); !ok || status.Code != 503 {
		t.Fatalf("error = %v, se esperaba StatusError 503", err)
	}
}
```

**Paso 3. Una sesión que caduca, sin esperar.**

```go
func TestSessionExpires(t *testing.T) {
	synctest.Test(t, func(t *testing.T) {
		store := NewSessionStore(30 * time.Minute)
		store.Save("s1", "ana")

		time.Sleep(29 * time.Minute)
		if _, ok := store.Get("s1"); !ok {
			t.Error("la sesión caducó antes de tiempo")
		}
		time.Sleep(2 * time.Minute)
		if _, ok := store.Get("s1"); ok {
			t.Error("la sesión sigue viva después de 31 minutos")
		}
	})
}
```

Los 31 minutos son virtuales. `NewSessionStore` usa `time.Now` normal, sin inyectar relojes.

**Paso 4. Ejecuta lo que importa en cada momento.** Mientras programas: `go test ./tasks -run TestCreateTask`. En la integración continua: `go test -race ./...`. Para descartar pruebas inestables: `go test -count=50 -shuffle=on ./tasks`.

:::callout[Práctica en tu máquina]{type="tip"}
Busca en tu proyecto las pruebas con `time.Sleep` y reescribe una con `testing/synctest`. Después escribe un `FuzzDecode` para tu lector de JSON y déjalo un minuto con `go test -fuzz=FuzzDecode -fuzztime=60s`.
:::

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| `time.Sleep` real para esperar a una goroutine | Lentitud y fallos en máquinas cargadas | `synctest`, un canal o un `WaitGroup` |
| Estado global compartido | Falla con `-shuffle=on` | Crear los datos en cada prueba |
| Mensajes como «falló» | Hay que depurar para saber qué pasó | Entrada, obtenido y esperado |
| Simularlo todo | Verde aunque el SQL sea incorrecto | Una base real en contenedor para los repositorios |
| Repetir hasta que salga verde | Nadie confía en la suite | Arreglar o borrar la prueba inestable |

## Criterio profesional

Prueba el **comportamiento observable**: qué responde el manejador, no qué funciones internas llama. Así puedes reescribir el interior sin tocar las pruebas. Pon muchas pruebas rápidas en la lógica, algunas de integración con la base real y muy pocas de punta a punta. Una prueba inestable es peor que ninguna, porque enseña a ignorar los fallos. Y la cobertura indica qué **no** has probado, no que lo demás esté bien.

## Checklist

- [ ] Mis pruebas de tabla tienen nombres que explican el caso.
- [ ] Cada prueba crea y limpia sus propios datos.
- [ ] Ninguna prueba espera tiempo real.
- [ ] La integración continua usa `-race`.
- [ ] Un fallo se entiende leyendo solo su mensaje.

:::callout[Idea clave]{type="key"}
Una buena prueba es rápida, independiente y se explica sola cuando falla. Controla el tiempo y los datos, y nunca aprendas a ignorar un rojo.
:::
