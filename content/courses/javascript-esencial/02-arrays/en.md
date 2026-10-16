---
title: Arrays with map, filter and reduce
slug: arrays-map-filter-reduce
objective: Transform data lists with map, filter and reduce without writing manual loops.
minutes: 50
---

## An array is an ordered list

An **array** stores several values in order: prices, names, orders. Each element has a position (its **index**), starting at `0`.

```js
const prices = [120, 45, 300, 80];
prices[0];      // 120
prices.length;  // 4
```

Almost all real work with data means taking a list and **transforming** it: keeping some elements, changing each one, or summarizing them into a single value. Three methods exist for exactly that, and you will use them every day.

## `filter`: keep what matches a condition

`filter` walks through the array and returns a **new** array with only the elements for which the function returns `true`.

```js
const expensive = prices.filter((p) => p > 100); // [120, 300]
```

## `map`: transform every element

`map` applies a function to each element and returns a new array of the **same length**.

```js
const withTax = prices.map((p) => p * 1.16);
```

## `reduce`: summarize everything into one value

`reduce` combines the elements one by one into an **accumulator**. The second argument is the initial value.

```js
const total = prices.reduce((sum, p) => sum + p, 0); // 545
```

:::callout[Chaining is thinking in steps]{type="tip"}
You can chain the methods: first `filter`, then `map`, finally `reduce`. Each step is small and easy to read.

```js
const expensiveTotal = prices
  .filter((p) => p > 100)
  .reduce((sum, p) => sum + p, 0); // 420
```
:::

## Why not a `for` loop

A `for` loop also works, but it mixes the **what** (sum the even numbers) with the **how** (indexes, counters, stop conditions). `map`, `filter` and `reduce` state the intention directly, never modify the original array, and avoid classic mistakes such as going out of range.

One important detail: an empty array is a valid case too. With `reduce` and an initial value of `0`, the sum of an empty list is simply `0`.

In the practice you will combine `filter` and `reduce` to add up only the even numbers of a list. Your solution will be tested with random lists, including negative numbers and empty lists.
