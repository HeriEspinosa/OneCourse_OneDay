---
title: Keyboard navigation and ARIA
slug: keyboard-navigation-and-aria
objective: Design keyboard-operable interactive components, manage focus in modals and use ARIA only where HTML falls short.
minutes: 50
---

## The real-world situation

The store has a dropdown menu, product detail tabs, and a modal dialog for choosing a size, all custom-built with `div`. Nobody has tested them without a mouse. When they do, the menu only opens on hover, the tabs do not respond to the arrow keys, and when the modal opens, focus stays behind it, on the page. Anyone using a keyboard, screen reader, voice control, or a switch cannot buy. You are asked to fix all three components.

## The concept

**The keyboard is the foundation.** Every function must be usable with the keyboard (2.1.1). Screen readers, voice control, and switch devices also build on the keyboard. The expected keys are:

| Key | Use |
|---|---|
| Tab / Shift + Tab | Move between interactive elements |
| Enter | Activate links and buttons |
| Space | Activate buttons and check boxes |
| Arrows | Move within a component: tabs, menus, radios |
| Escape | Close menus and modals |

**Focus order follows the DOM.** If the visual order and the code order do not match, fix the HTML. Positive `tabindex` values break the natural sequence and are avoided; `tabindex="0"` adds an element to the sequence, and `tabindex="-1"` makes it focusable only from code. A **"Skip to main content"** link at the top saves tabbing through the menu on every page (2.4.1), and no component may trap focus without a way out (2.1.2).

**Managing focus in modals.** When a modal opens, focus moves into it; while it is open, Tab cycles only through its content; Escape closes it; when it closes, focus returns to the button that opened it. The native `<dialog>` element, opened with `showModal()`, makes the rest of the page inert and handles much of this behavior.

**ARIA: semantics where HTML falls short.** ARIA adds roles, states, and properties that assistive technologies announce, but it **adds no behavior**: a `div` with `role="button"` is announced as a button, but it gets no focus and does not respond to Enter unless you program it. Common, correct uses:

- `aria-expanded` on the button that opens a menu or accordion.
- `aria-current="page"` on the current page's link.
- `aria-controls` to relate a control to what it controls.
- **Live regions**, such as `role="status"` or `aria-live="polite"`, to announce messages that appear without moving focus, such as "Added to cart". The region must exist before the text is inserted.

**Component patterns.** The W3C's ARIA Authoring Practices Guide describes the expected behavior of tabs, menus, accordions, and comboboxes. In tabs, for example, the group has a single Tab stop and the arrow keys switch tabs: this is the roving tabindex technique.

**The visible name rules.** Criterion 2.5.3: if a button shows "Buy", its accessible name must contain "Buy". If an `aria-label` replaces it with different text, voice control stops working.

## Worked example

**Step 1. Menu.** The `div` that opened the menu on hover becomes a `<button>` with `aria-expanded`, which opens with Enter or Space and closes with Escape, returning focus to the button.

**Step 2. Tabs.** The W3C pattern is applied: `tablist`, `tab`, and `tabpanel` roles, a single Tab stop, and arrow keys to switch tabs.

**Step 3. Modal.** The size dialog becomes a `<dialog>` with `showModal()`. Focus moves to the title, Escape closes it, and focus returns to the "Choose size" button.

**Step 4. Messages.** "Added to cart" is written into a `role="status"` region that already exists on the page.

**Step 5. Test.** A ten-minute test without a mouse and another with a screen reader confirm that people can choose a size and buy.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Menus that only open with the mouse | The keyboard cannot reach the content | A button with `aria-expanded` |
| Positive `tabindex` values | A chaotic focus sequence | DOM order and `tabindex="0"` or `-1` |
| Focus left behind the modal | Tab cycles through the background page | `<dialog>` with `showModal()` |
| `role="button"` without keyboard support | It does not respond to Enter or Space | A native `<button>` |
| `aria-hidden` on focusable elements | Focus on "ghost" elements | Remove them from the focus order too |
| An `aria-label` different from the visible text | Voice control fails | Include the visible text in the name |

## Professional judgment

- **Native HTML first, then ARIA.** Every `role` you add is behavior you commit to programming.
- **Follow known patterns.** Users expect tabs to work like every other set of tabs.
- **Focus is your responsibility.** Every time the content changes, decide where focus ends up.
- **Test without a mouse.** It is the cheapest test and the one that uncovers the most blockers.

## Checklist

- [ ] Everything can be used with the keyboard, and focus order is logical.
- [ ] There is a link to skip to the main content.
- [ ] Modals manage focus when opening and closing and close with Escape.
- [ ] Custom components follow the ARIA guide's patterns.
- [ ] Dynamic messages use live regions.
- [ ] The accessible name contains the visible text.

:::callout[Key idea]{type="key"}
Everything that can be done with a mouse must be doable with a keyboard, in a logical order, with focus always under control. ARIA only adds semantics: use it when native HTML falls short, following known patterns and programming the behavior it promises.
:::
