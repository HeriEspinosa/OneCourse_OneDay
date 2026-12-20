// Reglas de pronunciación (SAY) y lectura de audios clonados con Qwen3-TTS para OneCourse OneDay.
// Conserva las decisiones de oído del usuario y añade términos propios de OneCourse OneDay.
import { spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { PATHS } from "./paths.mjs";

const FFMPEG = process.env.FFMPEG_PATH || "ffmpeg";

/**
 * Transforma un texto de guion al texto exacto que lee Qwen3-TTS.
 * Nota: la pronunciación de «OneCourse OneDay» y «ONE» se valida primero con piloto de oído.
 */
export const DEFAULT_SAY = [
  [/[«»"]/g, ""],
  [/→/g, ", luego "],
  [/ · /g, ", "],
  [/\bOneCourse OneDay\b/g, "One Course One Day"],
  [/\bone-course-one-day\b/gi, "one course one day"],
  [/\bONE Check\b/g, "Uan Check"],
  [/\bMétodo ONE\b/g, "Método Uan"],
  [/\bcertificado ONE\b/g, "certificado Uan"],
  [/\bGitHub\b/g, "Git jub"],
  [/\bO·N·E\b/g, "O, N, E"],
  [/\bIA\b/g, "inteligencia artificial"],
  [/\bAPI REST\b/g, "a pe i rest"],
  [/\bAPI\b/g, "a pe i"],
  [/\bMCP\b/g, "eme ce pe"],
  [/\bSQL\b/g, "ese cu ele"],
  [/\bPostgreSQL\b/g, "Postgres"],
  [/\bHTML\b/g, "hache te eme ele"],
  [/\bCSS\b/g, "ce ese ese"],
  [/\bPWA\b/g, "aplicación instalable"],
  [/\bURL\b/g, "u erre ele"],
  [/\bPNG\b/g, "pe ene ge"],
  [/\bJPG\b/g, "jota pe ge"],
  [/(\d+)\s?%/g, "$1 por ciento"],
  [/…/g, ""],
  [/\s*\/\s*/g, " o "],
  [/\s+([,.;:!?])/g, "$1"],
  [/,([.;:!?])/g, "$1"],
  [/,\s*,/g, ","],
  [/\s{2,}/g, " "],
  [/[,;:\s]+$/, ""],
  // Toda frase cierra con punto para evitar finales cortados.
  [/([^.!?])$/, "$1."],
];

export const speakable = (text, rules = DEFAULT_SAY) =>
  rules.reduce((s, [re, to]) => s.replace(re, to), text).trim();

export const lineKey = (text, rules = DEFAULT_SAY) =>
  crypto.createHash("sha1").update(speakable(text, rules)).digest("hex").slice(0, 16);

export function durationMs(file) {
  const meta = file.replace(/\.[^./\\]+$/, ".json");
  if (fs.existsSync(meta)) return JSON.parse(fs.readFileSync(meta, "utf8")).ms;
  const r = spawnSync(FFMPEG, ["-hide_banner", "-i", file], { encoding: "utf8" });
  const m = /Duration: (\d+):(\d+):(\d+\.\d+)/.exec(r.stderr || "");
  const ms = m ? Math.round(((+m[1] * 60 + +m[2]) * 60 + +m[3]) * 1000) : 0;
  if (ms) fs.writeFileSync(meta, JSON.stringify({ ms }));
  return ms;
}

export function voiceClip(text, { dir = PATHS.voiceClips, rules = DEFAULT_SAY } = {}) {
  const key = lineKey(text, rules);
  const file = path.join(dir, `${key}.wav`);
  if (!fs.existsSync(file)) return null;
  return { key, file, ms: durationMs(file) };
}
