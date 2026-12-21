// Captura pantallas reales de alta nitidez (2x) de https://one-course-one-day.vercel.app/es
// en escritorio (1440x900) y móvil (412x844) para el video publicitario en 16:9 y 9:16.
// Autor: Ing. Heri Espinosa
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { PATHS } from '../lib/paths.mjs';

const requireFromWeb = createRequire(path.join(PATHS.appRoot, 'apps', 'web', 'package.json'));
const { chromium } = requireFromWeb('@playwright/test');

const BASE_URL = (process.env.PROMO_BASE_URL || 'https://one-course-one-day.vercel.app').replace(
  /\/+$/,
  '',
);
const OUT_DIR = path.join(PATHS.promoOut, '_captures');

/** Páginas reales a capturar (altura máxima controlada para permitir scroll suave en el spot). */
const PAGES = [
  { key: 'home', route: '/es', maxDesktopH: 2200, maxMobileH: 2400 },
  { key: 'method', route: '/es/metodo-one', maxDesktopH: 2300, maxMobileH: 2500 },
  {
    key: 'concept',
    route: '/es/cursos/sql-esencial/select-y-where',
    maxDesktopH: 2400,
    maxMobileH: 2600,
  },
  { key: 'course-sql', route: '/es/cursos/sql-esencial', maxDesktopH: 2000, maxMobileH: 2200 },
  { key: 'courses', route: '/es/cursos', maxDesktopH: 2000, maxMobileH: 2200 },
  { key: 'paths', route: '/es/rutas', maxDesktopH: 2100, maxMobileH: 2300 },
  { key: 'certificates', route: '/es/certificados', maxDesktopH: 1800, maxMobileH: 2000 },
  { key: 'developers', route: '/es/desarrolladores', maxDesktopH: 2100, maxMobileH: 2300 },
  { key: 'specializations', route: '/es/especializaciones', maxDesktopH: 2000, maxMobileH: 2200 },
  { key: 'donate', route: '/es/apoyar', maxDesktopH: 1900, maxMobileH: 2100 },
];

async function captureVariant(browser, variant, viewport, maxKey) {
  const dir = path.join(OUT_DIR, variant);
  fs.mkdirSync(dir, { recursive: true });
  const ctx = await browser.newContext({
    viewport,
    deviceScaleFactor: 2,
    locale: 'es-ES',
    colorScheme: 'light',
  });
  const page = await ctx.newPage();

  for (const item of PAGES) {
    const url = `${BASE_URL}${item.route}`;
    console.log(`  [${variant}] ${item.key} → ${url}`);
    const res = await page.goto(url, { waitUntil: 'networkidle', timeout: 45000 });
    if (!res || res.status() >= 400) {
      throw new Error(`Error HTTP ${res?.status()} al cargar ${url}`);
    }
    // Esperar fuentes web, quitar indicador dev de Next.js si existe y estabilizar layout.
    await page.evaluate(async () => {
      await document.fonts.ready;
      document.querySelectorAll('nextjs-portal').forEach((el) => el.remove());
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(450);

    const metrics = await page.evaluate(() => ({
      docHeight: document.documentElement.scrollHeight,
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    const overflowPx = Math.max(0, metrics.scrollWidth - metrics.innerWidth);
    if (overflowPx > 1) {
      console.warn(`    ⚠ [${variant}] ${item.key}: overflow horizontal de ${overflowPx}px`);
    } else {
      console.log(
        `    ✓ [${variant}] ${item.key}: 0px overflow (${metrics.innerWidth}×${metrics.docHeight})`,
      );
    }
    const clipHeight = Math.min(metrics.docHeight, item[maxKey]);
    const dest = path.join(dir, `${item.key}.png`);
    await page.screenshot({
      path: dest,
      fullPage: true,
      clip: { x: 0, y: 0, width: viewport.width, height: clipHeight },
    });
  }
  await ctx.close();
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  console.log(`Capturando páginas reales desde ${BASE_URL}…`);
  const browser = await chromium.launch({
    headless: true,
    args: ['--lang=es-ES', '--font-render-hinting=none'],
  });
  try {
    await captureVariant(browser, 'desktop', { width: 1440, height: 900 }, 'maxDesktopH');
    await captureVariant(browser, 'mobile', { width: 412, height: 844 }, 'maxMobileH');
  } finally {
    await browser.close();
  }
  console.log(`Capturas listas → ${OUT_DIR}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
