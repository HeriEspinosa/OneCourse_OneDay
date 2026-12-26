// Guion y metadatos del video publicitario para redes sociales de OneCourse OneDay.
// Autor: Ing. Heri Espinosa
//
// Uso:
//   node tools/video-generate/script/promo/promo-script.mjs export   -> genera promo-guion.json
//   node tools/video-generate/script/promo/promo-script.mjs social   -> genera copys-redes.md
import fs from 'node:fs';
import path from 'node:path';
import { PATHS } from '../lib/paths.mjs';
import { DEFAULT_SAY, lineKey, speakable } from '../lib/voice.mjs';

export const PROMO_BRAND = Object.freeze({
  name: 'OneCourse OneDay',
  tagline: 'Un concepto. Una práctica. Un día.',
  siteUrl: 'https://one-course-one-day.vercel.app/es',
  siteDisplay: 'one-course-one-day.vercel.app/es',
  githubUrl: 'https://github.com/HeriEspinosa/OneCourse_OneDay',
  githubDisplay: 'github.com/HeriEspinosa/OneCourse_OneDay',
  supportUrl: 'https://one-course-one-day.vercel.app/es/apoyar',
  contactEmail: 'hola@onecourseoneday.com',
  author: 'Ing. Heri Espinosa',
});

/**
 * Cifras del catálogo: única fuente para el video, la miniatura y los copys.
 * Al ampliar `content/` se cambian aquí y, con letra, en la narración de la escena
 * `06-catalogo-rutas` (cambiar ese texto obliga a generar su audio de nuevo).
 */
export const PROMO_CATALOG = Object.freeze({
  courses: 72,
  paths: 43,
  specializations: 23,
  branches: 5,
});

/**
 * 10 escenas del spot publicitario (~85 s).
 * ~40 % dedicado al Método ONE (leyes, ciclo O·N·E, ejecución real y ONE Check).
 * Todas las frases terminan en punto para respetar la entonación natural de Qwen3-TTS.
 */
export const PROMO_SCENES = [
  {
    id: '01-gancho',
    kicker: 'LA REALIDAD AL APRENDER',
    headline: 'Aprender no es ver horas de video.',
    subheadline: 'Es poder hacer algo que ayer no podías hacer.',
    type: 'hook',
    capture: 'home',
    text: '¿Cuántos cursos empezaste y nunca terminaste? Aprender no es ver horas de video. Aprender es poder hacer algo que ayer no podías hacer.',
  },
  {
    id: '02-presentacion',
    kicker: 'PROYECTO ABIERTO · 100 % GRATIS',
    headline: 'OneCourse OneDay',
    subheadline: 'Hecho para ayudarte a aprender de verdad.',
    type: 'hero-web',
    capture: 'home',
    urlBar: 'https://one-course-one-day.vercel.app/es',
    badge: '100 % GRATIS · SIN ANUNCIOS',
    text: 'Por eso creé OneCourse OneDay, un proyecto abierto y cien por ciento gratuito pensado para ayudarte a aprender de verdad.',
  },
  {
    id: '03-metodo-one-leyes',
    kicker: 'NUEVA METODOLOGÍA PROPIA',
    headline: 'El Método ONE',
    subheadline: 'Un concepto. Una práctica. Un día.',
    type: 'method-laws',
    capture: 'method',
    urlBar: 'https://one-course-one-day.vercel.app/es/metodo-one',
    text: 'Su corazón es una metodología nueva que diseñé desde cero: el Método ONE. Se sostiene sobre tres leyes claras. Un concepto por unidad, sin relleno. Una práctica obligatoria en cada concepto. Y un día para terminar cada curso completo.',
  },
  {
    id: '04-ciclo-one',
    kicker: 'CADA CONCEPTO · SIN EXCEPCIONES',
    headline: 'El ciclo O·N·E',
    subheadline: 'Objetivo · Noción · Ejecución verificada',
    type: 'one-cycle',
    capture: 'concept',
    urlBar: 'https://one-course-one-day.vercel.app/es/cursos/sql-esencial/select-y-where',
    text: 'Cada concepto sigue siempre el mismo ciclo: O, N, E. Objetivo verificable con un verbo de acción. Noción mínima, directa al punto. Y Ejecución real, calificada en el servidor, donde cada intento cambia para que domines el tema sin trampas.',
  },
  {
    id: '05-practicas-y-check',
    kicker: 'PRÁCTICA ANTI-TRAMPA + ONE CHECK',
    headline: 'Código, SQL, HTML y simulaciones.',
    subheadline: 'Calificado en el servidor con tests ocultos.',
    type: 'practices',
    capture: 'course-sql',
    urlBar: 'https://one-course-one-day.vercel.app/es/cursos/sql-esencial',
    text: 'Aquí escribes código en JavaScript, TypeScript o Python, ejecutas consultas reales en PostgreSQL, construyes interfaces en HTML y CSS, o resuelves simulaciones y retos dinámicos. Además, el sistema ONE Check garantiza que ningún curso se publique si no cumple el método.',
  },
  {
    id: '06-catalogo-rutas',
    kicker: 'CATÁLOGO BILINGÜE ES · EN',
    headline: `${PROMO_CATALOG.courses} cursos · ${PROMO_CATALOG.paths} rutas · ${PROMO_CATALOG.specializations} especializaciones`,
    subheadline: 'Un curso por día hacia una profesión real.',
    type: 'catalog',
    capture: 'paths',
    secondaryCapture: 'courses',
    urlBar: 'https://one-course-one-day.vercel.app/es/rutas',
    text: 'Hoy ya tienes setenta y dos cursos bilingües en español e inglés, organizados en cinco ramas, cuarenta y tres rutas de un curso por día y veintitrés especializaciones profesionales: tecnología, inteligencia artificial, datos, diseño, producto, negocios y liderazgo.',
  },
  {
    id: '07-certificacion-one',
    kicker: 'CERTIFICACIÓN BASADA EN EVIDENCIA',
    headline: 'Certificados ONE verificables',
    subheadline: 'Dominio ≥ 85 % · Ritmo ONE · Repaso a 7 días',
    type: 'certificates',
    capture: 'certificates',
    urlBar: 'https://one-course-one-day.vercel.app/es/certificados',
    text: 'Cuando demuestras dominio real con ochenta y cinco por ciento o más y constancia en días distintos, ganas un certificado ONE verificable públicamente, listo para tu portafolio y para añadir a LinkedIn. Las especializaciones incluso validan tu retención días después.',
  },
  {
    id: '08-ecosistema',
    kicker: 'MÁS QUE UNA WEB DE CURSOS',
    headline: 'Equipos, Offline, Studio, API y MCP',
    subheadline: 'Abierto a personas, empresas y agentes de IA.',
    type: 'ecosystem',
    capture: 'developers',
    secondaryCapture: 'specializations',
    urlBar: 'https://one-course-one-day.vercel.app/es/desarrolladores',
    text: 'También incluye espacios gratuitos para equipos, lectura sin conexión, un Studio editorial para crear cursos, API REST abierta y servidor MCP para conectar agentes de inteligencia artificial.',
  },
  {
    id: '09-apoyar-patrocinadores',
    kicker: '100 % GRATIS PARA SIEMPRE',
    headline: 'Apoya o sé patrocinador',
    subheadline: 'Sin anuncios, sin paywalls, sostenido por la comunidad.',
    type: 'support',
    capture: 'donate',
    urlBar: 'https://one-course-one-day.vercel.app/es/apoyar',
    text: 'Todo es cien por ciento gratuito, sin anuncios ni muros de pago. Si este proyecto te aporta valor, puedes apoyarlo con una donación voluntaria en la página o sumarte como patrocinador para ayudarnos a sostener los servidores y crear nuevos cursos.',
  },
  {
    id: '10-cierre-cta',
    kicker: 'EMPIEZA HOY · TERMÍNALO HOY',
    headline: 'Un concepto. Una práctica. Un día.',
    subheadline: 'OneCourse OneDay · Proyecto abierto en GitHub',
    type: 'outro',
    capture: 'home',
    text: 'Empieza hoy mismo en one-course-one-day punto vercel punto app, explora el código en GitHub y aprende un curso en un día.',
  },
];

/** Construye el JSON compatible con qwen3tts/generate.py. */
export function buildPromoGuion(rules = DEFAULT_SAY) {
  return [
    {
      id: 'promo-social-onecourse-oneday',
      title: 'Spot publicitario — OneCourse OneDay y el Método ONE',
      lines: PROMO_SCENES.map((scene) => ({
        id: scene.id,
        kind: 'say',
        text: scene.text,
        say: speakable(scene.text, rules),
        key: lineKey(scene.text, rules),
      })),
    },
  ];
}

/**
 * Divide una frase en bloques de subtítulo con líneas <= 42 caracteres (regla YouTube / redes).
 * Devuelve bloques con peso proporcional al número de caracteres para repartir el tiempo real del audio.
 */
export function splitSubtitleCues(text, maxLineChars = 38) {
  const sentences = text
    .split(/(?<=[.?!])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const blocks = [];
  for (const sentence of sentences) {
    const words = sentence.split(/\s+/);
    let current = [];
    for (const w of words) {
      const candidate = [...current, w].join(' ');
      if (canFitInTwoLines(candidate, maxLineChars) && current.length < 13) {
        current.push(w);
      } else {
        if (current.length) blocks.push(current.join(' '));
        current = [w];
      }
    }
    if (current.length) blocks.push(current.join(' '));
  }

  return blocks.map((block) => formatTwoLines(block, maxLineChars));
}

function findBalancedSplit(text, maxLineChars) {
  if (text.length <= maxLineChars) return { fits: true, formatted: text };
  const words = text.split(/\s+/);
  let bestSplit = -1;
  let bestScore = Infinity;
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(' ');
    const b = words.slice(i).join(' ');
    if (a.length <= maxLineChars && b.length <= maxLineChars) {
      const score = Math.abs(a.length - b.length);
      if (score < bestScore) {
        bestScore = score;
        bestSplit = i;
      }
    }
  }
  if (bestSplit !== -1) {
    return {
      fits: true,
      formatted: `${words.slice(0, bestSplit).join(' ')}\n${words.slice(bestSplit).join(' ')}`,
    };
  }
  const mid = Math.ceil(words.length / 2);
  return {
    fits: false,
    formatted: `${words.slice(0, mid).join(' ')}\n${words.slice(mid).join(' ')}`,
  };
}

function canFitInTwoLines(text, maxLineChars) {
  return findBalancedSplit(text, maxLineChars).fits;
}

function formatTwoLines(text, maxLineChars) {
  return findBalancedSplit(text, maxLineChars).formatted;
}

function fmtSrtTime(ms) {
  const clamped = Math.max(0, Math.round(ms));
  const h = Math.floor(clamped / 3600000);
  const m = Math.floor((clamped % 3600000) / 60000);
  const s = Math.floor((clamped % 60000) / 1000);
  const rem = clamped % 1000;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')},${String(rem).padStart(3, '0')}`;
}

/** Genera el archivo .srt y la lista de cues (ms) para renderizar subtítulos quemados sincronizados. */
export function buildSubtitles(timelineClips, maxLineChars = 38) {
  const cues = [];
  for (const clip of timelineClips) {
    const parts = splitSubtitleCues(clip.text, maxLineChars);
    const totalChars = parts.reduce((acc, p) => acc + p.replace(/\s+/g, '').length, 0) || 1;
    let cursor = clip.startMs;
    for (let i = 0; i < parts.length; i++) {
      const weight = parts[i].replace(/\s+/g, '').length / totalChars;
      const dur =
        i === parts.length - 1 ? clip.endMs - cursor : Math.round(clip.durationMs * weight);
      cues.push({
        startMs: cursor,
        endMs: cursor + dur,
        text: parts[i],
      });
      cursor += dur;
    }
  }
  const srt =
    cues
      .map(
        (c, idx) => `${idx + 1}\n${fmtSrtTime(c.startMs)} --> ${fmtSrtTime(c.endMs)}\n${c.text}\n`,
      )
      .join('\n') + '\n';
  return { cues, srt };
}

/** Genera copys listos para publicar en LinkedIn, Instagram/TikTok/Shorts, X y Facebook. */
export function buildSocialCopies() {
  return `# Copys listos para redes sociales — OneCourse OneDay

Autor: **${PROMO_BRAND.author}**  
Web: ${PROMO_BRAND.siteUrl}  
GitHub: ${PROMO_BRAND.githubUrl}  
Donaciones y patrocinadores: ${PROMO_BRAND.supportUrl}

---

## 1. LinkedIn (usar video 16:9)

¿Cuántos cursos de 40 horas empezaste y dejaste a medias?

Aprender no es consumir contenido. Aprender es poder hacer algo que ayer no podías hacer.

Por eso diseñé una nueva metodología de aprendizaje desde cero —el **Método ONE**— y construí sobre ella **OneCourse OneDay**, una plataforma abierta y **100 % gratuita** para ayudar a cualquier persona a aprender de verdad:

- **Un concepto:** cada unidad enseña una sola idea, sin relleno.
- **Una práctica:** ningún concepto termina sin ejecución real (código JS/TS/Python, consultas reales en PostgreSQL, HTML/CSS con vista previa, quizzes dinámicos y simulaciones calificadas en el servidor con tests ocultos).
- **Un día:** cada curso se completa en una sola jornada.

Cada concepto sigue el ciclo **O·N·E** (**O**bjetivo verificable · **N**oción mínima · **E**jecución real) y pasa por el validador automático **ONE Check** antes de publicarse.

Qué ya puedes usar gratis hoy mismo:
- ${PROMO_CATALOG.courses} cursos bilingües (ES / EN) en 5 ramas: Tecnología, IA, Datos, Diseño, Producto, Negocios y Liderazgo
- ${PROMO_CATALOG.paths} rutas de un curso por día y ${PROMO_CATALOG.specializations} especializaciones
- Certificados ONE verificables basados en evidencia (≥ 85 %, constancia en días distintos y repaso espaciado a 7 días) listos para tu portafolio y LinkedIn
- Espacios gratuitos para equipos, lectura sin conexión (PWA), Studio editorial, API REST v1 y servidor MCP para agentes de IA

Todo es 100 % gratis, sin anuncios ni muros de pago. Si te aporta valor, puedes apoyar el proyecto con una donación voluntaria o sumarte como patrocinador para ayudarnos a sostener los servidores y crear nuevos cursos.

Pruébalo hoy: ${PROMO_BRAND.siteUrl}  
Código en GitHub: ${PROMO_BRAND.githubUrl}  
Apoyar / Patrocinadores: ${PROMO_BRAND.supportUrl}

#MetodoONE #OneCourseOneDay #EducacionGratuita #AprenderPracticando #DesarrolloWeb #InteligenciaArtificial #OpenSource #EdTech

---

## 2. Instagram Reels / TikTok / YouTube Shorts (usar video 9:16)

¿Cuántos cursos empezaste y nunca terminaste?

Creé **OneCourse OneDay** y una nueva metodología llamada **Método ONE**:
1️⃣ Un concepto sin relleno
2️⃣ Una práctica real obligatoria (código, PostgreSQL, HTML/CSS y simulaciones calificadas en servidor)
3️⃣ Un curso completo en un solo día

${PROMO_CATALOG.courses} cursos bilingües, ${PROMO_CATALOG.paths} rutas, ${PROMO_CATALOG.specializations} especializaciones, certificados verificables para LinkedIn, equipos gratis, API y MCP… y todo **100 % GRATIS**, sin anuncios ni muros de pago.

Si te ayuda a aprender, compártelo, explora el repo en GitHub o apóyanos con una donación / patrocinio para mantener los servidores en línea y crear más cursos.

🔗 Web: ${PROMO_BRAND.siteUrl}
💻 GitHub: ${PROMO_BRAND.githubUrl}
❤️ Donar o patrocinar: ${PROMO_BRAND.supportUrl}

#MetodoONE #OneCourseOneDay #Programacion #AprenderGratis #Tech #IA #SQL #OpenSource

---

## 3. X / Twitter (usar video 16:9)

Aprender no es ver 40 horas de video. Es poder hacer algo que ayer no podías hacer.

Creé el **Método ONE** (Un concepto · Una práctica · Un día) y lancé **OneCourse OneDay**: ${PROMO_CATALOG.courses} cursos bilingües con código real, PostgreSQL, HTML/CSS, certificados verificables, API y MCP.

100 % gratis y en GitHub. También puedes donar o ser patrocinador para sostener el proyecto:
🌐 ${PROMO_BRAND.siteUrl}
💻 ${PROMO_BRAND.githubUrl}
❤️ ${PROMO_BRAND.supportUrl}
`;
}

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/')}`) {
  const cmd = process.argv[2] || 'export';
  if (cmd === 'export') {
    fs.mkdirSync(path.dirname(PATHS.promoGuion), { recursive: true });
    const guion = buildPromoGuion();
    fs.writeFileSync(PATHS.promoGuion, JSON.stringify(guion, null, 2), 'utf8');
    console.log(`Guion exportado → ${PATHS.promoGuion} (${guion[0].lines.length} escenas)`);
  } else if (cmd === 'social') {
    fs.mkdirSync(PATHS.promoOut, { recursive: true });
    const dest = path.join(PATHS.promoOut, 'copys-redes.md');
    fs.writeFileSync(dest, buildSocialCopies(), 'utf8');
    console.log(`Copys exportados → ${dest}`);
  }
}
