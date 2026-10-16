import type { Element, ElementContent, Root as HastRoot } from 'hast';
import { toString as hastToString } from 'hast-util-to-string';
import type { Paragraph, Root as MdastRoot, RootContent } from 'mdast';
import type { ContainerDirective, LeafDirective, TextDirective } from 'mdast-util-directive';
import { toString as mdastToString } from 'mdast-util-to-string';
import rehypeSanitize, { defaultSchema, type Options as SanitizeSchema } from 'rehype-sanitize';
import rehypeSlug from 'rehype-slug';
import rehypeStringify from 'rehype-stringify';
import remarkDirective from 'remark-directive';
import remarkGfm from 'remark-gfm';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import { unified } from 'unified';
import { visit, SKIP } from 'unist-util-visit';
import { highlightCode } from './highlight';
import { toPortableHtml } from './portable';
import type { AssetInfo, AssetKind, CompiledNotion, ContentIssue, Heading } from './types';

/**
 * Pipeline de la Noción (N):
 *   Markdown + directivas → mdast → validación/resolución de recursos → hast
 *   → saneado (lista blanca) → resaltado de código en compilación (cero JS) → anclas.
 * Se ejecuta AL PUBLICAR; las páginas solo leen el resultado.
 */

export const DIRECTIVES = {
  video: { kind: 'leaf', element: 'one-video' },
  pdf: { kind: 'leaf', element: 'one-pdf' },
  lottie: { kind: 'leaf', element: 'one-lottie' },
  rive: { kind: 'leaf', element: 'one-rive' },
  callout: { kind: 'container', element: 'one-callout' },
  kbd: { kind: 'text', element: 'kbd' },
} as const;

export const CALLOUT_TYPES = ['tip', 'info', 'warning', 'key'] as const;

const ONE_ELEMENTS = ['one-video', 'one-pdf', 'one-lottie', 'one-rive', 'one-callout'];

const SANITIZE_SCHEMA: SanitizeSchema = {
  ...defaultSchema,
  tagNames: [...(defaultSchema.tagNames ?? []), ...ONE_ELEMENTS, 'kbd', 'figure', 'figcaption'],
  attributes: {
    ...defaultSchema.attributes,
    ...Object.fromEntries(ONE_ELEMENTS.map((tag) => [tag, ['data*']])),
    img: [...(defaultSchema.attributes?.img ?? []), 'loading', 'decoding', 'width', 'height'],
  },
};

type Directive = ContainerDirective | LeafDirective | TextDirective;

interface CompileState {
  assets: Record<string, AssetInfo>;
  issues: ContentIssue[];
  usedAssets: Set<string>;
  videos: CompiledNotion['videos'];
}

function remarkOne(state: CompileState) {
  const resolveAsset = (directive: string, id: string | null | undefined, kinds: AssetKind[]): AssetInfo | undefined => {
    if (!id) {
      state.issues.push({ code: 'directive.missing-attr', severity: 'error', params: { name: directive, attr: 'asset' } });
      return undefined;
    }
    state.usedAssets.add(id);
    const asset = state.assets[id];
    if (!asset || !kinds.includes(asset.kind)) {
      state.issues.push({ code: 'asset.missing', severity: 'error', params: { asset: id } });
      return undefined;
    }
    return asset;
  };

  return (tree: MdastRoot) => {
    // Recursos e imágenes
    visit(tree, 'image', (node) => {
      if (node.url.startsWith('asset:')) {
        const asset = resolveAsset('image', node.url.slice('asset:'.length), ['IMAGE']);
        if (asset) {
          node.url = asset.url;
          node.alt ||= asset.alt ?? '';
        }
      }
      if (!node.alt?.trim()) state.issues.push({ code: 'image.alt-missing', severity: 'error', params: { src: node.url } });
    });

    // Encabezados: el H1 es el título del concepto; sin saltos de jerarquía.
    let previousDepth = 1;
    visit(tree, 'heading', (node) => {
      if (node.depth === 1) state.issues.push({ code: 'heading.h1', severity: 'warning' });
      else if (node.depth > previousDepth + 1) {
        state.issues.push({ code: 'heading.skip', severity: 'warning', params: { from: previousDepth, to: node.depth } });
      }
      previousDepth = node.depth;
    });

    visit(tree, (node, index, parent) => {
      if (node.type !== 'containerDirective' && node.type !== 'leafDirective' && node.type !== 'textDirective') return;
      const directive = node as Directive;
      const spec = DIRECTIVES[directive.name as keyof typeof DIRECTIVES];
      const attrs = directive.attributes ?? {};
      const setElement = (tagName: string, properties: Record<string, string | boolean | undefined>) => {
        const clean = Object.fromEntries(Object.entries(properties).filter(([, v]) => v !== undefined && v !== ''));
        directive.data = { hName: tagName, hProperties: clean };
      };

      if (!spec || spec.kind !== kindOf(directive)) {
        if (directive.type === 'textDirective') {
          // `10:30` o "Nota:importante" no deben romperse: se devuelve el texto literal.
          const literal = `:${directive.name}${directive.children.length ? `[${mdastToString(directive)}]` : ''}`;
          parent!.children.splice(index!, 1, { type: 'text', value: literal } as never);
          return [SKIP, index!];
        }
        state.issues.push({ code: 'directive.unknown', severity: 'error', params: { name: directive.name } });
        parent!.children.splice(index!, 1);
        return [SKIP, index!];
      }

      const label = labelOf(directive);
      switch (directive.name) {
        case 'video': {
          let asset: AssetInfo | undefined;
          if (!attrs.youtube && !attrs.src) asset = resolveAsset('video', attrs.asset, ['VIDEO']);
          if (attrs.youtube && !/^[A-Za-z0-9_-]{6,20}$/.test(attrs.youtube)) {
            state.issues.push({ code: 'directive.missing-attr', severity: 'error', params: { name: 'video', attr: 'youtube' } });
          }
          const title = label || attrs.title || asset?.title || undefined;
          state.videos.push({ assetId: asset?.id, youtube: attrs.youtube ?? undefined, src: attrs.src ?? asset?.url, title: title ?? undefined });
          setElement('one-video', {
            dataAsset: asset?.id,
            dataYoutube: attrs.youtube ?? undefined,
            dataSrc: attrs.src ?? asset?.url,
            dataEmbed: asset?.embedUrl ?? undefined,
            dataPoster: asset?.poster ?? undefined,
            dataTitle: title,
          });
          directive.children = [];
          break;
        }
        case 'pdf': {
          const asset = resolveAsset('pdf', attrs.asset, ['PDF']);
          setElement('one-pdf', { dataAsset: asset?.id, dataSrc: asset?.url, dataPages: attrs.pages ?? undefined, dataTitle: label || asset?.title || undefined });
          directive.children = [];
          break;
        }
        case 'lottie':
        case 'rive': {
          const asset = resolveAsset(directive.name, attrs.asset, [directive.name === 'lottie' ? 'LOTTIE' : 'RIVE']);
          const alt = label || asset?.alt || '';
          if (!alt) state.issues.push({ code: 'image.alt-missing', severity: 'error', params: { src: attrs.asset ?? directive.name } });
          setElement(`one-${directive.name}`, {
            dataAsset: asset?.id,
            dataSrc: asset?.url,
            dataAlt: alt,
            dataLoop: 'loop' in attrs ? 'true' : undefined,
            dataAutoplay: 'autoplay' in attrs ? 'true' : undefined,
          });
          directive.children = [];
          break;
        }
        case 'callout': {
          const type = (CALLOUT_TYPES as readonly string[]).includes(attrs.type ?? '') ? attrs.type! : 'info';
          // La etiqueta `:::callout[Título]` llega como primer párrafo marcado.
          const first = directive.children[0] as Paragraph | undefined;
          if (first?.data && (first.data as { directiveLabel?: boolean }).directiveLabel) directive.children.shift();
          setElement('one-callout', { dataType: type, dataTitle: label || undefined });
          break;
        }
        case 'kbd':
          setElement('kbd', {});
          break;
      }
      return undefined;
    });
  };
}

function kindOf(node: Directive): 'container' | 'leaf' | 'text' {
  return node.type === 'containerDirective' ? 'container' : node.type === 'leafDirective' ? 'leaf' : 'text';
}

function labelOf(node: Directive): string {
  if (node.type === 'containerDirective') {
    const first = node.children[0] as Paragraph | undefined;
    return first?.data && (first.data as { directiveLabel?: boolean }).directiveLabel ? mdastToString(first) : '';
  }
  return mdastToString(node);
}

function stripPositions(node: unknown): void {
  if (!node || typeof node !== 'object') return;
  delete (node as { position?: unknown }).position;
  const children = (node as { children?: unknown[] }).children;
  if (Array.isArray(children)) children.forEach(stripPositions);
}

function rehypeMediaDefaults() {
  return (tree: HastRoot) => {
    visit(tree, 'element', (node: Element) => {
      if (node.tagName === 'img') {
        node.properties.loading = 'lazy';
        node.properties.decoding = 'async';
      }
      if (node.tagName === 'a' && typeof node.properties.href === 'string' && /^https?:\/\//.test(node.properties.href)) {
        node.properties.rel = ['noopener', 'noreferrer'];
        node.properties.target = '_blank';
      }
    });
  };
}

function wordsIn(tree: MdastRoot): number {
  const prose: RootContent[] = tree.children.filter((n) => n.type !== 'code');
  const text = prose.map((n) => mdastToString(n)).join(' ');
  return text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
}

export interface CompileOptions {
  assets?: Record<string, AssetInfo>;
}

export async function compileNotion(markdown: string, options: CompileOptions = {}): Promise<CompiledNotion> {
  const state: CompileState = { assets: options.assets ?? {}, issues: [], usedAssets: new Set(), videos: [] };

  const processor = unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkDirective)
    .use(() => remarkOne(state))
    .use(remarkRehype)
    .use(rehypeSanitize, SANITIZE_SCHEMA)
    .use(highlightCode)
    .use(rehypeSlug)
    .use(rehypeMediaDefaults);

  const mdast = processor.parse(markdown) as MdastRoot;
  const hast = (await processor.run(mdast)) as HastRoot;
  stripPositions(hast);

  const headings: Heading[] = [];
  visit(hast, 'element', (node: Element) => {
    const depth = /^h([2-4])$/.exec(node.tagName)?.[1];
    if (depth && typeof node.properties.id === 'string') {
      headings.push({ depth: Number(depth), text: hastToString(node), id: node.properties.id });
    }
  });

  const wordCount = wordsIn(mdast);
  const plainText = hastToString({ type: 'root', children: hast.children.filter((n) => !(n.type === 'element' && n.tagName === 'pre')) as ElementContent[] })
    .replace(/\s+/g, ' ')
    .trim();

  const html = unified().use(rehypeStringify).stringify(toPortableHtml(structuredClone(hast)));

  return {
    hast,
    html,
    plainText,
    wordCount,
    readingMinutes: Math.max(1, Math.ceil(wordCount / 200)),
    headings,
    assets: [...state.usedAssets],
    videos: state.videos,
    issues: state.issues,
  };
}
