import { describe, expect, it } from 'vitest';
import { compilePractice } from '../practice';
import { gradeCode, verifyReference } from './grader';
import { normCssValue, parseCss, runHtmlChecks, specificity, type HtmlCheck } from './html';
import { parseHtmlServer } from './html-server';
import type { CodeRunner } from './runner';
import type { CodeKey, CodeSpec } from './schema';

const neverRun: CodeRunner = {
  name: 'never',
  isolated: true,
  run: () => {
    throw new Error('HTML no debe ejecutar código');
  },
};

const reference = `<!doctype html>
<html lang="es">
<head>
  <style>
    .cards { display: flex; gap: 1rem; }
    @media (max-width: 600px) { .cards { flex-direction: column; } }
  </style>
</head>
<body>
  <header><h1>Mi tienda</h1></header>
  <main>
    <ul class="cards"><li>Uno</li><li>Dos</li><li>Tres</li></ul>
    <img src="a.png" alt="Logo">
  </main>
</body>
</html>`;

function compile(starter = '<p>Hola</p>') {
  const compiled = compilePractice({
    type: 'CODE',
    content: {
      es: {
        instructions: 'Maqueta la tienda.',
        language: 'html',
        starter,
        html: {
          checks: [
            { name: 'Hay un encabezado', selector: 'body > header' },
            { name: 'El título dice «Mi tienda»', selector: 'h1', text: 'Mi tienda' },
            { name: 'Tres tarjetas', selector: '.cards > li', count: { eq: 3 } },
            {
              name: 'Las tarjetas usan flexbox',
              css: { selector: '.cards', property: 'display', value: 'flex' },
            },
          ],
        },
        hidden: {
          reference,
          checks: [
            { name: 'Todas las imágenes tienen alt', selector: 'img:not([alt])', count: { eq: 0 } },
            { name: 'El documento declara el idioma', selector: 'html', attr: { name: 'lang' } },
          ],
        },
      },
    },
  });
  const entry = compiled.locales.es!;
  return { compiled, spec: entry.spec as CodeSpec, key: entry.key as CodeKey };
}

describe('comprobaciones HTML/CSS', () => {
  it('analiza CSS con @media, comentarios, !important y listas de selectores', () => {
    const rules = parseCss(
      '/* x */ h1, .a:is(b, c) { color: red !important } @media (min-width: 1px) { .b>p { gap: 2px } }',
    );
    expect(rules).toEqual([
      { selectors: ['h1', '.a:is(b, c)'], decls: { color: { value: 'red', important: true } } },
      {
        selectors: ['.b>p'],
        decls: { gap: { value: '2px', important: false } },
        media: '(min-width: 1px)',
      },
    ]);
  });

  it('calcula la especificidad como el navegador', () => {
    expect(specificity('nav a')).toBe(2);
    expect(specificity('.menu a.activo')).toBe(201);
    expect(specificity('#id li:first-child')).toBe(10_101);
    expect(specificity('a:not(.x, #y)')).toBe(10_001);
    expect(specificity(':where(.a) p::before')).toBe(2);
  });

  it('normaliza valores CSS equivalentes', () => {
    expect(normCssValue('1PX  solid Red')).toBe('1px solid #ff0000');
    expect(normCssValue('rgb(51, 51, 51)')).toBe(normCssValue('#333'));
    expect(normCssValue('0px auto')).toBe('0 auto');
    expect(normCssValue('redwood')).toBe('redwood');
  });

  it('evalúa selectores, conteos, textos, atributos y CSS', async () => {
    const doc = await parseHtmlServer(reference);
    const checks: HtmlCheck[] = [
      { name: 'a', selector: '.cards li', count: { min: 2, max: 3 } },
      { name: 'b', selector: 'h1', textIncludes: 'tienda' },
      { name: 'c', selector: 'img', attr: { name: 'alt', equals: 'logo' } },
      {
        name: 'd',
        css: {
          selector: '.cards',
          property: 'flex-direction',
          value: 'column',
          media: 'max-width',
        },
      },
      { name: 'e', css: { selector: '.cards', property: 'grid-template-columns' } },
      { name: 'f', selector: 'footer' },
      { name: 'g', selector: '###' },
    ];
    const results = runHtmlChecks(doc, checks);
    expect(results.map((r) => r.ok)).toEqual([true, true, true, true, false, false, false]);
    expect(results[4]!.failure).toEqual({
      code: 'css-missing',
      selector: '.cards',
      property: 'grid-template-columns',
    });
    expect(results[5]!.failure).toEqual({ code: 'count', found: 0 });
    expect(results[6]!.failure).toEqual({ code: 'selector' });
  });

  it('resuelve la cascada: cualquier selector válido cuenta, gana el más específico', async () => {
    const doc = await parseHtmlServer(`<style>
      a { color: #00F; text-decoration: underline }
      nav a { text-decoration: none }
      .menu .activo { color: rgb(255, 0, 0) }
      nav a:hover { color: #333 }
      p { color: green !important }
      #intro { color: blue }
      li:first-child { font-weight: 700 }
      main { color: #0b6e4f; line-height: 1.5 }
      @media (max-width: 600px) { nav { flex-direction: column } }
    </style>
    <nav class="menu"><ul><li><a class="activo" href="/">Inicio</a></li><li><a href="/b">Blog</a></li></ul></nav>
    <main><p id="intro">Hola <a href="/x">enlace</a></p><p style="margin: 0px">Adiós</p></main>`);
    const ok = (css: Extract<HtmlCheck, { css: unknown }>['css']) =>
      runHtmlChecks(doc, [{ name: 'x', css }])[0]!.ok;

    // El enlace activo es rojo aunque el autor pensara en otro selector; #f00 equivale a rgb(255, 0, 0).
    expect(ok({ selector: 'nav a.activo', property: 'color', value: '#f00' })).toBe(true);
    // Sin :hover el otro enlace recibe el azul de `a` (blue = #00F); con hover, gana `nav a:hover`.
    expect(ok({ selector: 'nav li:last-child a', property: 'color', value: 'blue' })).toBe(true);
    expect(ok({ selector: 'nav li:last-child a', property: 'color', value: '#333' })).toBe(false);
    expect(
      ok({ selector: 'nav li:last-child a', property: 'color', value: '#333333', state: 'hover' }),
    ).toBe(true);
    // Solo los enlaces del menú pierden el subrayado.
    expect(ok({ selector: 'nav a', property: 'text-decoration', value: 'none' })).toBe(true);
    expect(ok({ selector: 'main a', property: 'text-decoration', not: 'none' })).toBe(true);
    // !important gana a un id; los estilos en línea cuentan; 0px = 0.
    expect(ok({ selector: '#intro', property: 'color', value: 'green' })).toBe(true);
    expect(ok({ selector: 'main p:last-child', property: 'margin', value: '0' })).toBe(true);
    // Herencia: lo que declara <main> llega a sus párrafos, pero no a los enlaces (el navegador ya les da color).
    expect(ok({ selector: 'main p:last-child', property: 'line-height', value: '1.5' })).toBe(true);
    expect(ok({ selector: 'main a', property: 'color', not: '#0b6e4f' })).toBe(true);
    // text-decoration no se hereda; los enlaces vienen subrayados de serie.
    expect(ok({ selector: 'main a', property: 'text-decoration', value: 'underline' })).toBe(true);
    // Una propiedad abreviada compite con la larga.
    expect(
      ok({
        selector: 'nav li:first-child a',
        property: ['text-decoration-line', 'text-decoration'],
        value: 'none',
      }),
    ).toBe(true);
    // Listas de valores aceptables y reglas de @media solo cuando se piden.
    expect(
      ok({ selector: 'li:first-child', property: 'font-weight', value: ['bold', '700'] }),
    ).toBe(true);
    expect(ok({ selector: 'li:last-child', property: 'font-weight', not: ['bold', '700'] })).toBe(
      true,
    );
    expect(ok({ selector: 'nav', property: 'flex-direction', value: 'column' })).toBe(false);
    expect(
      ok({ selector: 'nav', property: 'flex-direction', value: 'column', media: 'max-width' }),
    ).toBe(true);
  });

  it('la spec pública no contiene las comprobaciones ocultas ni la referencia', () => {
    const { spec, key } = compile();
    const pub = JSON.stringify(spec);
    expect(pub).not.toContain('img:not([alt])');
    expect(pub).not.toContain('Mi tienda</h1>');
    expect(spec.hiddenCount).toBe(2);
    expect(key.htmlChecks).toHaveLength(2);
  });

  it('califica sin ejecutar nada y da como pista el primer requisito oculto que falla', async () => {
    const { spec, key } = compile();
    const perfect = await gradeCode({ spec, key, seed: 's', runner: neverRun, code: reference });
    expect(perfect.score).toBe(1);

    // Cumple lo visible, pero olvida el alt y el idioma: no aprueba.
    const visibleOnly = reference.replace(' lang="es"', '').replace(' alt="Logo"', '');
    const partial = await gradeCode({ spec, key, seed: 's', runner: neverRun, code: visibleOnly });
    expect(partial.checks!.every((c) => c.ok)).toBe(true);
    expect(partial.hidden).toMatchObject({
      passed: 0,
      total: 2,
      firstFailure: { check: 'Todas las imágenes tienen alt' },
    });
    expect(partial.score).toBeCloseTo(4 / 6);
  });

  it('los scripts del estudiante no se ejecutan durante la calificación', async () => {
    const { spec, key } = compile();
    const evil = reference.replace(
      '</body>',
      '<script>globalThis.__pwned = true; document.body.innerHTML = ""</script></body>',
    );
    const result = await gradeCode({ spec, key, seed: 's', runner: neverRun, code: evil });
    expect((globalThis as Record<string, unknown>).__pwned).toBeUndefined();
    expect(result.score).toBe(1);
  });

  it('verifica la referencia y rechaza un código inicial que ya lo cumple todo', async () => {
    const ok = compile();
    expect(await verifyReference(ok.spec, ok.key, neverRun)).toEqual([]);
    const trivial = compile(reference);
    expect(await verifyReference(trivial.spec, trivial.key, neverRun)).toEqual([
      'starter: el código inicial ya cumple todas las comprobaciones',
    ]);
    const broken = {
      ...ok.key,
      reference: reference.replace('<h1>Mi tienda</h1>', '<h2>Mi tienda</h2>'),
    };
    expect((await verifyReference(ok.spec, broken, neverRun))[0]).toMatch(/El título dice/);
  });

  it('exige comprobaciones visibles y ocultas al autor', () => {
    const missing = compilePractice({
      type: 'CODE',
      content: { es: { instructions: 'x', language: 'html', hidden: { reference: '<p></p>' } } },
    });
    expect(missing.issues.join(' ')).toMatch(/html\.checks/);
    const noHidden = compilePractice({
      type: 'CODE',
      content: {
        es: {
          instructions: 'x',
          language: 'html',
          html: { checks: [{ name: 'p', selector: 'p' }] },
          hidden: { reference: '<p></p>' },
        },
      },
    });
    expect(noHidden.issues.join(' ')).toMatch(/hidden\.checks/);
  });
});
