// Renderizador determinista (30 fps exactos) de los spots publicitarios de OneCourse OneDay
// en formato Horizontal 16:9 (1920x1080) y Vertical 9:16 (1080x1920) + mezcla de voz a -19 LUFS.
// Autor: Ing. Heri Espinosa
//
// Uso:
//   node tools/video-generate/script/promo/render-promo.mjs [--only 16x9|9x16] [--no-subs]
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { FFMPEG, narrationMix } from '../lib/mix.mjs';
import { PATHS } from '../lib/paths.mjs';
import { voiceClip } from '../lib/voice.mjs';
import { buildSocialCopies, buildSubtitles, PROMO_CATALOG, PROMO_SCENES } from './promo-script.mjs';

const requireFromWeb = createRequire(path.join(PATHS.appRoot, 'apps', 'web', 'package.json'));
const { chromium } = requireFromWeb('@playwright/test');

const HERE = path.dirname(fileURLToPath(import.meta.url));
const STAGE_URL = pathToFileURL(path.join(HERE, 'stage.html')).href;
const CAPTURES_DIR = path.join(PATHS.promoOut, '_captures');
const FPS = 30;
const BREATH_MS = 450; // respiro natural entre escenas (spot publicitario ágil)
const INTRO_LEAD_MS = 350;
const OUTRO_TAIL_MS = 1600;

function loadCapturesAsDataUrls(variant) {
  const dir = path.join(CAPTURES_DIR, variant);
  if (!fs.existsSync(dir)) {
    throw new Error(`Faltan capturas en ${dir}. Ejecuta primero capture-pages.mjs.`);
  }
  const map = {};
  for (const file of fs.readdirSync(dir)) {
    if (!file.endsWith('.png')) continue;
    const key = file.replace(/\.png$/, '');
    const b64 = fs.readFileSync(path.join(dir, file)).toString('base64');
    map[key] = `data:image/png;base64,${b64}`;
  }
  return map;
}

function buildTimeline() {
  let cursor = INTRO_LEAD_MS;
  const scenes = [];
  const audioClips = [];

  for (let i = 0; i < PROMO_SCENES.length; i++) {
    const sc = PROMO_SCENES[i];
    const clip = voiceClip(sc.text);
    if (!clip) {
      throw new Error(
        `Falta el audio Qwen3-TTS de la escena ${sc.id}. Genera primero la narración con generate.py.`,
      );
    }
    const startMs = i === 0 ? 0 : cursor - Math.round(BREATH_MS / 2);
    const audioStartMs = cursor;
    const audioEndMs = audioStartMs + clip.ms;
    const isLast = i === PROMO_SCENES.length - 1;
    const endMs = isLast ? audioEndMs + OUTRO_TAIL_MS : audioEndMs + Math.round(BREATH_MS / 2);

    scenes.push({
      ...sc,
      startMs,
      endMs,
      durationMs: endMs - startMs,
      audioStartMs,
      audioEndMs,
    });
    audioClips.push({
      id: sc.id,
      at: audioStartMs,
      startMs: audioStartMs,
      endMs: audioEndMs,
      durationMs: clip.ms,
      file: clip.file,
      text: sc.text,
    });
    cursor = audioEndMs + BREATH_MS;
  }

  return {
    totalMs: scenes[scenes.length - 1].endMs,
    scenes,
    audioClips,
  };
}

function runFfmpeg(args, label) {
  return new Promise((resolve, reject) => {
    const proc = spawn(FFMPEG, args, { stdio: ['pipe', 'ignore', 'pipe'] });
    let err = '';
    proc.stderr.on('data', (d) => (err += d));
    proc.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`ffmpeg (${label}) salió con código ${code}:\n${err.slice(-600)}`));
    });
  });
}

async function renderFormat({ name, width, height, vertical, burnSubtitles, timeline, cues }) {
  fs.mkdirSync(PATHS.promoOut, { recursive: true });
  const rawMp4 = path.join(PATHS.promoOut, `_${name}-video.mp4`);
  const finalMp4 = path.join(PATHS.promoOut, `${name}.mp4`);
  const captures = loadCapturesAsDataUrls(vertical ? 'mobile' : 'desktop');
  const totalFrames = Math.ceil((timeline.totalMs / 1000) * FPS);

  console.log(
    `\n▶ Renderizando ${name} (${width}×${height}, ${totalFrames} cuadros, ${(timeline.totalMs / 1000).toFixed(1)} s)…`,
  );

  const browser = await chromium.launch({
    headless: true,
    args: ['--lang=es-ES', '--font-render-hinting=none'],
  });
  const ctx = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: 1,
    locale: 'es-ES',
  });
  const page = await ctx.newPage();
  await page.goto(STAGE_URL, { waitUntil: 'networkidle', timeout: 45000 });
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
  await page.evaluate((cfg) => window.__initPromo(cfg), {
    vertical,
    burnSubtitles,
    totalMs: timeline.totalMs,
    scenes: timeline.scenes,
    catalog: PROMO_CATALOG,
    cues,
    captures,
  });

  // Pipe de cuadros JPEG de alta calidad directamente a ffmpeg para evitar miles de archivos en disco.
  const ff = spawn(
    FFMPEG,
    [
      '-y',
      '-hide_banner',
      '-loglevel',
      'error',
      '-f',
      'image2pipe',
      '-vcodec',
      'mjpeg',
      '-framerate',
      String(FPS),
      '-i',
      'pipe:0',
      '-c:v',
      'libx264',
      '-preset',
      'medium',
      '-crf',
      '18',
      '-pix_fmt',
      'yuv420p',
      '-movflags',
      '+faststart',
      rawMp4,
    ],
    { stdio: ['pipe', 'ignore', 'pipe'] },
  );

  let ffErr = '';
  ff.stderr.on('data', (d) => (ffErr += d));
  const ffDone = new Promise((resolve, reject) => {
    ff.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`ffmpeg encode ${name} falló (${code}): ${ffErr.slice(-500)}`));
    });
  });

  const t0 = Date.now();
  const cdp = await ctx.newCDPSession(page);
  for (let frame = 0; frame < totalFrames; frame++) {
    const ms = Math.round((frame / FPS) * 1000);
    await page.evaluate((t) => window.__setTime(t), ms);
    const { data } = await cdp.send('Page.captureScreenshot', {
      format: 'jpeg',
      quality: 94,
    });
    const buf = Buffer.from(data, 'base64');
    if (!ff.stdin.write(buf)) {
      await new Promise((r) => ff.stdin.once('drain', r));
    }
    if ((frame + 1) % 300 === 0 || frame === totalFrames - 1) {
      const pct = (((frame + 1) / totalFrames) * 100).toFixed(0);
      const elapsed = ((Date.now() - t0) / 1000).toFixed(0);
      console.log(`  [${name}] ${frame + 1}/${totalFrames} (${pct} %) · ${elapsed} s`);
    }
  }
  ff.stdin.end();
  await ffDone;
  await browser.close();

  console.log(`  [${name}] Mezclando narración clonada a -19 LUFS…`);
  const { inputs, graph } = await narrationMix(rawMp4, timeline.audioClips);
  await runFfmpeg(
    [
      '-y',
      '-hide_banner',
      '-loglevel',
      'error',
      '-i',
      rawMp4,
      ...inputs,
      '-filter_complex',
      graph,
      '-map',
      '0:v:0',
      '-map',
      '[aout]',
      '-c:v',
      'copy',
      '-c:a',
      'aac',
      '-b:a',
      '192k',
      '-ar',
      '48000',
      '-shortest',
      '-movflags',
      '+faststart',
      finalMp4,
    ],
    `mix-${name}`,
  );
  fs.unlinkSync(rawMp4);
  console.log(`  ✓ Listo → ${finalMp4}`);
  return finalMp4;
}

async function main() {
  const args = process.argv.slice(2);
  const onlyIdx = args.indexOf('--only');
  const only = onlyIdx !== -1 ? args[onlyIdx + 1] : null;
  const burnSubtitles = !args.includes('--no-subs');

  const timeline = buildTimeline();
  const subs16 = buildSubtitles(timeline.audioClips, 40);
  const subs9 = buildSubtitles(timeline.audioClips, 28);

  fs.mkdirSync(PATHS.promoOut, { recursive: true });
  fs.writeFileSync(path.join(PATHS.promoOut, 'subtitulos-16x9.es.srt'), subs16.srt, 'utf8');
  fs.writeFileSync(path.join(PATHS.promoOut, 'subtitulos-9x16.es.srt'), subs9.srt, 'utf8');
  fs.writeFileSync(path.join(PATHS.promoOut, 'copys-redes.md'), buildSocialCopies(), 'utf8');
  fs.writeFileSync(
    path.join(PATHS.promoOut, 'timeline.json'),
    JSON.stringify(
      {
        totalMs: timeline.totalMs,
        totalSeconds: Number((timeline.totalMs / 1000).toFixed(2)),
        scenes: timeline.scenes.map(({ id, startMs, endMs, durationMs, text }) => ({
          id,
          startMs,
          endMs,
          durationMs,
          text,
        })),
      },
      null,
      2,
    ),
    'utf8',
  );

  if (!only || only === '16x9') {
    await renderFormat({
      name: 'onecourse-oneday-promo-16x9',
      width: 1920,
      height: 1080,
      vertical: false,
      burnSubtitles,
      timeline,
      cues: subs16.cues,
    });
  }
  if (!only || only === '9x16') {
    await renderFormat({
      name: 'onecourse-oneday-promo-9x16',
      width: 1080,
      height: 1920,
      vertical: true,
      burnSubtitles,
      timeline,
      cues: subs9.cues,
    });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
