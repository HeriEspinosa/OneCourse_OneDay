---
title: Objects and destructuring
slug: objects
objective: Model real-world information with objects and extract their data with destructuring.
minutes: 35
---

## An object describes a thing

If an array is a list, an **object** is a record card: it groups related data under named **keys**. A user, an order or a product are naturally modeled as objects.

```js
const order = {
  id: 'A-1024',
  customer: 'Ana',
  total: 349.9,
  paid: true,
};

order.customer;   // 'Ana'
order['total'];   // 349.9
order.shipping;   // undefined (the key does not exist)
```

Reading a key that does not exist does not throw an error: it returns `undefined`. It is one of the most common sources of bugs, so get used to checking which keys your object really has.

## Changing and adding properties

Objects are mutable, even when declared with `const`. `const` prevents **reassigning the variable**, not changing its contents:

```js
const product = { name: 'Mug', price: 90 };
product.price = 80;   // allowed
product.stock = 12;   // adds a new property
```

## Destructuring: take what you need

**Destructuring** pulls properties into variables in a single line:

```js
const { customer, total } = order;
// customer = 'Ana', total = 349.9
```

It also works in function parameters, which makes it very clear which data a function uses:

```js
const summary = ({ customer, total }) => `${customer}: $${total}`;
```

## Copying without changing the original

To create a new object based on another, use the **spread operator** (`...`). That way you do not alter the original, a key practice in modern applications:

```js
const updated = { ...order, paid: false };
```

:::callout[Careful with copies]{type="warning"}
`const copy = order` does **not** copy anything: both variables point to the same object. If you change `copy`, you change `order`.
:::

## Iterating over an object

`Object.keys`, `Object.values` and `Object.entries` turn an object into arrays, and from there you already know how to use `map`, `filter` and `reduce`.

## Nested data and safe reads

Real data comes nested: an order has a customer, who has an address. If any level is missing, `order.customer.address.city` throws *TypeError: Cannot read properties of undefined*. Two operators prevent it:

```js
const city = order.customer?.address?.city ?? 'No city';
```

- `?.` (optional chaining) stops and returns `undefined` if the value on its left is `null` or `undefined`.
- `??` gives a default **only** if the left side is `null` or `undefined`. Unlike `||`, it respects `0` and the empty string: `stock ?? 10` keeps `0` as `0`, while `stock || 10` would turn it into `10`.

## JSON: objects on the move

APIs send objects as **JSON** text. `JSON.stringify(order)` turns it into text and `JSON.parse(text)` turns it back into an object. JSON only carries data: functions and `undefined` values disappear, and dates arrive as text, so convert them with `new Date(...)` when you receive them.

In the practice you will answer questions about real objects. Every attempt generates different questions and values, so what counts is understanding the concept, not memorizing answers.
