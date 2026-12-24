---
title: Slices y maps
slug: slices-y-maps
objective: Agregar y ordenar datos con slices y maps en Go, controlando len, cap y append para no compartir memoria por accidente.
minutes: 50
---

## Situación real

Eres desarrollador backend en una plataforma de pagos. El servicio de métricas agrupa las latencias de cada endpoint para el panel de SRE, y dos fallos llevan semanas sin resolverse. Por un lado, el informe sale en un orden distinto en cada ejecución y los diffs entre días son ilegibles. Por otro, a veces las latencias de un endpoint aparecen mezcladas con las de otro. El segundo fallo es el más peligroso: no hay ningún error, solo datos incorrectos. Ambos nacen de no conocer cómo funcionan por dentro los slices y los maps de Go.

## El concepto

**Un slice es una vista sobre un array.** Internamente son tres campos: un puntero al array subyacente, la longitud (`len`, cuántos elementos ves) y la capacidad (`cap`, cuántos caben antes de tener que reservar otro array).

```go
s := make([]int, 3, 10) // len 3, cap 10
t := s[1:3]             // otra vista sobre el MISMO array
```

**`append` reutiliza el array si hay capacidad.** Si `len < cap`, escribe en el mismo array y devuelve un slice que lo comparte. Si no cabe, reserva un array nuevo (normalmente más grande) y copia. Por eso siempre se escribe `s = append(s, x)`: el resultado puede apuntar a otro sitio.

Esa reutilización es la causa del segundo fallo:

```go
base := make([]int, 3, 10)
a := append(base, 99)
b := append(base, 7)
fmt.Println(a[3], b[3]) // 7 7: a y b comparten el array de base
```

Los dos `append` escribieron en la misma posición del mismo array. Cuando necesites un slice independiente, copia: `slices.Clone(s)`, o `append(s[:len(s):len(s)], x)` para forzar una reserva nueva (la expresión de tres índices limita la capacidad).

**Un map asocia claves con valores** con búsquedas en tiempo constante:

```go
counts := make(map[string]int)
counts["go"]++              // una clave ausente vale el valor cero (0)
n, ok := counts["rust"]     // "comma ok": ok es false si no existe
delete(counts, "go")
```

Tres reglas que hay que tener presentes:

1. **El orden de recorrido de un map es aleatorio a propósito.** El runtime lo aleatoriza para que nadie dependa de él. Si el resultado debe ser estable, extrae las claves y ordénalas: `slices.Sorted(maps.Keys(m))`.
2. **Un map `nil` se puede leer, pero escribir en él provoca un pánico.** Créalo con `make` o con un literal.
3. **Los maps no son seguros para escrituras concurrentes.** Con varias goroutines necesitas un `sync.Mutex` (lo verás en el último concepto).

**Ordenar.** El paquete `slices` (Go 1.21+) ofrece `slices.Sort` para tipos ordenables y `slices.SortFunc(s, cmp)` con una función que devuelve negativo, cero o positivo. `cmp.Compare` construye esa comparación, y un segundo criterio desempata.

## Ejemplo trabajado

**Paso 1. Agrupar.** Agrupamos las latencias por endpoint:

```go
lat := map[string][]int{}
for _, r := range requests {
	lat[r.Endpoint] = append(lat[r.Endpoint], r.Ms)
}
```

`append` sobre un slice `nil` funciona: crea el array en la primera llamada.

**Paso 2. Ordenar las claves para un informe estable.**

```go
for _, endpoint := range slices.Sorted(maps.Keys(lat)) {
	samples := slices.Clone(lat[endpoint]) // no tocar los datos originales
	slices.Sort(samples)
	fmt.Printf("%s p50=%d ms\n", endpoint, samples[len(samples)/2])
}
```

**Paso 3. Reservar capacidad cuando conoces el tamaño.** Si vas a recoger 50 000 resultados, `make([]Result, 0, 50000)` evita decenas de reservas y copias intermedias.

**Paso 4. El fallo de mezcla.** El código original hacía `window := all[:n]` y después `append(window, extra...)` para cada endpoint. Al quedar capacidad libre, ese `append` sobrescribía datos de `all` que otro endpoint seguía usando. La corrección es `slices.Clone(all[:n])`, o limitar la capacidad con `all[:n:n]`.

:::callout[Práctica en tu máquina]{type="tip"}
Con Go 1.22 o posterior, crea un módulo con `go mod init metrics` y reproduce el ejemplo del aliasing. Imprime `len` y `cap` tras cada `append` y observa en qué momento cambia el array. Después ejecuta `go vet ./...`, que detecta otros errores habituales con slices y maps.
:::

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Depender del orden de un map | Salidas que cambian entre ejecuciones | Ordenar las claves con `slices.Sorted(maps.Keys(m))` |
| `append` sobre un subslice compartido | Datos que «cambian solos» en otro slice | `slices.Clone` o expresión de tres índices `s[a:b:b]` |
| Escribir en un map `nil` | `panic: assignment to entry in nil map` | `make(map[K]V)` antes de usarlo |
| Olvidar asignar el resultado de `append` | Elementos que no aparecen | Escribir siempre `s = append(s, x)` |
| Ordenar sin desempate | Orden distinto entre ejecuciones con valores iguales | Un segundo criterio en la función de comparación |

## Criterio profesional

Usa slices para secuencias ordenadas y maps para búsquedas y agregaciones por clave. Reserva capacidad cuando conozcas el tamaño aproximado, pero no optimices a ciegas: mide antes con un benchmark. Cuando una función devuelve un subslice de su entrada, documenta que comparte memoria, o devuelve una copia si el llamante podría modificarlo. Para resultados que se comparan, se guardan o se muestran a personas, ordena siempre de forma determinista.

## Checklist

- [ ] Sé explicar `len` y `cap`, y cuándo `append` reserva un array nuevo.
- [ ] Copio con `slices.Clone` cuando necesito un slice independiente.
- [ ] Nunca dependo del orden de recorrido de un map.
- [ ] Mis ordenaciones tienen un criterio de desempate.
- [ ] Creo los maps con `make` o con un literal antes de escribir en ellos.

:::callout[Idea clave]{type="key"}
Un slice es una ventana sobre un array que append puede compartir, y un map no tiene orden: copia cuando necesites independencia y ordena las claves cuando necesites estabilidad.
:::
