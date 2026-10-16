import { describe, expect, it } from 'vitest';
import { minimalPdf } from '../testing';
import { pdfToMarkdownDraft } from './pdf';

describe('importador PDF', () => {
  it('extrae el texto de cada página como borrador Markdown editable', async () => {
    const pdf = minimalPdf([
      ['Guia de inventario', 'Revisa el stock cada lunes.'],
      ['Segunda pagina', 'Registra las devoluciones.'],
    ]);
    const { pages, markdown } = await pdfToMarkdownDraft(pdf);
    expect(pages).toBe(2);
    expect(markdown).toContain('<!-- Página 1 -->');
    expect(markdown).toContain('<!-- Página 2 -->');
    expect(markdown).toMatch(/Guia de inventario/);
    expect(markdown).toMatch(/Registra las devoluciones\./);
    expect(markdown.indexOf('Guia de inventario')).toBeLessThan(markdown.indexOf('Segunda pagina'));
  });
});
