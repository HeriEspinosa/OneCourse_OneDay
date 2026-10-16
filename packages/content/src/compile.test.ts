import { describe, expect, it } from 'vitest';
import { compileNotion } from './compile';
import { htmlToMarkdown } from './import/html';
import { parseFrontmatter } from './frontmatter';

const assets = {
  v1: { id: 'v1', kind: 'VIDEO' as const, url: 'https://cdn.example/v1.m3u8', embedUrl: 'https://stream.example/v1/iframe', title: 'Intro' },
  p1: { id: 'p1', kind: 'PDF' as const, url: 'https://cdn.example/guia.pdf', title: 'Guía' },
  img: { id: 'img', kind: 'IMAGE' as const, url: 'https://cdn.example/diagrama.png', alt: 'Diagrama del flujo' },
};

describe('compileNotion', () => {
  it('compila Markdown + directivas a elementos ONE saneados', async () => {
    const md = [
      '## Qué es una función',
      '',
      'Una función agrupa pasos. Pulsa :kbd[Ctrl+S] para guardar a las 10:30.',
      '',
      '::video{asset="v1"}',
      '',
      ':::callout[Recuerda]{type="key"}',
      'Una función **devuelve** un valor.',
      ':::',
      '',
      '![](asset:img)',
      '',
      '```js',
      'const doble = (x) => x * 2;',
      '```',
    ].join('\n');
    const out = await compileNotion(md, { assets });

    expect(out.issues).toEqual([]);
    expect(out.headings).toEqual([{ depth: 2, text: 'Qué es una función', id: 'qué-es-una-función' }]);
    expect(out.assets.sort()).toEqual(['img', 'v1']);
    expect(out.videos).toEqual([{ assetId: 'v1', src: 'https://cdn.example/v1.m3u8', title: 'Intro', youtube: undefined }]);

    const json = JSON.stringify(out.hast);
    expect(json).toContain('"tagName":"one-video"');
    expect(json).toContain('"tagName":"one-callout"');
    expect(json).toContain('"tagName":"kbd"');
    expect(json).toContain('--shiki-dark'); // resaltado en compilación
    expect(json).not.toContain('"position"');
    expect(out.plainText).toContain('a las 10:30'); // el texto con ":" no se rompe

    // HTML portable: sin elementos propios
    expect(out.html).not.toContain('<one-');
    expect(out.html).toContain('<iframe src="https://stream.example/v1/iframe"');
    expect(out.html).toContain('<aside class="one-callout one-callout--key">');
    expect(out.html).toContain('alt="Diagrama del flujo"');
  });

  it('sanea HTML peligroso escrito dentro del Markdown', async () => {
    const out = await compileNotion('Hola <script>alert(1)</script> <img src="x" onerror="alert(1)" alt="x"> [x](javascript:alert(1))');
    expect(out.html).not.toMatch(/<script|onerror|javascript:/);
  });

  it('reporta directivas desconocidas, recursos inexistentes y problemas de accesibilidad', async () => {
    const out = await compileNotion(['# Título', '', '#### Salto', '', '::iframe{src="x"}', '', '::pdf{asset="nope"}', '', '![](foto.png)'].join('\n'));
    expect(out.issues.map((i) => i.code)).toEqual(['image.alt-missing', 'heading.h1', 'heading.skip', 'directive.unknown', 'asset.missing']);
  });

  it('cuenta palabras de prosa (no de código)', async () => {
    const out = await compileNotion('uno dos tres\n\n```js\nconst a = 1; const b = 2;\n```\n\ncuatro');
    expect(out.wordCount).toBe(4);
  });
});

describe('importadores', () => {
  it('HTML → Markdown saneado', async () => {
    const md = await htmlToMarkdown('<h2>Hola</h2><p onclick="x()">Texto <strong>clave</strong></p><script>bad()</script><ul><li>a</li></ul>');
    expect(md).toBe('## Hola\n\nTexto **clave**\n\n- a\n');
  });

  it('frontmatter YAML', () => {
    expect(parseFrontmatter('---\ntitle: Hola\nminutes: 20\n---\n# Cuerpo')).toEqual({ data: { title: 'Hola', minutes: 20 }, body: '# Cuerpo' });
  });
});
