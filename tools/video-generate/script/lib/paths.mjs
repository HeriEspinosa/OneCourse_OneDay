// Rutas de video para OneCourse OneDay: única fuente para el motor (Node).
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
/** Raíz de video-generate: tools/video-generate. */
const ROOT = path.resolve(HERE, '../..');

export const PATHS = Object.freeze({
  root: ROOT,
  appRoot: path.resolve(ROOT, '../..'),
  voice: path.join(ROOT, 'my-voice'),
  voiceClips: process.env.DEMO_VOICE_DIR
    ? path.resolve(process.env.DEMO_VOICE_DIR)
    : path.join(ROOT, 'my-voice', 'qwen3tts'),
  script: path.join(ROOT, 'script'),
  guion: path.join(ROOT, 'script', 'guion', 'guion.json'),
  promoGuion: path.join(ROOT, 'script', 'guion', 'promo-guion.json'),
  videos: process.env.DEMO_OUT_DIR
    ? path.resolve(process.env.DEMO_OUT_DIR)
    : path.join(ROOT, 'videos'),
  promoOut: path.join(ROOT, 'videos', 'promo-social'),
  get meta() {
    return path.join(this.videos, '_meta');
  },
  youtube: path.join(ROOT, 'youtube-content'),
  readme: path.join(ROOT, 'README.md'),
});
