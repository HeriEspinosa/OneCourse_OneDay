---
title: Components, props and lists
slug: components-props-and-lists
objective: Structure an interface as pure components that receive props and render lists with stable keys.
minutes: 50
---

## The real-world situation

You join an online store whose catalog page is a single 1,800-line file. Every change breaks something: when the favorites list is reordered, the note a customer wrote on one product shows up on another; the same card design is copied in five places with small differences; and nobody dares touch the price because it is computed in three places. You are asked to reorganize the page into components before adding new features.

## The concept

**A component is a function that returns interface.** Its name starts with a capital letter, and it returns **JSX**, an HTML-like syntax that turns into JavaScript calls:

```jsx
function PriceTag({ amount, currency = 'EUR' }) {
  return <span className="price">{amount.toFixed(2)} {currency}</span>;
}

export function ProductCard({ product, children }) {
  return (
    <article>
      <h3>{product.name}</h3>
      <PriceTag amount={product.price} />
      {children}
    </article>
  );
}
```

**Props** are the component's arguments. They travel from parent to child and are **read-only**: a component never modifies its props. What changes over time is **state**, and it lives in the component that controls it, usually the closest common ancestor of the components that use it. This is called **lifting state up**.

**Pure components.** With the same props and the same state, the component returns the same JSX and causes no side effects during rendering: it does not modify outside variables, make requests, or touch the DOM by hand. This rule lets React render twice in development with `StrictMode` to catch bugs, and lets the **React Compiler**, stable since October 2025, memoize components automatically.

**Derived data.** If a value can be computed from props or state, compute it during render; do not store it as separate state. The filtered list is derived from the search text and the products. Storing it would duplicate data that would end up out of sync.

**Lists and the `key` prop.** To render a collection, use `map`, and each element needs a `key` that is **stable and unique among siblings**, usually the database id:

```jsx
<ul>
  {products.map((p) => <li key={p.id}>{p.name}</li>)}
</ul>
```

React uses the `key` to know which element is which between renders. With the array **index**, when you reorder or filter, one row's state ends up in another. `Math.random()` does not work either, because it changes on every render and forces every element to be recreated.

**Composition over inheritance.** In React you do not inherit components: you compose them. A `Card` that receives `children` works for any content without multiplying variants.

## Worked example

**Step 1. Draw boxes.** On a screenshot of the catalog, mark the pieces: `SearchBar`, `ProductList`, `ProductCard`, `PriceTag`, and `FavoriteNote`.

**Step 2. Decide the minimal state.** Only two pieces of data change through interaction: the search text and the favorite notes. Products arrive as a prop. The filtered list and the result count are **computed**.

**Step 3. Place the state.** The search text is used by `SearchBar` and `ProductList`, so it lives in their parent, `CatalogPage`, and flows down as a prop.

**Step 4. Fix the keys.** The favorites list used `key={index}`. When reordering, row 1's note stayed with whichever product now occupied that position. With `key={product.id}`, each note follows its product.

**Step 5. A single price.** `PriceTag` centralizes price formatting. The five card designs become one `ProductCard` that receives `children` for the variable content.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Modifying props | Changes that do not show up or affect another component | Treat props as read-only and lift state up |
| `key={index}` on lists that change | One row's state appears in another | Use the data's stable id |
| Storing derivable data as state | Data that gets out of sync | Compute it during render |
| Side effects in render | Different behavior under `StrictMode` | Move them to events or effects |
| Giant components | Files hundreds of lines long that nobody understands | Split by visual responsibility |
| Copied variants instead of composition | The same design with subtle differences | One component with `children` and props |

## Professional judgment

- **Split by responsibility.** A component should do one thing; if its name needs "and", it is probably two.
- **State as low as possible and as high as necessary.** It lives in the closest common ancestor of the components that use it.
- **Purity is not aesthetics.** It is what lets React and the compiler optimize without surprises.
- **Keys that come from the data.** If the data has no id, create one when you receive it, not when you render.

## Checklist

- [ ] Each component has a clear responsibility.
- [ ] Props are never modified.
- [ ] I store only the minimal state and derive the rest.
- [ ] Lists use stable keys that come from the data.
- [ ] Rendering has no side effects.
- [ ] I use composition with `children` instead of copied variants.

:::callout[Key idea]{type="key"}
A React interface is a tree of pure components: they receive read-only props, keep the minimal state in the right place, derive the rest during render, and render lists with stable keys.
:::
