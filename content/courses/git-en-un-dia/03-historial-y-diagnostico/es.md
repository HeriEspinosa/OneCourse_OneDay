---
title: Investigar historial y aislar regresiones
slug: historial-y-diagnostico
objective: Diagnosticar regresiones y cambios históricos usando git log, git blame y búsqueda binaria con git bisect.
minutes: 50
---

## Situación real

Eres analista de datos y desarrollador en una fintech que calcula comisiones mensuales de clientes empresariales. El viernes por la mañana el equipo de finanzas detecta que los reportes de noviembre suman un 2,4 % menos en cuentas con divisa europea. La última vez que la cifra cuadró fue en el lanzamiento `v3.8.0`, hace tres semanas; desde entonces se fusionaron 148 commits en `main` escritos por nueve personas distintas. Leer uno por uno esos 148 commits te llevaría toda la tarde y el cierre contable es a las 16:00. Necesitas encontrar el commit exacto que introdujo el fallo y entender por qué se escribió ese cambio en menos de diez minutos.

## El concepto

El historial de Git no es solo una copia de seguridad: es una **base de datos de auditoría y depuración** que permite responder tres preguntas operativas con precisión quirúrgica:

1. **¿Qué cambió y cuándo?** Con `git log` filtrado por archivo, rango de commits, autor o contenido modificado (*pickaxe* `-S` para texto literal y `-G` para expresiones regulares) y `git show <hash>` para inspeccionar un commit concreto.
2. **¿Por qué existe esta línea?** Con `git blame` (anotación línea por línea que enlaza cada línea con el último commit que la tocó). En equipos reales se combina con `-w` (ignora cambios de espacios) o `--ignore-revs-file .git-blame-ignore-revs` para saltar commits masivos de formateo y llegar al autor original de la lógica.
3. **¿Qué commit rompió el sistema?** Con **`git bisect`**, que aplica **búsqueda binaria** sobre el rango entre un commit bueno conocido y uno roto. En lugar de revisar *N* commits uno por uno, `git bisect` divide el historial por la mitad en cada prueba y encuentra el culpable en como máximo ⌈log₂(*N*)⌉ pasos: entre 148 commits necesita a lo sumo **8 comprobaciones** (2⁷ = 128 < 148 ≤ 256 = 2⁸).

Si además tienes una prueba automatizada o un comando de terminal que devuelva código de salida `0` cuando el comportamiento es correcto y distinto de `0` cuando falla, `git bisect run <comando>` ejecuta toda la búsqueda binaria sin intervención manual.

## Ejemplo trabajado

Primero revisas qué cambió en el módulo de comisiones desde la etiqueta buena `v3.8.0` hasta `HEAD`:

```bash
git log --oneline v3.8.0..HEAD -- src/billing/commissions.ts
# f81a20c refactor(billing): format currency helpers
# c40e91b fix(billing): adjust rounding for GBP invoices
# 91b3e42 feat(billing): add tiered commission discounts
```

Si quieres saber exactamente qué commit introdujo o borró la función `convertEurRate`, usas la búsqueda por contenido (*pickaxe*):

```bash
git log -S "convertEurRate" --oneline
git show c40e91b --stat
```

Cuando la causa no está en un único archivo evidente y tienes 148 commits sospechosos, lanzas una sesión de `git bisect`:

```bash
# 1. Inicia la búsqueda binaria marcando el estado actual como malo y v3.8.0 como bueno
git bisect start
git bisect bad HEAD
git bisect good v3.8.0
# Bisecting: 74 revisions left to test after this (roughly 7 steps)

# 2. En cada paso pruebas el fallo (manualmente o con tu test) y etiquetas:
pnpm vitest run src/billing/commissions.test.ts
# Si falla:
git bisect bad
# Si pasa:
git bisect good
```

Aún mejor: automatizas toda la búsqueda con un solo comando:

```bash
git bisect start HEAD v3.8.0
git bisect run pnpm vitest run src/billing/commissions.test.ts
# c40e91b7d2... is the first bad commit
```

Cuando `git bisect` identifica el commit culpable `c40e91b`, inspeccionas su diff y su mensaje con `git show c40e91b` para entender la intención original, y **siempre cierras la sesión** para volver a tu rama normal:

```bash
git bisect reset
```

Si también necesitas ver la historia completa de una sola función a lo largo del tiempo, `git log -L :calculateFee:src/billing/commissions.ts` reconstruye cada edición que sufrió esa función sin ruido del resto del archivo.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Olvidar ejecutar `git bisect reset` al terminar | `git status` muestra `HEAD detached` o estado de bisección activo y tus nuevos commits quedan fuera de rama | Ejecuta siempre `git bisect reset` en cuanto anotes el hash del commit culpable |
| Usar `git blame` sin filtrar commits de formateo | Todas las líneas del archivo apuntan al último commit `style: prettier` en vez del cambio lógico real | Ejecuta `git blame -w` o configura `.git-blame-ignore-revs` con `--ignore-revs-file` |
| Buscar cambios en código usando `git log --grep` | No encuentras nada porque `--grep` busca solo en el **mensaje** del commit, no en el código del diff | Usa `git log -S "texto"` (apariciones exactas) o `git log -G "regex"` (cambios en líneas del diff) |
| Marcar como `bad` un commit que simplemente no compila | `git bisect` señala un commit roto por otro motivo distinto de la regresión que investigas | Ejecuta `git bisect skip` en commits no compilables (o devuelve código `125` en scripts de `bisect run`) |
| Editar código en mitad de un `git bisect` sin limpiar | Git bloquea el salto al siguiente punto medio por cambios locales en el directorio de trabajo | Mantén el script de prueba fuera de seguimiento (por ejemplo en `/tmp`) y no modifiques archivos rastreados durante la bisección |

## Criterio profesional

Elegir la herramienta de diagnóstico ahorra horas en incidentes reales:

- Usa **`git blame -w`** o **`git log -L`** cuando **ya sabes qué línea o función** produce el comportamiento sospechoso y necesitas el contexto de negocio detrás de ella (el mensaje del commit y el enlace al PR).
- Usa **`git log -S` / `-G`** cuando sabes **qué símbolo, constante o configuración** desapareció o cambió, pero no en qué archivo ni fecha ocurrió.
- Usa **`git bisect`** cuando el síntoma es reproducible (una prueba falla, un cálculo da mal o una consulta se volvió lenta), pero **no sabes qué archivo ni qué cambio** provocó la regresión entre decenas o cientos de commits.

Una consideración importante al usar `git bisect`: su potencia depende directamente de la calidad de los commits del equipo. Si el repositorio está lleno de commits atómicos que compilan y pasan pruebas, `bisect run` aísla una regresión en segundos. Si el historial acumula commits rotos o gigantes, tendrás que usar `git bisect skip` con frecuencia y el culpable aislado seguirá escondiendo cientos de líneas sin relación.

## Checklist

- [ ] Acoté primero el rango temporal o de etiquetas (`v3.8.0..HEAD`) antes de rastrear el historial completo.
- [ ] Elegí la herramienta adecuada: `git blame -w` para líneas conocidas, `git log -S/-G` para símbolos y `git bisect` para regresiones reproducibles.
- [ ] En `git bisect`, utilicé un criterio binario reproducible (`good` / `bad`) y `git bisect skip` (o código `125`) ante commits que no compilan.
- [ ] Inspeccioné el commit culpable con `git show <hash>` para entender el motivo original antes de corregir o revertir.
- [ ] Cerré la sesión con `git bisect reset` y comprobé con `git status` que volví a mi rama habitual.

:::callout[Idea clave]{type="key"}
No adivines cuándo se rompió el código: un historial con commits atómicos permite aislar cualquier regresión entre cientos de cambios en pocos pasos con `git log`, `git blame` y `git bisect`.
:::
