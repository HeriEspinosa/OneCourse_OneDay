import { describe, expect, it } from 'vitest';
import { diffLines, diffStats } from './diff';

const apply = (diff: ReturnType<typeof diffLines>, side: 'before' | 'after') =>
  diff
    .filter((d) => d.op === 'same' || d.op === (side === 'before' ? 'del' : 'add'))
    .map((d) => d.text)
    .join('\n');

describe('diffLines', () => {
  it('textos iguales: todo igual', () => {
    expect(diffLines('a\nb', 'a\nb')).toEqual([
      { op: 'same', text: 'a' },
      { op: 'same', text: 'b' },
    ]);
  });

  it('detecta una línea cambiada en medio de un texto', () => {
    const diff = diffLines('# Título\nuno\ndos\ntres', '# Título\nuno\nDOS\ntres');
    expect(diff).toEqual([
      { op: 'same', text: '# Título' },
      { op: 'same', text: 'uno' },
      { op: 'del', text: 'dos' },
      { op: 'add', text: 'DOS' },
      { op: 'same', text: 'tres' },
    ]);
    expect(diffStats(diff)).toEqual({ added: 1, removed: 1 });
  });

  it('reconstruye ambos lados en ediciones mezcladas', () => {
    const before = 'a\nb\nc\nd\ne\nf';
    const after = 'a\nx\nc\nd\ny\nz\nf\ng';
    const diff = diffLines(before, after);
    expect(apply(diff, 'before')).toBe(before);
    expect(apply(diff, 'after')).toBe(after);
    expect(diff.filter((d) => d.op === 'same').map((d) => d.text)).toEqual(['a', 'c', 'd', 'f']);
  });

  it('textos enormes sin parte común no se comparan línea a línea', () => {
    const before = Array.from({ length: 3000 }, (_, i) => `a${i}`).join('\n');
    const after = Array.from({ length: 3000 }, (_, i) => `b${i}`).join('\n');
    const stats = diffStats(diffLines(before, after));
    expect(stats).toEqual({ added: 3000, removed: 3000 });
  });
});
