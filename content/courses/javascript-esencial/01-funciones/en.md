---
title: Functions
slug: functions
objective: Write functions that take data and return a calculated result.
minutes: 40
---

## A function is a named recipe

A **function** groups steps under a name so you can use them again and again. It receives input data (the **parameters**), does some work and hands back a result with `return`. If cooking were programming, the function would be the recipe: the ingredients are the parameters and the finished dish is the value it returns.

```js
function priceWithTax(price) {
  return price * 1.16;
}

priceWithTax(100); // 116
```

Notice three things: the name describes **what it does** (`priceWithTax`), the `price` parameter is a value that comes from outside, and `return` hands the result back to whoever called the function. Anything after `return` does not run.

## Arrow functions

Modern JavaScript offers a shorter way to write functions: **arrow functions**. They are ideal for small operations.

```js
const priceWithTax = (price) => price * 1.16;
```

When the body is a single expression, the `return` is implicit. If you need several lines, use braces and write `return` explicitly.

## Multiple parameters and default values

A function can receive several pieces of data. You can also give them a default value for when they are not provided:

```js
const total = (price, quantity = 1) => price * quantity;

total(25, 4); // 100
total(25);    // 25
```

:::callout[The golden rule]{type="key"}
A function should do **one thing** and do it well. If you need the word "and" to describe it, it is probably two functions.
:::

## Pure functions

A **pure** function always returns the same result for the same inputs and does not change anything outside itself. Pure functions are easy to test, reuse and understand, and they are exactly what you will write in the practice: the system will run your function with data you have never seen and check that the result is correct.

Your turn: write a function that calculates the final price of a product after applying a discount.
