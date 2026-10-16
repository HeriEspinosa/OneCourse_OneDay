import { parse } from 'yaml';

const BOM = String.fromCharCode(0xfeff);

/** Separa el frontmatter YAML (`---`) del cuerpo Markdown. */
export function parseFrontmatter<T = Record<string, unknown>>(source: string): { data: T; body: string } {
  const normalized = (source.startsWith(BOM) ? source.slice(1) : source).replace(/\r\n/g, '\n');
  const match = /^---\n([\s\S]*?)\n---\n?/.exec(normalized);
  if (!match) return { data: {} as T, body: normalized };
  return { data: (parse(match[1]!) ?? {}) as T, body: normalized.slice(match[0].length) };
}
