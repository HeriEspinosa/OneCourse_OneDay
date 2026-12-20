import type { Element, ElementContent, Root } from 'hast';
import { toHtml } from 'hast-util-to-html';
import { NotionEnhancer } from './notion-enhancer';

/**
 * Renderiza la Noción como HTML estático (ya saneado al publicar) en lugar de un árbol React:
 * el navegador no hidrata miles de nodos (p. ej. cada token de código), solo un contenedor.
 * Lo interactivo (video, animaciones) lo activa `NotionEnhancer` bajo demanda.
 */

const h = (
  tagName: string,
  properties: Element['properties'],
  children: ElementContent[] = [],
): Element => ({ type: 'element', tagName, properties, children });
const text = (value: string): ElementContent => ({ type: 'text', value });

// Iconos (lucide) como SVG en línea: cero JS.
const ICONS: Record<string, string> = {
  tip: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  warning:
    '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  key: '<path d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z"/><circle cx="16.5" cy="7.5" r=".5" fill="currentColor"/>',
};

function icon(type: string): ElementContent {
  return {
    type: 'raw',
    value: `<svg class="callout__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[type] ?? ICONS.info}</svg>`,
  } as unknown as ElementContent;
}

function enhance(nodes: ElementContent[]): ElementContent[] {
  return nodes.map((node) => {
    if (node.type !== 'element') return node;
    const p = node.properties;
    const s = (key: string) => (typeof p[key] === 'string' ? (p[key] as string) : undefined);
    switch (node.tagName) {
      case 'one-callout': {
        const type = s('dataType') ?? 'info';
        const title = s('dataTitle');
        return h('aside', { className: ['callout', `callout--${type}`] }, [
          icon(type),
          h('div', { className: ['callout__body'] }, [
            ...(title ? [h('p', { className: ['callout__title'] }, [text(title)])] : []),
            ...enhance(node.children),
          ]),
        ]);
      }
      case 'one-video': {
        const title = s('dataTitle') ?? 'Video';
        const youtube = s('dataYoutube');
        const embed = youtube
          ? `https://www.youtube-nocookie.com/embed/${youtube}?autoplay=1&rel=0`
          : s('dataEmbed');
        if (!embed && s('dataSrc')) {
          return h('figure', { className: ['one-media'] }, [
            h('video', {
              src: s('dataSrc'),
              poster: s('dataPoster'),
              controls: true,
              preload: 'none',
              className: ['one-media__frame'],
            }),
            h('figcaption', {}, [text(title)]),
          ]);
        }
        const thumb =
          s('dataPoster') ??
          (youtube ? `https://i.ytimg.com/vi/${youtube}/hqdefault.jpg` : undefined);
        return h('figure', { className: ['one-media'] }, [
          h('div', { className: ['one-media__frame'] }, [
            h(
              'button',
              {
                type: 'button',
                className: ['one-video'],
                dataOneVideo: embed,
                dataTitle: title,
                ariaLabel: `▶ ${title}`,
              },
              [
                ...(thumb
                  ? [h('img', { src: thumb, alt: '', loading: 'lazy', decoding: 'async' })]
                  : []),
                h('span', { className: ['one-video__play'], ariaHidden: 'true' }, [text('▶')]),
              ],
            ),
          ]),
          h('figcaption', {}, [text(title)]),
        ]);
      }
      case 'one-pdf': {
        const src = s('dataSrc');
        if (!src) return text('');
        const pages = s('dataPages');
        const url = `${src}${pages ? `#page=${pages.split('-')[0]}` : ''}`;
        const title = s('dataTitle') ?? 'PDF';
        return h('figure', { className: ['one-pdf'] }, [
          h('iframe', { src: url, title, loading: 'lazy' }),
          h('figcaption', {}, [
            h('a', { href: url, target: '_blank', rel: ['noopener', 'noreferrer'] }, [
              text(`📄 ${title}${pages ? ` · pp. ${pages}` : ''}`),
            ]),
          ]),
        ]);
      }
      case 'one-lottie':
      case 'one-rive':
        return h('div', {
          className: ['one-anim'],
          role: 'img',
          ariaLabel: s('dataAlt') ?? '',
          [node.tagName === 'one-lottie' ? 'dataOneLottie' : 'dataOneRive']: s('dataSrc'),
          dataLoop: s('dataLoop'),
          dataAutoplay: s('dataAutoplay'),
        });
      default:
        return { ...node, children: enhance(node.children) };
    }
  });
}

export function Notion({ hast }: { hast: Root }) {
  const html = toHtml(
    { type: 'root', children: enhance(hast.children as ElementContent[]) },
    { allowDangerousHtml: true },
  );
  const interactive = /data-one-(video|lottie|rive)/.test(html);
  return (
    <>
      <div className="notion" dangerouslySetInnerHTML={{ __html: html }} />
      {interactive ? <NotionEnhancer /> : null}
    </>
  );
}
