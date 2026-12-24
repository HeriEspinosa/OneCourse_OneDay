---
title: Slices and maps
slug: slices-and-maps
objective: Aggregate and sort data with Go slices and maps, controlling len, cap and append so memory is not shared by accident.
minutes: 50
---

## A real situation

You are a backend developer at a payments platform. The metrics service groups each endpoint's latencies for the SRE dashboard, and two bugs have been open for weeks. First, the report comes out in a different order on every run, so day-to-day diffs are unreadable. Second, one endpoint's latencies sometimes show up mixed with another's. The second bug is the dangerous one: there is no error, just wrong data. Both come from not knowing how Go slices and maps work under the hood.

## The concept

**A slice is a view over an array.** Internally it has three fields: a pointer to the backing array, the length (`len`, how many elements you see) and the capacity (`cap`, how many fit before another array must be allocated).

```go
s := make([]int, 3, 10) // len 3, cap 10
t := s[1:3]             // another view over the SAME array
```

**`append` reuses the array when there is capacity.** If `len < cap`, it writes into the same array and returns a slice that shares it. If it does not fit, it allocates a new (usually larger) array and copies. That is why you always write `s = append(s, x)`: the result may point somewhere else.

That reuse is the cause of the second bug:

```go
base := make([]int, 3, 10)
a := append(base, 99)
b := append(base, 7)
fmt.Println(a[3], b[3]) // 7 7: a and b share base's array
```

Both `append` calls wrote to the same position of the same array. When you need an independent slice, copy it: `slices.Clone(s)`, or `append(s[:len(s):len(s)], x)` to force a new allocation (the three-index expression caps the capacity).

**A map associates keys with values**, with constant-time lookups:

```go
counts := make(map[string]int)
counts["go"]++              // a missing key reads as the zero value (0)
n, ok := counts["rust"]     // "comma ok": ok is false if it is missing
delete(counts, "go")
```

Three rules to keep in mind:

1. **Map iteration order is random on purpose.** The runtime randomizes it so nobody depends on it. If the result must be stable, extract the keys and sort them: `slices.Sorted(maps.Keys(m))`.
2. **A `nil` map can be read, but writing to it panics.** Create it with `make` or a literal.
3. **Maps are not safe for concurrent writes.** With several goroutines you need a `sync.Mutex` (you will see it in the last concept).

**Sorting.** The `slices` package (Go 1.21+) provides `slices.Sort` for ordered types and `slices.SortFunc(s, cmp)` with a function that returns a negative number, zero or a positive number. `cmp.Compare` builds that comparison, and a second criterion breaks ties.

## Worked example

**Step 1. Group.** We group latencies by endpoint:

```go
lat := map[string][]int{}
for _, r := range requests {
	lat[r.Endpoint] = append(lat[r.Endpoint], r.Ms)
}
```

`append` on a `nil` slice works: it creates the array on the first call.

**Step 2. Sort the keys for a stable report.**

```go
for _, endpoint := range slices.Sorted(maps.Keys(lat)) {
	samples := slices.Clone(lat[endpoint]) // leave the original data alone
	slices.Sort(samples)
	fmt.Printf("%s p50=%d ms\n", endpoint, samples[len(samples)/2])
}
```

**Step 3. Reserve capacity when you know the size.** If you are going to collect 50,000 results, `make([]Result, 0, 50000)` avoids dozens of intermediate allocations and copies.

**Step 4. The mixing bug.** The original code did `window := all[:n]` and then `append(window, extra...)` for each endpoint. Because there was spare capacity, that `append` overwrote data in `all` that another endpoint was still using. The fix is `slices.Clone(all[:n])`, or capping the capacity with `all[:n:n]`.

:::callout[Try it on your machine]{type="tip"}
With Go 1.22 or later, create a module with `go mod init metrics` and reproduce the aliasing example. Print `len` and `cap` after each `append` and watch when the array changes. Then run `go vet ./...`, which catches other common slice and map mistakes.
:::

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Relying on map order | Output that changes between runs | Sort the keys with `slices.Sorted(maps.Keys(m))` |
| `append` on a shared subslice | Data that "changes by itself" in another slice | `slices.Clone` or the three-index expression `s[a:b:b]` |
| Writing to a `nil` map | `panic: assignment to entry in nil map` | `make(map[K]V)` before using it |
| Forgetting to assign the result of `append` | Elements that never show up | Always write `s = append(s, x)` |
| Sorting without a tie-breaker | Different order across runs for equal values | A second criterion in the comparison function |

## Professional judgment

Use slices for ordered sequences and maps for lookups and per-key aggregation. Reserve capacity when you know the approximate size, but do not optimize blindly: measure with a benchmark first. When a function returns a subslice of its input, document that it shares memory, or return a copy if the caller might modify it. For results that are compared, stored or shown to people, always sort deterministically.

## Checklist

- [ ] I can explain `len` and `cap`, and when `append` allocates a new array.
- [ ] I copy with `slices.Clone` when I need an independent slice.
- [ ] I never rely on map iteration order.
- [ ] My sorts have a tie-breaking criterion.
- [ ] I create maps with `make` or a literal before writing to them.

:::callout[Key idea]{type="key"}
A slice is a window over an array that append may share, and a map has no order: copy when you need independence and sort the keys when you need stability.
:::
