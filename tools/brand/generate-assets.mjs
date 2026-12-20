/**
 * Generador determinista de assets de marca y PWA para OneCourse OneDay (Impulso O·1).
 * Autor: Ing. Heri Espinosa
 *
 * Produce a partir de la geometría vectorial única:
 *   - apps/web/public/icon.svg (adaptable claro/oscuro)
 *   - apps/web/public/favicon.ico (multi-tamaño 16x16 + 32x32)
 *   - apps/web/public/apple-touch-icon.png (180x180 opaco iOS)
 *   - apps/web/public/icon-192.png, icon-512.png, icon-maskable-512.png (zona segura W3C)
 *   - apps/web/public/brand/*.svg (brand kit exportable: isotipos y lockups)
 *
 * Uso: pnpm brand:assets
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const PUBLIC_DIR = path.join(ROOT, 'apps/web/public');
const BRAND_DIR = path.join(PUBLIC_DIR, 'brand');

const require = createRequire(path.join(ROOT, 'apps/web/package.json'));
const { chromium } = require('@playwright/test');

/** Geometría canónica sincronizada con packages/ui/src/logo.tsx (viewBox 0 0 64 64). */
const PATHS = {
  ring: 'M56.81 35.61A25.5 25.5 0 1 1 28.39 7.19L29.18 13.64A19 19 0 1 0 50.36 34.82Z',
  impulse: 'M36.41 5.39A25.5 25.5 0 0 1 58.61 27.59L52.16 28.38A19 19 0 0 0 35.62 11.84Z',
  one: 'M23.8 25.8L31.4 19.8H36.6V45.0H30.2V27.6L26.2 30.7L23.8 25.8Z',
};

const COLORS = {
  paper: '#FAF9F6',
  paperEnd: '#F3EFE6',
  paperDark: '#0C0C0E',
  paperDarkStart: '#17171C',
  ink: '#0E0E10',
  inkDark: '#F3F2EE',
  muted: '#5C5C66',
  mutedDark: '#A3A3AD',
  sun: '#FF5B14',
  sunDark: '#FF7A3D',
};

function adaptiveFaviconSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
  <style>
    .bg { fill: ${COLORS.paper}; }
    .ink { fill: ${COLORS.ink}; }
    .sun { fill: ${COLORS.sun}; }
    @media (prefers-color-scheme: dark) {
      .bg { fill: ${COLORS.paperDark}; }
      .ink { fill: ${COLORS.inkDark}; }
      .sun { fill: ${COLORS.sunDark}; }
    }
  </style>
  <rect class="bg" width="64" height="64" rx="16"/>
  <g transform="translate(8 8) scale(0.75)">
    <path class="ink" d="${PATHS.ring}"/>
    <path class="sun" d="${PATHS.impulse}"/>
    <path class="ink" d="${PATHS.one}"/>
  </g>
</svg>
`;
}

function brandMarkSvg({ ink, sun, mono = false }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
  <title>OneCourse OneDay — Impulso O·1</title>
  <path d="${PATHS.ring}" fill="${mono ? 'currentColor' : ink}"/>
  <path d="${PATHS.impulse}" fill="${mono ? 'currentColor' : sun}"${mono ? ' fill-opacity="0.5"' : ''}/>
  <path d="${PATHS.one}" fill="${mono ? 'currentColor' : ink}"/>
</svg>
`;
}

function horizontalLockupSvg({ ink, muted, sun }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 72" fill="none">
  <title>OneCourse OneDay</title>
  <g transform="translate(4 4)">
    <path d="${PATHS.ring}" fill="${ink}"/>
    <path d="${PATHS.impulse}" fill="${sun}"/>
    <path d="${PATHS.one}" fill="${ink}"/>
  </g>
  <text x="82" y="47" font-family="'Bricolage Grotesque', Inter, system-ui, -apple-system, sans-serif" font-size="31" letter-spacing="-0.9">
    <tspan font-weight="800" fill="${ink}">OneCourse</tspan><tspan font-weight="500" fill="${muted}"> OneDay</tspan>
  </text>
</svg>
`;
}

function compactLockupSvg({ ink, sun }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 176 72" fill="none">
  <title>ONE — OneCourse OneDay</title>
  <g transform="translate(4 4)">
    <path d="${PATHS.ring}" fill="${ink}"/>
    <path d="${PATHS.impulse}" fill="${sun}"/>
    <path d="${PATHS.one}" fill="${ink}"/>
  </g>
  <text x="82" y="47" font-family="'Bricolage Grotesque', Inter, system-ui, -apple-system, sans-serif" font-size="34" font-weight="800" letter-spacing="1.4" fill="${ink}">ONE</text>
</svg>
`;
}

/**
 * Empaqueta múltiples buffers PNG (16x16, 32x32...) en un archivo binario `.ico` estándar.
 * Spec ICO: cabecera de 6 bytes + entradas de 16 bytes + payloads PNG intactos.
 */
function buildIco(entries) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reservado
  header.writeUInt16LE(1, 2); // tipo 1 = icono
  header.writeUInt16LE(entries.length, 4);

  const dir = Buffer.alloc(entries.length * 16);
  let offset = header.length + dir.length;

  entries.forEach(({ size, png }, i) => {
    const base = i * 16;
    dir.writeUInt8(size >= 256 ? 0 : size, base);
    dir.writeUInt8(size >= 256 ? 0 : size, base + 1);
    dir.writeUInt8(0, base + 2); // paleta
    dir.writeUInt8(0, base + 3); // reservado
    dir.writeUInt16LE(1, base + 4); // planos de color
    dir.writeUInt16LE(32, base + 6); // bits por píxel
    dir.writeUInt32LE(png.length, base + 8);
    dir.writeUInt32LE(offset, base + 12);
    offset += png.length;
  });

  return Buffer.concat([header, dir, ...entries.map((e) => e.png)]);
}

function rasterIconHtml({ size, markPercent, borderRadiusPercent = 0, dark = false }) {
  const bg = dark
    ? `linear-gradient(155deg, ${COLORS.paperDarkStart} 0%, ${COLORS.paperDark} 100%)`
    : `linear-gradient(155deg, #FFFDF9 0%, ${COLORS.paperEnd} 100%)`;
  const ink = dark ? COLORS.inkDark : COLORS.ink;
  const sun = dark ? COLORS.sunDark : COLORS.sun;
  const markPx = Math.round((size * markPercent) / 100);
  const radiusPx = Math.round((size * borderRadiusPercent) / 100);
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    html, body { width: ${size}px; height: ${size}px; background: transparent; overflow: hidden; }
    .tile {
      width: ${size}px;
      height: ${size}px;
      border-radius: ${radiusPx}px;
      background: ${bg};
      display: grid;
      place-items: center;
    }
    svg { width: ${markPx}px; height: ${markPx}px; display: block; }
  </style></head><body>
    <div class="tile">
      <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="${PATHS.ring}" fill="${ink}"/>
        <path d="${PATHS.impulse}" fill="${sun}"/>
        <path d="${PATHS.one}" fill="${ink}"/>
      </svg>
    </div>
  </body></html>`;
}

async function main() {
  await fs.mkdir(BRAND_DIR, { recursive: true });

  // 1. SVGs canónicos (favicon adaptable + brand kit exportable)
  await fs.writeFile(path.join(PUBLIC_DIR, 'icon.svg'), adaptiveFaviconSvg(), 'utf8');
  await fs.writeFile(
    path.join(BRAND_DIR, 'logo-mark.svg'),
    brandMarkSvg({ ink: COLORS.ink, sun: COLORS.sun }),
    'utf8',
  );
  await fs.writeFile(
    path.join(BRAND_DIR, 'logo-mark-dark.svg'),
    brandMarkSvg({ ink: COLORS.inkDark, sun: COLORS.sunDark }),
    'utf8',
  );
  await fs.writeFile(
    path.join(BRAND_DIR, 'logo-mark-mono.svg'),
    brandMarkSvg({ ink: 'currentColor', sun: 'currentColor', mono: true }),
    'utf8',
  );
  await fs.writeFile(
    path.join(BRAND_DIR, 'logo-horizontal.svg'),
    horizontalLockupSvg({ ink: COLORS.ink, muted: COLORS.muted, sun: COLORS.sun }),
    'utf8',
  );
  await fs.writeFile(
    path.join(BRAND_DIR, 'logo-horizontal-dark.svg'),
    horizontalLockupSvg({ ink: COLORS.inkDark, muted: COLORS.mutedDark, sun: COLORS.sunDark }),
    'utf8',
  );
  await fs.writeFile(
    path.join(BRAND_DIR, 'logo-compact.svg'),
    compactLockupSvg({ ink: COLORS.ink, sun: COLORS.sun }),
    'utf8',
  );
  await fs.writeFile(
    path.join(BRAND_DIR, 'logo-compact-dark.svg'),
    compactLockupSvg({ ink: COLORS.inkDark, sun: COLORS.sunDark }),
    'utf8',
  );

  // 2. Iconos rasterizados PWA, iOS y favicon.ico multi-resolución
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({ deviceScaleFactor: 1 });
    const page = await context.newPage();

    const renderPng = async (opts) => {
      await page.setViewportSize({ width: opts.size, height: opts.size });
      await page.setContent(rasterIconHtml(opts));
      return page.screenshot({ type: 'png', omitBackground: opts.borderRadiusPercent > 0 });
    };

    const ico16 = await renderPng({ size: 16, markPercent: 86, borderRadiusPercent: 22 });
    const ico32 = await renderPng({ size: 32, markPercent: 82, borderRadiusPercent: 22 });
    // Apple exige fondo 100 % opaco (iOS aplica su propia máscara squircle).
    const apple180 = await renderPng({ size: 180, markPercent: 68, borderRadiusPercent: 0 });
    // PWA estándar sobre papel cálido editorial.
    const pwa192 = await renderPng({ size: 192, markPercent: 70, borderRadiusPercent: 0 });
    const pwa512 = await renderPng({ size: 512, markPercent: 70, borderRadiusPercent: 0 });
    // Maskable W3C: marca estrictamente dentro de la zona segura central (~56 % del lienzo).
    const maskable512 = await renderPng({ size: 512, markPercent: 56, borderRadiusPercent: 0 });

    await fs.writeFile(
      path.join(PUBLIC_DIR, 'favicon.ico'),
      buildIco([
        { size: 16, png: ico16 },
        { size: 32, png: ico32 },
      ]),
    );
    await fs.writeFile(path.join(PUBLIC_DIR, 'apple-touch-icon.png'), apple180);
    await fs.writeFile(path.join(PUBLIC_DIR, 'icon-192.png'), pwa192);
    await fs.writeFile(path.join(PUBLIC_DIR, 'icon-512.png'), pwa512);
    await fs.writeFile(path.join(PUBLIC_DIR, 'icon-maskable-512.png'), maskable512);
  } finally {
    await browser.close();
  }

  console.info(
    'Assets de marca Impulso O·1 generados correctamente en apps/web/public y apps/web/public/brand.',
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
