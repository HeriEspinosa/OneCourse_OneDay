---
title: Formularios accesibles
slug: formularios-accesibles
objective: Construir un formulario con etiquetas asociadas, ayudas vinculadas con aria-describedby, autocompletado y grupos con fieldset.
minutes: 50
---

## Situación real

El 18 % de las personas que empiezan el registro de la tienda lo abandonan. El formulario usa solo *placeholders*, los errores aparecen en rojo arriba del todo sin decir qué campo falla y la contraseña no se puede pegar. Soporte recibe quejas de usuarios de lectores de pantalla que oyen «campo de edición» sin saber qué escribir. Te piden un formulario que cualquiera pueda completar a la primera.

## El concepto

**Cada campo necesita un nombre.** Un lector de pantalla anuncia un campo por su **nombre accesible**. Si el campo no tiene `<label>`, la persona oye «campo de edición» y no sabe qué escribir. La forma más robusta es asociar la etiqueta con `for` e `id`:

```html
<label for="email">Correo electrónico</label>
<input id="email" name="email" type="email" autocomplete="email" required>
```

Además, hacer clic en la etiqueta enfoca el campo: un objetivo más grande para todos.

**El placeholder no es una etiqueta.** Su texto desaparece al escribir, suele tener poco contraste y no todos los lectores lo anuncian como nombre. Se usa, como mucho, para un ejemplo de formato.

**Ayudas y errores vinculados.** Las instrucciones y los mensajes de error deben estar **conectados** al campo para que se lean al enfocarlo. `aria-describedby` apunta al `id` del texto de ayuda:

```html
<input id="clave" type="password" autocomplete="new-password" aria-describedby="clave-ayuda">
<p id="clave-ayuda">Mínimo 15 caracteres. Puedes usar una frase.</p>
```

Cuando hay un error, el campo lleva `aria-invalid="true"`, el problema se describe en texto (criterio 3.3.1) y se sugiere cómo corregirlo (3.3.3). Si hay varios errores, un resumen al principio con enlaces a cada campo ayuda a recorrerlos, y el foco se mueve a ese resumen al enviar.

**Tipo y autocompletado:**

- `type="email"`, `type="tel"` o `inputmode="numeric"` muestran el teclado adecuado en el móvil.
- `autocomplete` con valores estándar (`name`, `email`, `tel`, `street-address`, `new-password`…) cumple el criterio **1.3.5 Identificar el propósito de la entrada (AA)** y permite que el navegador rellene los datos: una gran ayuda para personas con dificultades motoras o cognitivas.
- WCAG 2.2 añadió **3.3.7 Entrada redundante (A)**: no pedir dos veces el mismo dato en un proceso, como la dirección de envío y la de facturación, sin ofrecer reutilizarlo.
- Y **3.3.8 Autenticación accesible (mínimo) (AA)**: no obligar a memorizar o transcribir para iniciar sesión; permitir pegar contraseñas y usar gestores lo resuelve.

**Grupos de opciones.** Los botones de radio que responden a una misma pregunta van dentro de un `<fieldset>` con su pregunta en `<legend>`. Así el lector anuncia «Forma de entrega, Domicilio, botón de radio, 1 de 2»:

```html
<fieldset>
  <legend>Forma de entrega</legend>
  <input type="radio" id="domicilio" name="entrega"> <label for="domicilio">Domicilio</label>
  <input type="radio" id="tienda" name="entrega"> <label for="tienda">Recoger en tienda</label>
</fieldset>
```

El envío siempre se hace con un `<button type="submit">`, que funciona con Enter y con cualquier tecnología de apoyo.

## Ejemplo trabajado

**Paso 1. Etiquetas.** Cada campo recibe un `<label>` visible asociado con `for` e `id`; los placeholders quedan solo como ejemplo de formato.

**Paso 2. Ayudas.** Los requisitos de la contraseña se muestran debajo del campo y se vinculan con `aria-describedby`.

**Paso 3. Errores.** Al enviar con errores, aparece un resumen con enlaces a cada campo y el foco se mueve a él; cada campo con error lleva `aria-invalid` y un mensaje que explica cómo corregirlo.

**Paso 4. Autocompletado.** Nombre, correo, teléfono y dirección tienen su `autocomplete`, la contraseña se puede pegar y la dirección de facturación se puede copiar de la de envío.

**Paso 5. Resultado.** El abandono del registro baja del 18 % al 7 % y las quejas de soporte desaparecen.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Solo placeholders | «Campo de edición» sin nombre | `<label>` asociado |
| Ayuda sin vincular | El lector no la anuncia | `aria-describedby` |
| Error solo en rojo arriba | No se sabe qué campo falla | Mensaje junto al campo y resumen con enlaces |
| Sin `autocomplete` | Escribir todo a mano | Valores estándar |
| Bloquear el pegado de contraseñas | Imposible usar un gestor | Permitir pegar |
| Radios sueltos | Se pierde la pregunta | `fieldset` y `legend` |

## Criterio profesional

- **Un formulario accesible es un formulario que convierte.** Cada barrera es un abandono.
- **Los errores son parte del diseño.** Decide cómo se anuncian y cómo se corrigen antes de programarlos.
- **Pide solo lo necesario.** Cada campo de más es una oportunidad de error.
- **Prueba sin ver la pantalla.** Completa el formulario con un lector y solo con teclado.

## Checklist

- [ ] Cada campo tiene un `<label>` asociado y visible.
- [ ] Las ayudas y los errores están vinculados con `aria-describedby`.
- [ ] Los errores explican cómo corregirse y se resumen al enviar.
- [ ] Los campos usan el `type` y el `autocomplete` adecuados.
- [ ] Las opciones relacionadas están en un `fieldset` con `legend`.
- [ ] Se puede pegar la contraseña y no se pide dos veces el mismo dato.

:::callout[Idea clave]{type="key"}
Un formulario accesible da a cada campo un nombre real con `<label>`, conecta ayudas y errores con `aria-describedby`, rellena lo que se pueda con `autocomplete` y agrupa las opciones con `fieldset`. Lo que ayuda a un lector de pantalla reduce el abandono de todos.
:::
