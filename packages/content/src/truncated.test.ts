import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { findTruncatedTexts, type TranslatedEntry } from './truncated';

const contentDir = path.resolve(import.meta.dirname, '../../../content');

describe('findTruncatedTexts', () => {
  it('detecta un texto cortado por una coma sin comillas', () => {
    const entries = parse(`- key: negocios
  translations:
    es: { name: Negocios, description: Ventas, gestión y más }
    en: { name: Business, description: 'Sales, management and more' }
`) as TranslatedEntry[];
    expect(findTruncatedTexts(entries)).toEqual([
      'negocios (es): «gestión y más» quedó fuera del texto',
    ]);
  });

  it.each(['taxonomy.yaml', 'paths.yaml', 'specializations.yaml'])(
    'content/%s no tiene textos cortados',
    (file) => {
      const entries = parse(readFileSync(path.join(contentDir, file), 'utf8')) as TranslatedEntry[];
      expect(entries.length).toBeGreaterThan(0);
      expect(findTruncatedTexts(entries)).toEqual([]);
    },
  );
});
