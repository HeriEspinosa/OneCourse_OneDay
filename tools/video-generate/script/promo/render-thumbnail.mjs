// Genera las miniaturas oficiales (1280x720, 16:9) para YouTube y LinkedIn de OneCourse OneDay
// en dos variantes: editorial clara (papel #FAF9F6) y alto contraste oscura (tinta #0E0E10).
// Respeta la zona libre inferior derecha para el indicador de duración de YouTube.
// Autor: Ing. Heri Espinosa
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { PATHS } from '../lib/paths.mjs';
import { PROMO_CATALOG } from './promo-script.mjs';

const requireFromWeb = createRequire(path.join(PATHS.appRoot, 'apps', 'web', 'package.json'));
const { chromium } = requireFromWeb('@playwright/test');

const HOME_SHOT = path.join(PATHS.promoOut, '_captures', 'desktop', 'home.png');
const METHOD_SHOT = path.join(PATHS.promoOut, '_captures', 'desktop', 'method.png');

function buildHtml({ dark, homeDataUrl, methodDataUrl }) {
  const bg = dark ? '#0E0E10' : '#FAF9F6';
  const ink = dark ? '#FAF9F6' : '#0E0E10';
  const muted = dark ? '#B8B8C2' : '#5C5C66';
  const cardBg = dark ? 'rgba(255,255,255,0.08)' : '#FFFFFF';
  const cardBorder = dark ? 'rgba(255,255,255,0.18)' : '#D3CFC5';
  const sun = dark ? '#FF7A3D' : '#FF5B14';
  const sunStrong = dark ? '#FF8C55' : '#C93B04';
  const ringFill = dark ? '#FAF9F6' : '#0E0E10';
  const glow = dark
    ? 'radial-gradient(55% 65% at 80% 25%, rgba(255,91,20,0.34), transparent 68%), radial-gradient(45% 55% at 12% 90%, rgba(47,91,255,0.22), transparent 68%)'
    : 'radial-gradient(58% 62% at 84% 18%, rgba(255,91,20,0.18), transparent 66%), radial-gradient(45% 50% at 10% 90%, rgba(47,91,255,0.10), transparent 68%)';
  const gridColor = dark ? 'rgba(255,255,255,0.04)' : 'rgba(14,14,16,0.04)';

  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=Inter:wght@500;600;700;800&family=JetBrains+Mono:wght@700&display=swap" rel="stylesheet" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1280px;
    height: 720px;
    overflow: hidden;
    background: ${bg};
    color: ${ink};
    font-family: "Inter", system-ui, sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  .canvas {
    position: relative;
    width: 1280px;
    height: 720px;
    overflow: hidden;
    background: ${bg};
    display: grid;
    grid-template-columns: 1.06fr 0.94fr;
    gap: 28px;
    padding: 46px 52px 44px;
    align-items: center;
  }
  .topbar {
    position: absolute;
    top: 0; left: 0; right: 0;
    height: 10px;
    display: flex;
    z-index: 20;
  }
  .topbar span:nth-child(1) { flex: 1; background: #FF5B14; }
  .topbar span:nth-child(2) { flex: 1; background: #2F5BFF; }
  .topbar span:nth-child(3) { flex: 1; background: #0F8F47; }
  .glow {
    position: absolute;
    inset: 0;
    background: ${glow};
    pointer-events: none;
  }
  .grid {
    position: absolute;
    inset: 0;
    background-image:
      linear-gradient(to right, ${gridColor} 1px, transparent 1px),
      linear-gradient(to bottom, ${gridColor} 1px, transparent 1px);
    background-size: 48px 48px;
    pointer-events: none;
  }
  .left {
    position: relative;
    z-index: 10;
    display: flex;
    flex-direction: column;
    gap: 20px;
  }
  .brand-row {
    display: flex;
    align-items: center;
    gap: 14px;
  }
  .brand-name {
    font-family: "Bricolage Grotesque", sans-serif;
    font-size: 32px;
    letter-spacing: -0.03em;
    line-height: 1;
  }
  .brand-name strong { font-weight: 800; color: ${ink}; }
  .brand-name span { font-weight: 500; color: ${muted}; }
  .kicker {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    align-self: flex-start;
    padding: 9px 18px;
    border-radius: 999px;
    background: ${dark ? 'rgba(255,91,20,0.20)' : '#FFF0E8'};
    border: 2px solid ${dark ? 'rgba(255,122,61,0.55)' : 'rgba(255,91,20,0.45)'};
    font-family: "JetBrains Mono", monospace;
    font-size: 18px;
    font-weight: 700;
    letter-spacing: 0.08em;
    color: ${sunStrong};
    text-transform: uppercase;
  }
  .kicker i {
    width: 10px; height: 10px; border-radius: 999px; background: ${sun}; display: inline-block;
  }
  h1 {
    font-family: "Bricolage Grotesque", sans-serif;
    font-size: 86px;
    font-weight: 800;
    line-height: 0.96;
    letter-spacing: -0.035em;
    color: ${ink};
  }
  h1 .accent { color: ${sun}; }
  .cycle-strip {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-top: 2px;
  }
  .pill-phase {
    display: inline-flex;
    align-items: center;
    gap: 9px;
    padding: 9px 16px;
    border-radius: 14px;
    background: ${cardBg};
    border: 1.5px solid ${cardBorder};
    font-size: 19px;
    font-weight: 700;
    color: ${ink};
  }
  .pill-phase b {
    width: 28px; height: 28px;
    border-radius: 8px;
    display: grid;
    place-items: center;
    font-family: "Bricolage Grotesque", sans-serif;
    font-size: 18px;
    font-weight: 800;
  }
  .pill-phase.o b { background: #FF5B14; color: #0E0E10; }
  .pill-phase.n b { background: #2F5BFF; color: #FFFFFF; }
  .pill-phase.e b { background: #0F8F47; color: #0E0E10; }
  .stats-row {
    display: flex;
    flex-wrap: nowrap;
    gap: 8px;
    margin-top: 6px;
  }
  .stat-chip {
    padding: 8px 14px;
    border-radius: 999px;
    background: ${dark ? '#FFFFFF' : '#0E0E10'};
    color: ${dark ? '#0E0E10' : '#FAF9F6'};
    font-size: 16px;
    font-weight: 800;
    white-space: nowrap;
  }
  .stat-chip.alt {
    background: ${cardBg};
    color: ${ink};
    border: 1.5px solid ${cardBorder};
    font-weight: 700;
  }

  .right {
    position: relative;
    z-index: 10;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  /* Tarjeta trasera decorativa (Método ONE) */
  .shot-back {
    position: absolute;
    top: 20px;
    right: -12px;
    width: 470px;
    height: 360px;
    border-radius: 22px;
    overflow: hidden;
    border: 2px solid ${dark ? 'rgba(255,255,255,0.22)' : '#D3CFC5'};
    box-shadow: 0 24px 60px rgba(0,0,0,0.25);
    transform: rotate(3.2deg);
    opacity: ${dark ? '0.92' : '0.95'};
    background: #FAF9F6;
  }
  .shot-back img {
    width: 100%;
    height: auto;
    display: block;
    transform: translateY(-28px);
  }
  /* Tarjeta principal al frente (Home real) */
  .shot-front {
    position: relative;
    z-index: 5;
    width: 530px;
    height: 430px;
    margin-top: 90px;
    margin-right: 16px;
    border-radius: 24px;
    overflow: hidden;
    border: 3px solid ${dark ? 'rgba(255,255,255,0.28)' : '#0E0E10'};
    box-shadow:
      0 36px 80px rgba(0,0,0,${dark ? '0.55' : '0.22'}),
      0 10px 24px rgba(0,0,0,0.12);
    transform: rotate(-1.8deg);
    background: #FAF9F6;
    display: flex;
    flex-direction: column;
  }
  .chrome {
    height: 34px;
    background: #F3F1EB;
    border-bottom: 1px solid #E6E3DC;
    display: flex;
    align-items: center;
    padding: 0 14px;
    gap: 8px;
    flex-shrink: 0;
  }
  .dots { display: flex; gap: 6px; }
  .dots i { width: 9px; height: 9px; border-radius: 50%; display: block; }
  .dots i:nth-child(1) { background: #FF5F57; }
  .dots i:nth-child(2) { background: #FEBC2E; }
  .dots i:nth-child(3) { background: #28C840; }
  .url {
    flex: 1;
    background: #FFFFFF;
    border: 1px solid #E6E3DC;
    border-radius: 999px;
    padding: 2px 10px;
    font-family: "JetBrains Mono", monospace;
    font-size: 11px;
    color: #5C5C66;
    text-align: center;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .shot-body {
    flex: 1;
    overflow: hidden;
    background: #FAF9F6;
  }
  .shot-body img {
    width: 100%;
    height: auto;
    display: block;
  }
  /* Sello flotante arriba a la izquierda del mockup (nunca abajo a la derecha por el reloj de YouTube) */
  .float-badge {
    position: absolute;
    top: 66px;
    left: -10px;
    z-index: 12;
    padding: 12px 20px;
    border-radius: 16px;
    background: #0F8F47;
    color: #FAF9F6;
    font-family: "Bricolage Grotesque", sans-serif;
    font-size: 20px;
    font-weight: 800;
    letter-spacing: -0.01em;
    box-shadow: 0 18px 34px rgba(15,143,71,0.38);
    transform: rotate(-2.5deg);
    border: 2px solid rgba(255,255,255,0.28);
  }
</style>
</head>
<body>
  <div class="canvas">
    <div class="topbar"><span></span><span></span><span></span></div>
    <div class="glow"></div>
    <div class="grid"></div>

    <div class="left">
      <div class="brand-row">
        <svg viewBox="0 0 64 64" width="52" height="52" fill="none" aria-hidden="true">
          <path d="M56.81 35.61A25.5 25.5 0 1 1 28.39 7.19L29.18 13.64A19 19 0 1 0 50.36 34.82Z" fill="${ringFill}" />
          <path d="M36.41 5.39A25.5 25.5 0 0 1 58.61 27.59L52.16 28.38A19 19 0 0 0 35.62 11.84Z" fill="${sun}" />
          <path d="M23.8 25.8L31.4 19.8H36.6V45.0H30.2V27.6L26.2 30.7L23.8 25.8Z" fill="${ringFill}" />
        </svg>
        <div class="brand-name"><strong>OneCourse</strong> <span>OneDay</span></div>
      </div>

      <div class="kicker"><i></i>Nueva metodología · Método ONE</div>

      <h1>
        UN CURSO<br/>
        <span class="accent">EN UN DÍA.</span>
      </h1>

      <div class="cycle-strip">
        <span class="pill-phase o"><b>O</b>Objetivo</span>
        <span class="pill-phase n"><b>N</b>Noción</span>
        <span class="pill-phase e"><b>E</b>Ejecución</span>
      </div>

      <div class="stats-row">
        <span class="stat-chip">100 % GRATIS</span>
        <span class="stat-chip alt">${PROMO_CATALOG.courses} Cursos</span>
        <span class="stat-chip alt">Práctica real</span>
        <span class="stat-chip alt">Open Source</span>
      </div>
    </div>

    <div class="right">
      <div class="shot-back">
        <img src="${methodDataUrl}" alt="" />
      </div>
      <div class="float-badge">PRÁCTICA REAL · SIN RELLENO</div>
      <div class="shot-front">
        <div class="chrome">
          <div class="dots"><i></i><i></i><i></i></div>
          <div class="url">https://one-course-one-day.vercel.app/es</div>
        </div>
        <div class="shot-body">
          <img src="${homeDataUrl}" alt="" />
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
}

async function main() {
  const homeDataUrl = `data:image/png;base64,${fs.readFileSync(HOME_SHOT).toString('base64')}`;
  const methodDataUrl = `data:image/png;base64,${fs.readFileSync(METHOD_SHOT).toString('base64')}`;

  const browser = await chromium.launch({ headless: true, args: ['--lang=es-ES'] });
  try {
    const ctx = await browser.newContext({
      viewport: { width: 1280, height: 720 },
      deviceScaleFactor: 2,
    });
    const page = await ctx.newPage();

    const variants = [
      { file: 'miniatura-youtube-linkedin-clara.jpg', dark: false },
      { file: 'miniatura-youtube-linkedin-oscura.jpg', dark: true },
    ];

    for (const v of variants) {
      await page.setContent(buildHtml({ dark: v.dark, homeDataUrl, methodDataUrl }), {
        waitUntil: 'networkidle',
      });
      await page.evaluate(() => document.fonts.ready);
      const dest = path.join(PATHS.promoOut, v.file);
      await page.screenshot({ path: dest, type: 'jpeg', quality: 94 });
      console.log(`✓ Miniatura generada → ${dest}`);
    }
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
