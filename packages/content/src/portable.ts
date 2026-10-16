import type { Element, ElementContent, Root } from 'hast';
import { visit } from 'unist-util-visit';

const h = (tagName: string, properties: Element['properties'], children: ElementContent[] = []): Element => ({
  type: 'element',
  tagName,
  properties,
  children,
});
const text = (value: string): ElementContent => ({ type: 'text', value });

const CALLOUT_LABELS: Record<string, string> = { tip: '💡', info: 'ℹ️', warning: '⚠️', key: '🔑' };

/**
 * Convierte los elementos propios (`one-*`) en HTML estándar para consumidores
 * externos (API, MCP, embeds, lectores RSS): nadie necesita conocer nuestros componentes.
 */
export function toPortableHtml(tree: Root): Root {
  visit(tree, 'element', (node: Element, index, parent) => {
    if (!parent || index === undefined || !node.tagName.startsWith('one-')) return;
    const p = node.properties;
    const str = (key: string) => (typeof p[key] === 'string' ? (p[key] as string) : undefined);
    let replacement: Element;

    switch (node.tagName) {
      case 'one-video': {
        const title = str('dataTitle') ?? 'Video';
        const youtube = str('dataYoutube');
        const embed = youtube ? `https://www.youtube-nocookie.com/embed/${youtube}` : str('dataEmbed');
        const media = embed
          ? h('iframe', { src: embed, title, loading: 'lazy', allowFullScreen: true, width: 560, height: 315 })
          : h('video', { src: str('dataSrc'), controls: true, preload: 'none', poster: str('dataPoster') });
        replacement = h('figure', { className: ['one-video'] }, [media, h('figcaption', {}, [text(title)])]);
        break;
      }
      case 'one-pdf': {
        const title = str('dataTitle') ?? 'PDF';
        const pages = str('dataPages');
        replacement = h('figure', { className: ['one-pdf'] }, [
          h('a', { href: `${str('dataSrc') ?? '#'}${pages ? `#page=${pages.split('-')[0]}` : ''}` }, [text(`📄 ${title}${pages ? ` (pp. ${pages})` : ''}`)]),
        ]);
        break;
      }
      case 'one-lottie':
      case 'one-rive':
        replacement = h('figure', { className: [node.tagName] }, [h('figcaption', {}, [text(str('dataAlt') ?? '')])]);
        break;
      case 'one-callout': {
        const type = str('dataType') ?? 'info';
        const title = str('dataTitle');
        replacement = h('aside', { className: ['one-callout', `one-callout--${type}`] }, [
          ...(title ? [h('p', {}, [h('strong', {}, [text(`${CALLOUT_LABELS[type] ?? ''} ${title}`.trim())])])] : []),
          ...node.children,
        ]);
        break;
      }
      default:
        return;
    }
    parent.children[index] = replacement;
  });
  return tree;
}
