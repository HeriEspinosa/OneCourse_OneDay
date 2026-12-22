---
title: Commits atómicos y área de preparación
slug: commits
objective: Guardar cambios atómicos con el área de preparación y mensajes claros que documenten cada decisión técnica.
minutes: 50
---

## Situación real

Trabajas como desarrollador web en una plataforma de comercio electrónico que despliega a producción doce veces al día. El martes por la tarde corriges un fallo de redondeo en el cálculo del IVA del carrito y, mientras editas el archivo, aprovechas para renombrar tres variables en un módulo de envíos y reordenar los imports con tu formateador. Subes todo en un solo commit titulado `arreglos carrito`. Dos horas después, operaciones reporta que los envíos internacionales muestran tarifas incorrectas. Tu líder técnico intenta revertir tu cambio, pero al deshacer el commit también vuelve el fallo del IVA en producción. Lo que debía resolverse en tres minutos se convierte en un incidente de dos horas porque dos cambios independientes quedaron atrapados en la misma fotografía.

## El concepto

**Git** no guarda diferencias sueltas de archivos: guarda una cadena de **instantáneas completas** llamadas **commits**, identificadas por un hash criptográfico (SHA-1 o SHA-256 en repositorios modernos) y enlazadas a su commit padre. Para decidir qué entra exactamente en cada instantánea, Git separa tu trabajo en **tres zonas**:

1. **Directorio de trabajo (*working tree*):** los archivos reales que editas en disco.
2. **Área de preparación (*staging area* o *index*):** el borrador exacto del próximo commit. `git add` copia cambios desde el directorio de trabajo al *index*, pero todavía no altera la historia.
3. **Repositorio (`.git/`):** el historial inmutable de commits confirmados.

Un **commit atómico** agrupa **un único cambio lógico completo**: compila, pasa sus pruebas y puede revisarse o revertirse sin arrastrar efectos colaterales. El área de preparación existe precisamente para construir commits atómicos incluso cuando editaste varios archivos a la vez. Mediante la preparación interactiva por bloques (`git add -p`), puedes incluir unas líneas de un archivo en un commit y dejar otras para el siguiente.

El mensaje del commit documenta **qué** cambió y **por qué** se tomó esa decisión, ya que el código solo muestra el *cómo*. En equipos profesionales se combina el estilo imperativo (asunto de hasta 50 caracteres, línea en blanco y cuerpo opcional de hasta 72 caracteres por línea) con convenciones como **Conventional Commits 1.0.0** (`fix(checkout): ...`, `feat(pricing): ...`, `refactor(shipping): ...`), que permiten generar historiales de cambios y versiones semánticas automáticamente.

## Ejemplo trabajado

Supongamos que modificaste `src/pricing/tax.ts` (corrección de redondeo y un ajuste de formato en otra función) y `src/shipping/rates.ts` (cambio de nombre de una variable). Antes de guardar nada, inspeccionas el estado:

```bash
git status -sb
# ## feature/tax-rounding
#  M src/pricing/tax.ts
#  M src/shipping/rates.ts
# ?? .env.local
```

Ves un archivo sin seguimiento (`.env.local`) que nunca debe entrar al historial. Primero verificas que `.gitignore` lo excluya o lo ignoras antes de preparar nada; jamás uses `git add .` a ciegas.

Ahora preparas únicamente el bloque de la corrección del IVA dentro de `src/pricing/tax.ts`:

```bash
git add -p src/pricing/tax.ts
# Git muestra cada bloque (hunk) y pregunta:
# Stage this hunk [y,n,q,a,d,s,e,?]?
# Eliges 'y' para el bloque del redondeo y 'n' para el cambio de formato.
```

Antes de confirmar, auditas exactamente qué está en el área de preparación:

```bash
git diff --staged
```

Confirmas el primer commit atómico explicando la causa y el impacto:

```bash
git commit -m "fix(pricing): round VAT line items half-up to 2 decimals" \
  -m "Prevents 1-cent invoice mismatches reported by accounting on multi-unit orders."
```

Luego preparas la limpieza de formato y el renombrado en un segundo commit independiente:

```bash
git add src/pricing/tax.ts src/shipping/rates.ts
git diff --staged
git commit -m "refactor(shipping): rename zoneWeight helper for clarity"
```

Por último, verificas que el historial cuente dos historias limpias y reversibles:

```bash
git log --oneline -n 3
# 8e4a1f2 refactor(shipping): rename zoneWeight helper for clarity
# 3c90b7d fix(pricing): round VAT line items half-up to 2 decimals
# 1a72d04 feat(checkout): add invoice summary endpoint
```

Si mañana falla algo en envíos, cualquiera puede revertir `8e4a1f2` sin tocar la corrección fiscal `3c90b7d`.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Ejecutar `git add .` o `git add -A` sin revisar | `git diff --staged` muestra archivos no relacionados, logs temporales o credenciales locales | Prepara archivos por ruta explícita o con `git add -p` y revisa siempre `git status` y `git diff --staged` antes de confirmar |
| Mezclar corrección de bugs con reformateo masivo | Un commit de un fix modifica cientos de líneas en archivos que no intervienen en el fallo | Separa el reformateo en un commit `style:` o `refactor:` distinto del commit `fix:` |
| Escribir mensajes vagos como `cambios` o `fix` | `git log --oneline` no permite saber qué hace cada commit sin abrir `git show` uno por uno | Redacta el asunto en imperativo indicando acción y alcance; añade un cuerpo breve con el motivo cuando la decisión no sea obvia |
| Creer que `git add` guarda una copia permanente | Editas un archivo después de `git add` y el cambio posterior no aparece en el commit | Ejecuta `git add` de nuevo tras la última edición o revisa con `git status` que el archivo no figure modificado en ambas zonas |
| Dejar commits que no compilan ni pasan pruebas | Al navegar la historia o usar herramientas de diagnóstico aparecen estados rotos | Verifica pruebas locales y linter sobre el cambio preparado antes de ejecutar `git commit` |

## Criterio profesional

La atomicidad no significa hacer commits diminutos por cada línea que escribes: un commit demasiado fragmentado («añade import», «crea variable», «arregla typo») genera tanto ruido como un mega-commit. La unidad correcta es **un cambio coherente que deja el sistema en estado válido**.

¿Cuándo usar el cuerpo del mensaje? Cuando alguien dentro de seis meses podría preguntarse *por qué* hiciste algo aparentemente extraño (por ejemplo, una excepción para un proveedor externo o un límite de memoria). Si el cambio es autoexplicativo, un asunto preciso basta.

Respecto a `.gitignore`, recuerda una regla de higiene crítica: `.gitignore` solo impide rastrear archivos **nuevos**. Si un archivo de configuración local ya fue confirmado en el pasado, añadirlo a `.gitignore` no lo elimina del repositorio; debes sacarlo del índice con `git rm --cached <archivo>` y confirmar ese cambio.

## Checklist

- [ ] Revisé `git status` para confirmar que no hay archivos temporales ni secretos listos para entrar al commit.
- [ ] Preparé únicamente los cambios de una unidad lógica usando rutas explícitas o `git add -p`.
- [ ] Inspeccioné `git diff --staged` completo antes de ejecutar `git commit`.
- [ ] Redacté un asunto imperativo y conciso (≤ 50 caracteres) con alcance claro, y añadí el motivo en el cuerpo si la decisión no es evidente.
- [ ] Verifiqué que el código del commit compila y pasa las pruebas relevantes de forma independiente.

:::callout[Idea clave]{type="key"}
Un commit profesional es la unidad mínima de cambio coherente y reversible: el área de preparación te permite separar el «qué» y el mensaje documenta el «porqué» para el equipo futuro.
:::
