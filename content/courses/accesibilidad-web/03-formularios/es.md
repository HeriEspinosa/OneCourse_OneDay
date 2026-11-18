---
title: Formularios accesibles
slug: formularios-accesibles
objective: Construir un formulario con etiquetas asociadas, ayudas vinculadas con aria-describedby, autocompletado y grupos con fieldset.
minutes: 50
---

## Cada campo necesita un nombre

Un lector de pantalla anuncia un campo por su **nombre accesible**. Si el campo no tiene `<label>`, la persona oye «campo de edición» y no sabe qué escribir. La forma más robusta es asociar la etiqueta con `for` e `id`:

```html
<label for="email">Correo electrónico</label>
<input id="email" name="email" type="email" autocomplete="email" required>
```

Además, hacer clic en la etiqueta enfoca el campo: un objetivo más grande para todos.

:::callout[El placeholder no es una etiqueta]{type="warning"}
El texto de `placeholder` desaparece al escribir, suele tener poco contraste y no todos los lectores lo anuncian como nombre. Úsalo, como mucho, para un ejemplo de formato.
:::

## Ayudas y errores vinculados

Las instrucciones y los mensajes de error deben estar **conectados** al campo para que se lean al enfocarlo. `aria-describedby` apunta al `id` del texto de ayuda:

```html
<input id="clave" type="password" autocomplete="new-password" aria-describedby="clave-ayuda">
<p id="clave-ayuda">Mínimo 15 caracteres. Puedes usar una frase.</p>
```

Cuando hay un error, marca el campo con `aria-invalid="true"`, describe el problema en texto (criterio 3.3.1) y sugiere cómo corregirlo (3.3.3).

## Tipo y autocompletado

- `type="email"`, `type="tel"` o `inputmode="numeric"` muestran el teclado adecuado en el móvil.
- `autocomplete` con valores estándar (`name`, `email`, `tel`, `street-address`, `new-password`…) cumple el criterio **1.3.5 Identificar el propósito de la entrada (AA)** y permite que el navegador rellene los datos: una gran ayuda para personas con dificultades motoras o cognitivas.
- WCAG 2.2 añadió **3.3.8 Autenticación accesible (mínimo) (AA)**: no obligues a memorizar o transcribir para iniciar sesión; permitir pegar contraseñas y usar gestores de contraseñas lo resuelve.

## Grupos de opciones

Los botones de radio que responden a una misma pregunta van dentro de un `<fieldset>` con su pregunta en `<legend>`. Así el lector anuncia «Forma de entrega, Domicilio, botón de radio, 1 de 2»:

```html
<fieldset>
  <legend>Forma de entrega</legend>
  <input type="radio" id="domicilio" name="entrega"> <label for="domicilio">Domicilio</label>
  <input type="radio" id="tienda" name="entrega"> <label for="tienda">Recoger en tienda</label>
</fieldset>
```

Y el envío siempre con un `<button type="submit">`, que funciona con Enter y con cualquier tecnología de apoyo.

En la práctica arreglarás un formulario de registro hecho solo con placeholders.
