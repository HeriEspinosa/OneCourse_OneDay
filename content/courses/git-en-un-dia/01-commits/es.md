---
title: Commits con intención
slug: commits
objective: Guardar tu trabajo en commits pequeños, con un solo cambio lógico y un mensaje claro.
minutes: 35
---

## Git es una máquina del tiempo

**Git** registra la historia de tu proyecto como una serie de fotografías llamadas **commits**. Cada commit guarda el estado de los archivos en un momento, quién lo hizo, cuándo y, sobre todo, **por qué**. Con esa historia puedes volver atrás, comparar versiones y trabajar en equipo sin pisarte.

## Las tres zonas

Para entender Git necesitas tres lugares:

1. **Directorio de trabajo**: los archivos que editas.
2. **Área de preparación** (*staging*): lo que vas a incluir en el próximo commit.
3. **Repositorio**: la historia de commits guardados.

```bash
git status                 # ¿qué cambió y qué está preparado?
git add carrito.js         # prepara un archivo
git commit -m "Corrige el cálculo de impuestos en el carrito"
git log --oneline          # historia resumida
```

`git add` **no guarda** nada en la historia: solo elige qué entra en la próxima fotografía. El commit es lo que la toma.

## Un commit, un cambio lógico

Un buen commit cuenta una sola historia. Si corriges un bug y además reformateas diez archivos, haz dos commits. Así, si el arreglo causa un problema, se puede deshacer sin perder el formato, y quien revise entenderá cada cambio por separado.

:::callout[Cómo escribir el mensaje]{type="tip"}
Usa el imperativo y explica el **qué** en la primera línea (máximo ~50 caracteres): "Corrige cálculo de impuestos en el carrito". Si hace falta, deja una línea en blanco y explica el **porqué**.
:::

## Mensajes que ayudan (y que no)

| Mensaje | ¿Útil? |
|---|---|
| `Corrige cálculo de impuestos en el carrito` | Sí: dice qué y dónde |
| `cambios` | No: no dice nada |
| `arreglos varios del viernes` | No: mezcla cambios |

Dentro de seis meses, el historial será la documentación más honesta de tu proyecto. Escríbelo para esa persona, que probablemente serás tú.

Antes de cada commit revisa con `git status` y `git diff --staged` qué vas a guardar. Es el hábito que separa a un principiante de un profesional.
