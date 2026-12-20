# Manual de Identidad Visual y Sistema de Diseño — OneCourse OneDay

> **Marca:** OneCourse OneDay (`ONE`)  
> **Isotipo oficial:** **Impulso O·1**  
> **Promesa:** _Un concepto. Una práctica. Un día._ / _One concept. One practice. One day._  
> **Autoría:** **Ing. Heri Espinosa**

---

## 1. Propósito y personalidad de marca

**OneCourse OneDay** construye cursos rápidos y prácticos regidos por el **Método ONE** (_Objetivo · Noción · Ejecución_), donde ningún concepto se da por aprendido hasta que el estudiante lo ejecuta y aprueba en el servidor con evidencia real.

La identidad visual refleja cuatro atributos deliberados:

- **Editorial y humana:** superficie cálida de papel (`#FAF9F6`) y tinta profunda (`#0E0E10`) en lugar del azul corporativo genérico de plataformas LMS tradicionales.
- **Rigor técnico:** geometría exacta, cortes radiales limpios y tipografía grotesca contemporánea con soporte monoespaciado para código y credenciales.
- **Energía de acción:** un único acento solar vibrante (`#FF5B14`) que señaliza el inicio del día y el momento decisivo de ejecutar.
- **Accesible por diseño:** contraste **WCAG AA** verificado (≥ 4.5:1 en texto normal) tanto en modo claro como en modo oscuro.

---

## 2. El isotipo «Impulso O·1»

El monograma **Impulso O·1** sintetiza las tres leyes del Método ONE en una sola silueta circular soberana (`viewBox="0 0 64 64"`), definida como fuente única de verdad en `packages/ui/src/logo.tsx` (`LOGO_MARK_PATHS`):

| Pieza geométrica                    | Token de color                  | Significado en el Método ONE                                                                                                         |
| ----------------------------------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| **Anillo principal (75 %)**         | `--ink` (`#0E0E10` / `#F3F2EE`) | Estructura, rigor y noción clara del curso.                                                                                          |
| **Cuadrante solar cinético (25 %)** | `--sun` (`#FF5B14` / `#FF7A3D`) | Desprendido sutilmente en diagonal superior derecha: representa la **práctica verificada** que encaja y completa el ciclo de un día. |
| **Dígito «1» biselado**             | `--ink` (`#0E0E10` / `#F3F2EE`) | Foco absoluto: _un concepto, una práctica, un día_. Su bisel superior a 45° hace eco al impulso diagonal del cuadrante solar.        |

### Variantes oficiales en código (`@one/ui`)

1. **`LogoMark`** (`variant="brand" | "mono"`): isotipo puro para favicons, embeds, páginas de estado y sellos.
2. **`Logo` horizontal (`variant="full"`)**: `[Impulso O·1]` + **`OneCourse`** (ExtraBold 800, `--ink`) + **`OneDay`** (Medium 500, `--muted`). Con `responsive` activado (usado en la cabecera y Studio), cambia automáticamente a la versión compacta `ONE` en pantallas estrechas (`< 640 px`).
3. **`Logo` compacto (`variant="compact"`)**: `[Impulso O·1]` + **`ONE`** (ExtraBold 800, tracking `0.04em`) para espacios reducidos, avatares y badges.
4. **`Logo` apilado (`variant="stacked"`)**: centrado vertical con tagline opcional para portadas, presentaciones y materiales editoriales.
5. **`CertificateSeal`**: sello circular de credencial verificable para la página pública e impresión PDF de los **Certificados ONE**.

### Reglas de uso

- **Área de respeto mínima:** conservar al menos el grosor del anillo (`12 %` del ancho del isotipo) libre alrededor de la marca.
- **Tamaño mínimo recomendado:** `16 px` para el isotipo (favicon); `24 px` de altura para el lockup horizontal.
- **Qué NO hacer:**
  - No rotar ni rellenar el espacio negativo entre el anillo de tinta y el cuadrante solar.
  - No sustituir el naranja solar del cuadrante por gradientes arcoíris ni añadir sombras borrosas al isotipo.
  - No estirar ni alterar la relación de aspecto `1:1` del `viewBox`.
  - No colocar la versión en color completo sobre fondos naranjas o de bajo contraste: usar la variante `mono` (`currentColor`).

---

## 3. Sistema cromático y auditoría WCAG AA

Los tokens canónicos viven en formato **W3C DTCG** en `packages/ui/tokens/*.json` y se exponen como CSS Custom Properties en `packages/ui/tokens.css`, mapeados directamente a Tailwind CSS v4 vía `@theme inline` en `apps/web/src/app/globals.css`.

### Superficies y texto

| Token                      | Modo claro            | Modo oscuro           | Uso principal                                                    |
| -------------------------- | --------------------- | --------------------- | ---------------------------------------------------------------- |
| `--paper`                  | `#FAF9F6`             | `#0C0C0E`             | Fondo principal y `theme-color`                                  |
| `--card`                   | `#FFFFFF`             | `#151518`             | Tarjetas, modales y superficies elevadas                         |
| `--ink`                    | `#0E0E10`             | `#F3F2EE`             | Texto principal y cuerpo del monograma (contraste > 17:1 AAA)    |
| `--ink-soft`               | `#2B2B31`             | `#DCDAD3`             | Texto de lectura larga (Noción)                                  |
| `--muted`                  | `#5C5C66`             | `#A3A3AD`             | Metadatos y segunda palabra del wordmark (contraste > 6.3:1 AA+) |
| `--line` / `--line-strong` | `#E6E3DC` / `#D3CFC5` | `#26262C` / `#35353D` | Bordes sutiles y divisores                                       |

### Tríada del ciclo O·N·E (contraste verificado)

| Fase                      | Token base            | Texto sobre la fase (`--on-*`) | Contraste claro | Contraste oscuro | Texto sobre papel (`*-strong`)                          |
| ------------------------- | --------------------- | ------------------------------ | --------------- | ---------------- | ------------------------------------------------------- |
| **O · Objetivo (Sol)**    | `#FF5B14` / `#FF7A3D` | `#0E0E10` / `#0C0C0E`          | **5.42:1 (AA)** | **7.30:1 (AAA)** | `#C93B04` (**5.18:1 AA**) / `#FF9A68` (**9.66:1 AAA**)  |
| **N · Noción (Cielo)**    | `#2F5BFF` / `#7B98FF` | `#FFFFFF` / `#0C0C0E`          | **5.09:1 (AA)** | **7.15:1 (AAA)** | `#1F44D6` (**6.97:1 AA+**) / `#A3B8FF` (**10.7:1 AAA**) |
| **E · Ejecución (Brote)** | `#0F8F47` / `#3CCF7F` | `#0E0E10` / `#0C0C0E`          | **4.63:1 (AA)** | **10.1:1 (AAA)** | `#0B7339` (**5.62:1 AA**) / `#6FE0A2` (**12.8:1 AAA**)  |

> **Remediaciones de accesibilidad aplicadas en esta integración:**
>
> - Ajuste de `--sun-strong` en modo claro de `#D9430A` (~4.29:1) a `#C93B04` (**5.18:1 AA**).
> - Incorporación de tokens `--on-sun`, `--on-sky` y `--on-sprout` para corregir el texto sobre el bloque `N` en `OneCycleStrip` y en `OneCycle` (eliminando además estilos inline y colores hardcodeados).

---

## 4. Tipografía

Cargada mediante `next/font/google` en `apps/web/src/app/[locale]/layout.tsx` con `display: 'swap'`:

- **Display y marca (`--font-display`):** `Bricolage Grotesque` (pesos 500–800, tracking `-0.03em` en logotipo y `-0.02em` en titulares).
- **Interfaz y lectura (`--font-sans`):** `Inter` (cuerpo general y contenido de la Noción).
- **Código y certificados (`--font-mono`):** `JetBrains Mono` (editores CodeMirror, bloques Shiki y códigos `ONE-R-…` / `ONE-E-…`).

Las tres familias se **precargan** (`preload`, valor por defecto de `next/font`). Todas aparecen sobre el pliegue en cada página: titulares, cuerpo, el atajo «Ctrl K» de la cabecera y el código en línea de las nociones. Si una fuente llegara después del primer pintado, el cambio de fuente (`swap`) volvería a partir las líneas y desplazaría la maquetación (CLS). El presupuesto de Lighthouse CI es CLS ≤ 0.05. No desactives la precarga de una fuente que se pinte sobre el pliegue.

---

## 5. Estrategia de modo claro / oscuro

- **Detección inicial sin parpadeo:** script inline mínimo en `<head>` lee `localStorage['one-theme']` antes del primer pintado y aplica `data-theme="dark" | "light"` en `<html>`.
- **Fallback del sistema:** `@media (prefers-color-scheme: dark)` sobre `:root:not([data-theme='light'])`.
- **Favicon adaptativo:** `apps/web/public/icon.svg` incluye `@media (prefers-color-scheme: dark)` para mantener contraste óptimo en pestañas claras y oscuras del navegador.

---

## 6. Inventario de assets PWA, SEO y Brand Kit

Todos los archivos de `apps/web/public/` y `apps/web/public/brand/` se generan de forma determinista desde la misma geometría vectorial con:

```bash
pnpm brand:assets
```

### Assets de aplicación y PWA (`apps/web/public/`)

| Archivo                 | Dimensiones / Formato              | Propósito                                                                |
| ----------------------- | ---------------------------------- | ------------------------------------------------------------------------ |
| `icon.svg`              | Vectorial adaptativo claro/oscuro  | Favicon moderno y manifest                                               |
| `favicon.ico`           | 16×16 + 32×32 (ICO multi-tamaño)   | Compatibilidad universal de navegadores y crawlers                       |
| `apple-touch-icon.png`  | 180×180 PNG opaco                  | Pantalla de inicio en iOS / iPadOS                                       |
| `icon-192.png`          | 192×192 PNG                        | PWA (Android / escritorio) y cabecera de correos                         |
| `icon-512.png`          | 512×512 PNG                        | PWA splash, JSON-LD `EducationalOrganization.logo` y fallback de sitemap |
| `icon-maskable-512.png` | 512×512 PNG (zona segura W3C 56 %) | Icono adaptativo Android (círculo, squircle, gota) sin recortes          |

### Brand Kit exportable (`apps/web/public/brand/`)

- `logo-mark.svg` · `logo-mark-dark.svg` · `logo-mark-mono.svg`
- `logo-horizontal.svg` · `logo-horizontal-dark.svg`
- `logo-compact.svg` · `logo-compact-dark.svg`

### Canales conectados automáticamente

- **Open Graph (`apps/web/src/lib/og.tsx`):** tarjetas dinámicas `1200×630` con el isotipo `Impulso O·1`, franja superior O·N·E y marca de agua geométrica.
- **Correos transaccionales (`apps/web/src/lib/email.ts`):** plantilla unificada con franja O·N·E y encabezado de marca compatible con Gmail, Apple Mail y Outlook.
- **Certificados ONE (`apps/web/src/app/[locale]/(site)/certificates/[code]/page.tsx`):** sello oficial `CertificateSeal` listo para verificación pública e impresión a PDF.

---

_Documentación de marca elaborada y firmada por **Ing. Heri Espinosa**._
