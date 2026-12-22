import { BRAND, type Locale } from '@one/core';

/**
 * Textos legales. Describen lo que la plataforma hace de verdad (revisar si cambia el producto).
 * BORRADOR TÉCNICO: debe revisarlo una persona con asesoría legal del país donde opere el negocio.
 */

export interface LegalSection {
  title: string;
  body: string[];
}

export interface LegalDocument {
  title: string;
  lead: string;
  sections: LegalSection[];
}

const L = BRAND.legal;

export function privacyPolicy(locale: Locale): LegalDocument {
  const jurisdiction = L.jurisdiction[locale];
  if (locale === 'en') {
    return {
      title: 'Privacy policy',
      lead: `What ${BRAND.name} stores about you, why, for how long and how to take it with you or delete it.`,
      sections: [
        {
          title: 'Who is responsible',
          body: [
            `${L.controller} is responsible for your data (“we”). Contact: ${L.contactEmail}.${jurisdiction ? ` Applicable law: ${jurisdiction}.` : ''}`,
          ],
        },
        {
          title: 'What we collect',
          body: [
            'Account: your email address and, if you sign in with Google or GitHub, your name and profile picture. We never receive your passwords.',
            'Learning: courses you start, practice attempts, scores, the code or answers you submit to be graded, and your ONE-day streak.',
            'Practice integrity signals: time spent on a practice, number of pastes and of times you leave the tab. They are used to detect automated answers, not to grade you, and they never leave the platform.',
            'Security: the IP address and browser of your sessions, and IP-based rate limits to prevent abuse.',
            'Public pages can be read without an account. We measure visits and loading speed anonymously and without cookies (Vercel Web Analytics and Speed Insights): they do not identify anyone.',
          ],
        },
        {
          title: 'Why',
          body: [
            'To provide the service you sign up for (your account, progress and graded practices), to keep it secure and to prevent cheating and abuse. We do not sell your data, show ads or build advertising profiles.',
          ],
        },
        {
          title: 'Cookies',
          body: [
            'Only the ones needed to work: your session (httpOnly), a short session cache, an indicator that you are signed in (no personal data), your language and your theme. No advertising or third-party tracking cookies, so no consent banner is needed.',
          ],
        },
        {
          title: 'Providers that process data for us',
          body: [
            'Vercel (hosting and isolated code execution), Neon (database), Resend (sign-in emails), Upstash (abuse limits), MCLog (technical error logs: page, browser and failure details, no personal data), Cloudflare (files and videos for courses) and, only if you use them, Google or GitHub to sign in. Some are in the United States; transfers rely on their standard contractual clauses.',
          ],
        },
        {
          title: 'How long',
          body: [
            'As long as your account exists. Sessions expire after 5 days without using the platform. When you delete your account, your progress, attempts and streak are deleted immediately.',
          ],
        },
        {
          title: 'Your rights',
          body: [
            'Download all your data or delete your account at any time from “My learning”. To correct data or ask anything else, write to ' +
              L.contactEmail +
              '. You can also complain to your data protection authority.',
          ],
        },
      ],
    };
  }
  return {
    title: 'Política de privacidad',
    lead: `Qué guarda ${BRAND.name} sobre ti, para qué, durante cuánto tiempo y cómo llevártelo o borrarlo.`,
    sections: [
      {
        title: 'Responsable',
        body: [
          `${L.controller} es responsable de tus datos («nosotros»). Contacto: ${L.contactEmail}.${jurisdiction ? ` Ley aplicable: ${jurisdiction}.` : ''}`,
        ],
      },
      {
        title: 'Qué recogemos',
        body: [
          'Cuenta: tu correo y, si entras con Google o GitHub, tu nombre y foto de perfil. Nunca recibimos tus contraseñas.',
          'Aprendizaje: cursos que empiezas, intentos de práctica, puntuaciones, el código o las respuestas que envías para calificar y tu racha de días ONE.',
          'Señales de integridad de las prácticas: tiempo dedicado, número de pegados y de veces que sales de la pestaña. Sirven para detectar respuestas automatizadas, no para calificarte, y nunca salen de la plataforma.',
          'Seguridad: la IP y el navegador de tus sesiones, y límites de uso por IP para evitar abusos.',
          'Las páginas públicas se leen sin cuenta. Medimos visitas y velocidad de carga de forma anónima y sin cookies (Vercel Web Analytics y Speed Insights): no identifican a nadie.',
        ],
      },
      {
        title: 'Para qué',
        body: [
          'Para darte el servicio que pides al registrarte (tu cuenta, tu progreso y tus prácticas calificadas), mantenerlo seguro y evitar trampas y abusos. No vendemos tus datos, no mostramos publicidad ni creamos perfiles publicitarios.',
        ],
      },
      {
        title: 'Cookies',
        body: [
          'Solo las necesarias para funcionar: tu sesión (httpOnly), una caché corta de la sesión, un indicador de que has entrado (sin datos personales), tu idioma y tu tema. Sin cookies publicitarias ni de seguimiento de terceros, por eso no hace falta un aviso de consentimiento.',
        ],
      },
      {
        title: 'Proveedores que tratan datos por nosotros',
        body: [
          'Vercel (alojamiento y ejecución aislada de código), Neon (base de datos), Resend (correos para entrar), Upstash (límites anti-abuso), MCLog (registro técnico de errores: ruta, navegador y detalle del fallo, sin datos personales), Cloudflare (archivos y videos de los cursos) y, solo si los usas, Google o GitHub para entrar. Algunos están en Estados Unidos; las transferencias se amparan en sus cláusulas contractuales tipo.',
        ],
      },
      {
        title: 'Cuánto tiempo',
        body: [
          'Mientras exista tu cuenta. Las sesiones caducan tras 5 días sin usar la plataforma. Al borrar tu cuenta se eliminan al momento tu progreso, tus intentos y tu racha.',
        ],
      },
      {
        title: 'Tus derechos',
        body: [
          'Descarga todos tus datos o borra tu cuenta cuando quieras desde «Mi aprendizaje». Para rectificar datos o cualquier otra consulta, escribe a ' +
            L.contactEmail +
            '. También puedes reclamar ante la autoridad de protección de datos de tu país.',
        ],
      },
    ],
  };
}

export function termsOfUse(locale: Locale): LegalDocument {
  const jurisdiction = L.jurisdiction[locale];
  if (locale === 'en') {
    return {
      title: 'Terms of use',
      lead: `The rules for using ${BRAND.name}, its API and its MCP server.`,
      sections: [
        {
          title: 'The service',
          body: [
            'Short, hands-on courses following the ONE Method. The content is free to read; an account is needed to practice and save progress. We may change or discontinue courses.',
          ],
        },
        {
          title: 'Your account',
          body: [
            'You are responsible for what happens with your account. Use a real email: it is how you sign in.',
          ],
        },
        {
          title: 'Fair use',
          body: [
            'Practices measure what you can do: do not automate them, share answers or try to obtain them from the platform. Do not use the code runner for anything other than solving the exercise (mining, attacks, network access). Do not overload the service or bypass its limits. We may suspend accounts that break these rules.',
          ],
        },
        {
          title: 'Your code and answers',
          body: ['They remain yours. You allow us to store and run them to grade your practice.'],
        },
        {
          title: 'Content and API',
          body: [
            `Courses, texts and exercises belong to ${L.controller} or their authors. Companies and apps may distribute them through the API, MCP or embeds with an API key, under the agreed limits and citing the source.`,
          ],
        },
        {
          title: 'Liability',
          body: [
            'The platform is provided as is. We work to keep it available and correct, but we do not guarantee it will be error-free. Completing a course does not grant an official qualification.',
          ],
        },
        {
          title: 'Changes and contact',
          body: [
            `We will announce relevant changes on this page. Questions: ${L.contactEmail}.${jurisdiction ? ` Governing law: ${jurisdiction}.` : ''}`,
          ],
        },
      ],
    };
  }
  return {
    title: 'Términos de uso',
    lead: `Las reglas para usar ${BRAND.name}, su API y su servidor MCP.`,
    sections: [
      {
        title: 'El servicio',
        body: [
          'Cursos cortos y prácticos con el Método ONE. El contenido se puede leer libremente; para practicar y guardar tu progreso necesitas una cuenta. Podemos cambiar o retirar cursos.',
        ],
      },
      {
        title: 'Tu cuenta',
        body: [
          'Eres responsable de lo que se haga con tu cuenta. Usa un correo real: es tu forma de entrar.',
        ],
      },
      {
        title: 'Uso justo',
        body: [
          'Las prácticas miden lo que sabes hacer: no las automatices, no compartas respuestas ni intentes obtenerlas de la plataforma. No uses el ejecutor de código para nada distinto a resolver el ejercicio (minería, ataques, acceso a la red). No sobrecargues el servicio ni eludas sus límites. Podemos suspender cuentas que incumplan estas reglas.',
        ],
      },
      {
        title: 'Tu código y tus respuestas',
        body: [
          'Siguen siendo tuyos. Nos permites guardarlos y ejecutarlos para calificar tu práctica.',
        ],
      },
      {
        title: 'Contenido y API',
        body: [
          `Los cursos, textos y ejercicios pertenecen a ${L.controller} o a sus autores. Empresas y apps pueden distribuirlos mediante la API, el MCP o los embeds con una clave de API, dentro de los límites acordados y citando la fuente.`,
        ],
      },
      {
        title: 'Responsabilidad',
        body: [
          'La plataforma se ofrece tal cual. Trabajamos para que esté disponible y sea correcta, pero no garantizamos que no tenga errores. Completar un curso no otorga una titulación oficial.',
        ],
      },
      {
        title: 'Cambios y contacto',
        body: [
          `Avisaremos en esta página de los cambios relevantes. Consultas: ${L.contactEmail}.${jurisdiction ? ` Ley aplicable: ${jurisdiction}.` : ''}`,
        ],
      },
    ],
  };
}
