---
title: 'Smart pointers: Box, Rc, Arc and RefCell'
slug: smart-pointers
objective: Choose between Box, Rc, Arc, RefCell and Weak based on who owns the data and build a tree in Rust without memory leaks.
minutes: 50
---

## A real situation

Your store's catalog is a tree of categories. In another language each node would have a reference to its parent and a list of children, and that would be it. In Rust, the first attempt does not compile: a value can only have one owner. Someone solves it by putting `Rc<RefCell<…>>` everywhere. It compiles, it works in the demo and, in production, memory grows 50 MB per hour until the process dies. Rust prevents many memory errors, but **not** this one.

## The concept

A smart pointer is a type that owns a piece of data and adds a capability. The question for choosing is always the same: **who is the owner?**

**`Box<T>`: one owner, on the heap.** It is used for recursive types, whose size would be infinite without it, and for trait objects (`Box<dyn Notifier>`). It costs nothing beyond the memory allocation.

**`Rc<T>`: several owners, a single thread.** It counts how many there are. `Rc::clone(&x)` **does not copy the data**: it adds one to the count. When it reaches zero, the data is freed.

**`Arc<T>`: several owners, several threads.** It is the same, but with an atomic count, somewhat more expensive. Trying to send an `Rc` to another thread is a compile error, not a data race.

**`RefCell<T>`: mutating through a shared reference.** `Rc` only gives read access. `RefCell` moves the borrowing rules **to runtime**: `borrow()` allows many readers, `borrow_mut()` a single writer, and if you break them the program panics. Across threads, its equivalent is `Mutex` or `RwLock`.

**`Weak<T>`: a reference that is not an owner.** It does not keep the data alive. To use it you call `upgrade()`, which returns an `Option`: `None` if the data no longer exists.

**The cycle is the leak.** If the parent has an `Rc` to the child and the child an `Rc` to the parent, the counts never reach zero. The rule: owners point **downwards** with `Rc`; references **upwards**, with `Weak`.

**`Drop` tells you about freeing.** Implementing it lets you close a file or return a connection. It runs by itself when leaving the scope, in reverse order of creation.

## Worked example

**Step 1. Model the ownership.**

```rust
use std::cell::RefCell;
use std::rc::{Rc, Weak};

struct Category {
    name: String,
    parent: RefCell<Weak<Category>>,
    children: RefCell<Vec<Rc<Category>>>,
}
```

Children belong to their parent. The child only **knows** its parent.

**Step 2. Link in both directions.**

```rust
impl Category {
    fn new(name: &str) -> Rc<Self> {
        Rc::new(Self {
            name: name.to_string(),
            parent: RefCell::new(Weak::new()),
            children: RefCell::new(Vec::new()),
        })
    }

    fn add_child(parent: &Rc<Self>, child: Rc<Self>) {
        *child.parent.borrow_mut() = Rc::downgrade(parent);
        parent.children.borrow_mut().push(child);
    }

    fn path(&self) -> String {
        match self.parent.borrow().upgrade() {
            Some(parent) => format!("{}/{}", parent.path(), self.name),
            None => self.name.clone(),
        }
    }
}
```

**Step 3. Check that there is no leak.**

```rust
let clothing = Category::new("clothing");
let shirts = Category::new("shirts");
Category::add_child(&clothing, Rc::clone(&shirts));

assert_eq!(shirts.path(), "clothing/shirts");
assert_eq!(Rc::strong_count(&shirts), 2);   // the variable and the parent's list
assert_eq!(Rc::strong_count(&clothing), 1); // Weak does not count as an owner

drop(clothing);
assert_eq!(shirts.path(), "shirts"); // the parent was freed: upgrade() gives None
```

With `Rc` in `parent`, the count of `clothing` would be 2 and it would never be freed.

**Step 4. Keep `RefCell` borrows short.** If you walk through `children.borrow()` and inside call something that does `children.borrow_mut()`, the program ends with `already borrowed`. Copy what you need, let the borrow end and modify afterwards.

**Step 5. Consider the alternative without pointers.** Store the nodes in a `Vec<Node>` and link them by index: `parent: Option<usize>`. There are no `Rc`, no cycles and no panics, and memory is contiguous. It is what many compilers and game engines use.

:::callout[Try it on your machine]{type="tip"}
Implement `Drop` for `Category` with a `println!` and watch the order in which things are freed. Then replace `Weak` with `Rc` in `parent`: the messages stop appearing. That is a leak seen live.
:::

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| `Rc` in both directions | Memory grows and `Drop` does not run | `Weak` upwards |
| `Rc<RefCell<…>>` out of habit | It shows up at the first clash with the compiler | Rethink who the owner is |
| Long `RefCell` borrows | An `already borrowed` panic | Short scopes |
| Cloning the data instead of the `Rc` | Big copies and changes nobody sees | `Rc::clone(&x)` |
| `Arc<Mutex<T>>` for data that does not change | Threads waiting for no reason | Plain `Arc<T>` |

## Professional judgment

Start with simple ownership and borrowing; most code needs nothing else. Move up a step only when there is a reason: `Box` for recursion or traits, `Rc` or `Arc` when there really are several owners, `RefCell` when the design demands mutating from several places. If a structure has many links, try indexes in a `Vec` first. And use `Arc<str>` or `Arc<[T]>` to share large read-only data without copying it.

## Checklist

- [ ] I can say who owns each piece of data.
- [ ] Links that go up or back are `Weak`.
- [ ] `RefCell` borrows last as little as possible.
- [ ] I use `Arc` only if the data crosses threads.
- [ ] I have considered indexes in a `Vec` before a graph of `Rc`.

:::callout[Key idea]{type="key"}
Choose the pointer by ownership: one owner, `Box`; several, `Rc` or `Arc`; just knowing, `Weak`. A cycle of owners is a leak the compiler does not see.
:::
