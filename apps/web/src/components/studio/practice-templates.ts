/** Plantillas de práctica (E) listas para editar. Formato: settings + shared + contenido por idioma. */
export const PRACTICE_TEMPLATES = {
  QUIZ: `type: QUIZ
settings:
  passThreshold: 0.8      # dominio necesario
  maxAttemptsPerDay: 5
  cooldownSec: 30
content:
  es:
    title: Pon a prueba el concepto
    itemsPerAttempt: 3      # se eligen al azar del banco en cada intento
    items:
      - id: p1
        kind: single
        prompt: ¿Cuál es la respuesta correcta?
        options:
          - { text: Opción correcta, correct: true }
          - { text: Distractor creíble }
          - { text: Otro distractor }
        explanation: Por qué esta es la respuesta.
      - id: p2
        kind: numeric
        prompt: 'Si tienes {a} cajas con {b} piezas, ¿cuántas piezas hay?'
        vars:
          a: { min: 3, max: 12 }
          b: { min: 4, max: 20 }
        answer: a * b
        tolerance: 0
      - id: p3
        kind: truefalse
        prompt: Una afirmación sobre el concepto.
        answer: true
  en:
    title: Test the concept
    itemsPerAttempt: 3
    items:
      - id: p1
        kind: single
        prompt: Which is the right answer?
        options:
          - { text: Right option, correct: true }
          - { text: Plausible distractor }
          - { text: Another distractor }
        explanation: Why this is the answer.
      - id: p2
        kind: numeric
        prompt: 'If you have {a} boxes with {b} pieces each, how many pieces are there?'
        vars:
          a: { min: 3, max: 12 }
          b: { min: 4, max: 20 }
        answer: a * b
        tolerance: 0
      - id: p3
        kind: truefalse
        prompt: A statement about the concept.
        answer: true
`,
  CODE: `type: CODE
settings:
  strictMode: false        # true = sin pegar código y tiempo mínimo
shared:
  language: javascript     # javascript | typescript | python
  entry: solve
  starter: |
    function solve(input) {
      // tu código
    }
  visibleTests:
    - { name: 'Ejemplo', args: [2], expected: 4 }
  hidden:
    count: 8               # casos aleatorios por intento
    args:
      - { type: int, min: -100, max: 100 }
    edgeCases:
      - args: [0]
    reference: |
      function solve(input) {
        return input * 2;
      }
content:
  es:
    title: Resuelve el reto
    instructions: Escribe \`solve(input)\` que devuelva el doble de \`input\`.
  en:
    title: Solve the challenge
    instructions: Write \`solve(input)\` that returns twice \`input\`.
`,
  SQL: `type: CODE
shared:
  language: sql
  sql:
    orderMatters: true     # false = el orden de las filas no cuenta
    schema: |
      CREATE TABLE pedidos (id int PRIMARY KEY, cliente text NOT NULL, total numeric(10,2) NOT NULL);
  starter: |
    SELECT
  visibleTests:
    - name: Ejemplo
      data:
        pedidos:
          - { id: 1, cliente: Ana, total: 120 }
          - { id: 2, cliente: Luis, total: 80 }
      expected:
        - [1, Ana, 120]
  hidden:
    count: 6               # datasets aleatorios por intento
    data:
      type: object
      fields:
        pedidos:
          type: array
          minLength: 3
          maxLength: 12
          of:
            type: object
            fields:
              id: { type: index }
              cliente: { type: pick, values: [Ana, Luis, Marta, Diego] }
              total: { type: float, min: 10, max: 500, decimals: 2 }
    reference: |
      SELECT id, cliente, total FROM pedidos WHERE total > 100 ORDER BY total DESC, id
content:
  es:
    title: Tu consulta
    instructions: Lista los pedidos de más de 100 (id, cliente, total), del mayor al menor total.
`,
  HTML: `type: CODE
shared:
  language: html
  starter: |
    <!doctype html>
    <html>
    <head>
      <style>
      </style>
    </head>
    <body>
    </body>
    </html>
  hidden:
    reference: |
      <!doctype html>
      <html lang="es">
      <head>
        <style>
          nav ul { display: flex; gap: 1rem; }
        </style>
      </head>
      <body>
        <header><nav><ul><li><a href="/">Inicio</a></li><li><a href="/blog">Blog</a></li></ul></nav></header>
        <main><h1>Hola</h1></main>
      </body>
      </html>
content:
  es:
    title: Tu página
    instructions: |
      Crea una cabecera con un menú de navegación de **dos enlaces** en fila (usa flexbox en \`nav ul\`)
      y un \`<main>\` con un único título \`<h1>\`. Declara el idioma del documento.
    html:
      checks:              # visibles: el estudiante las ve cumplirse mientras escribe
        - name: Hay un <nav> dentro de <header>
          selector: header nav
        - name: El menú tiene dos enlaces
          selector: nav a
          count: { eq: 2 }
        - name: El menú usa flexbox
          css: { selector: nav ul, property: display, value: flex }
    hidden:
      checks:              # ocultas: requisitos del enunciado que no se listan
        - name: Un único <h1> dentro de <main>
          selector: main h1
          count: { eq: 1 }
        - name: El documento declara su idioma
          selector: html
          attr: { name: lang }
        - name: Los enlaces tienen destino
          selector: nav a:not([href])
          count: { eq: 0 }
`,
  SIMULATION: `type: SIMULATION
settings:
  passThreshold: 0.7
content:
  es:
    title: Toma la decisión
    intro: Contexto del escenario.
    competencies:
      - { id: criterio, label: Criterio }
    start: inicio
    nodes:
      inicio:
        text: Situación inicial. ¿Qué haces?
        choices:
          - { text: La mejor decisión, next: final_ideal, effects: { criterio: 2 }, feedback: Consecuencia positiva. }
          - { text: Una decisión tentadora pero mala, next: final_malo, effects: { criterio: -1 }, feedback: Consecuencia negativa. }
      final_ideal:
        text: Fin.
        ending: { title: Resultado ideal, score: 1 }
      final_malo:
        text: Fin.
        ending: { title: Resultado mejorable, score: 0.3 }
  en:
    title: Make the call
    intro: Scenario context.
    competencies:
      - { id: criterio, label: Judgment }
    start: inicio
    nodes:
      inicio:
        text: Initial situation. What do you do?
        choices:
          - { text: The best decision, next: final_ideal, effects: { criterio: 2 }, feedback: Positive consequence. }
          - { text: A tempting but poor decision, next: final_malo, effects: { criterio: -1 }, feedback: Negative consequence. }
      final_ideal:
        text: End.
        ending: { title: Ideal outcome, score: 1 }
      final_malo:
        text: End.
        ending: { title: Could be better, score: 0.3 }
`,
} as const;

export const DIRECTIVE_SNIPPETS = [
  { label: 'Nota', text: '\n:::callout[Título]{type="tip"}\nTexto de la nota.\n:::\n' },
  { label: 'Clave', text: '\n:::callout[Recuerda]{type="key"}\nIdea clave.\n:::\n' },
  { label: 'Aviso', text: '\n:::callout[Cuidado]{type="warning"}\nAdvertencia.\n:::\n' },
  { label: 'YouTube', text: '\n::video[Título del video]{youtube="ID_DEL_VIDEO"}\n' },
  { label: 'Tecla', text: ':kbd[Ctrl+S]' },
  { label: 'Código', text: '\n```js\n// código\n```\n' },
];

/**
 * Comandos «/» del editor de la Noción. Plantillas con campos (`${…}`) que se recorren con Tab.
 * Cubren todas las directivas que entiende el pipeline de contenido (`@one/content`).
 */
export const SLASH_COMMANDS = [
  { label: '/nota', detail: 'Nota destacada', snippet: ':::callout[${Título}]{type="tip"}\n${Texto de la nota.}\n:::\n' },
  { label: '/clave', detail: 'Idea clave', snippet: ':::callout[${Recuerda}]{type="key"}\n${La idea que no se puede olvidar.}\n:::\n' },
  { label: '/info', detail: 'Información', snippet: ':::callout[${Dato}]{type="info"}\n${Contexto útil.}\n:::\n' },
  { label: '/aviso', detail: 'Advertencia', snippet: ':::callout[${Cuidado}]{type="warning"}\n${El error típico.}\n:::\n' },
  { label: '/video', detail: 'Video de YouTube', snippet: '::video[${Título del video}]{youtube="${ID_DEL_VIDEO}"}\n' },
  { label: '/pdf', detail: 'Visor de PDF (recurso subido)', snippet: '::pdf[${Título}]{asset="${ID_DEL_RECURSO}" pages="${1-3}"}\n' },
  { label: '/lottie', detail: 'Animación Lottie', snippet: '::lottie[${Descripción}]{asset="${ID_DEL_RECURSO}" loop}\n' },
  { label: '/rive', detail: 'Animación interactiva Rive', snippet: '::rive[${Descripción}]{asset="${ID_DEL_RECURSO}"}\n' },
  { label: '/imagen', detail: 'Imagen con texto alternativo', snippet: '![${Texto alternativo}](${https://…})\n' },
  { label: '/codigo', detail: 'Bloque de código', snippet: '```${js}\n${// código}\n```\n' },
  { label: '/tabla', detail: 'Tabla', snippet: '| ${Columna} | ${Columna} |\n|---|---|\n| ${valor} | ${valor} |\n' },
  { label: '/titulo', detail: 'Encabezado de sección', snippet: '## ${Título}\n' },
  { label: '/tecla', detail: 'Atajo de teclado', snippet: ':kbd[${Ctrl+S}]' },
] as const;
