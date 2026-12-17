---
title: Components, props and lists
slug: components-props-and-lists
objective: Structure an interface as pure components that receive props and render lists with stable keys.
minutes: 40
---

## A component is a function that returns UI

In React, every piece of the screen is a **component**: a JavaScript function whose name starts with a capital letter and returns **JSX**, an HTML-like syntax that compiles to JavaScript calls.

```jsx
function PriceTag({ amount, currency = 'USD' }) {
  return <span className="price">{amount.toFixed(2)} {currency}</span>;
}

export function ProductCard({ product }) {
  return (
    <article>
      <h3>{product.name}</h3>
      <PriceTag amount={product.price} />
    </article>
  );
}
```

**Props** are the component's arguments. They flow from parent to child and are **read-only**: a component never modifies its props. If something has to change, that data is **state** and it lives in the component that controls it.

## Pure components

React requires rendering to be **pure**: given the same props and state, the component returns the same JSX and causes no side effects (it does not modify outside variables, send requests or touch the DOM by hand). This rule lets React render twice in development (`StrictMode`) to catch bugs and lets the **React Compiler**, stable since October 2025, memoize components automatically.

## Lists and the `key` prop

To render a collection you use `map`. Each element needs a `key` that is **stable and unique among siblings**, usually the id that comes from the database:

```jsx
<ul>
  {products.map((p) => <li key={p.id}>{p.name}</li>)}
</ul>
```

React uses the `key` to know which element is which between renders. If you use the array **index** and the list is reordered or filtered, React can mix the state of one row with another (for example, an input's text ending up in the wrong row). `Math.random()` does not work either: it changes on every render and forces every element to be recreated.

:::callout[Composition over inheritance]{type="tip"}
React components are not inherited. They are **composed**: a `Card` receives `children` and any content is nested inside. That way one component serves different cases without multiplying variants.
:::

In the practice you will decide what is a prop, what is state and how to give a list correct keys.
