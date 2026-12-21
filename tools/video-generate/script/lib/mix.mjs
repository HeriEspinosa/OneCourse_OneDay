// Mezcla de narración con ganancia fija a -19 LUFS y limitador suave (sin compresor).
import { spawn } from 'node:child_process';

export const FFMPEG = process.env.FFMPEG_PATH || 'ffmpeg';
export const TARGET_LUFS = -19;

/** Grafo que coloca cada frase en su instante (`at`, ms). La entrada 0 es el video. */
export const voiceGraph = (clips) => {
  const parts = clips.map(
    (c, i) => `[${i + 1}:a]aresample=48000:filter_size=64,adelay=${c.at}|${c.at}[a${i}]`,
  );
  return `${parts.join(';')};${clips.map((_, i) => `[a${i}]`).join('')}amix=inputs=${clips.length}:normalize=0,highpass=f=70`;
};

/** Sonoridad integrada (LUFS) de un grafo de audio. */
export const measureLoudness = (inputs, graph) =>
  new Promise((res, rej) => {
    const p = spawn(
      FFMPEG,
      [
        '-hide_banner',
        '-nostats',
        ...inputs,
        '-filter_complex',
        `${graph},loudnorm=print_format=json[m]`,
        '-map',
        '[m]',
        '-f',
        'null',
        '-',
      ],
      { stdio: ['ignore', 'ignore', 'pipe'] },
    );
    let err = '';
    p.stderr.on('data', (d) => (err += d));
    p.on('close', () => {
      const m = /"input_i"\s*:\s*"(-?[\d.]+)"/.exec(err);
      if (m) res(Number(m[1]));
      else rej(new Error('no se pudo medir la sonoridad: ' + err.slice(-300)));
    });
  });

/** Grafo final [aout]: la voz con la ganancia hasta -19 LUFS y limitador suave. */
export const mixGraph = (voice, gainDb) =>
  `${voice},volume=${gainDb.toFixed(2)}dB,alimiter=limit=0.79:attack=5:release=80:level=false,apad[aout]`;

/** Entradas de ffmpeg y grafo [aout] listos para mezclar las frases sobre `videoFile`. */
export async function narrationMix(videoFile, clips) {
  const inputs = clips.flatMap((c) => ['-i', c.file]);
  const voice = voiceGraph(clips);
  const gain = TARGET_LUFS - (await measureLoudness(['-i', videoFile, ...inputs], voice));
  return { inputs, graph: mixGraph(voice, gain) };
}
