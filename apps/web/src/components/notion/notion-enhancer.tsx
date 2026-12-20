'use client';

import { useEffect } from 'react';

/**
 * Activa lo interactivo de la Noción sin hidratar el contenido:
 * - video: fachada → iframe al pulsar (cero JS de terceros hasta entonces);
 * - Lottie/Rive: se descargan solo si la animación entra en pantalla.
 */
export function NotionEnhancer() {
  useEffect(() => {
    const cleanups: Array<() => void> = [];
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

    document.querySelectorAll<HTMLButtonElement>('button[data-one-video]').forEach((button) => {
      const play = () => {
        const iframe = document.createElement('iframe');
        iframe.src = button.dataset.oneVideo!;
        iframe.title = button.dataset.title ?? 'Video';
        iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
        iframe.allowFullscreen = true;
        button.replaceWith(iframe);
      };
      button.addEventListener('click', play, { once: true });
      cleanups.push(() => button.removeEventListener('click', play));
    });

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          observer.unobserve(entry.target);
          const el = entry.target as HTMLElement;
          if (el.dataset.oneLottie) {
            import('lottie-web/build/player/lottie_light').then(({ default: lottie }) => {
              const anim = lottie.loadAnimation({
                container: el,
                renderer: 'svg',
                loop: el.dataset.loop === 'true' && !reduce,
                autoplay: !reduce,
                path: el.dataset.oneLottie,
              });
              cleanups.push(() => anim.destroy());
            });
          } else if (el.dataset.oneRive) {
            const canvas = document.createElement('canvas');
            canvas.className = 'size-full';
            el.append(canvas);
            import('@rive-app/canvas-lite').then(({ Rive }) => {
              const rive = new Rive({ src: el.dataset.oneRive!, canvas, autoplay: !reduce });
              cleanups.push(() => rive.cleanup());
            });
          }
        }
      },
      { rootMargin: '200px' },
    );
    document
      .querySelectorAll('[data-one-lottie], [data-one-rive]')
      .forEach((el) => observer.observe(el));
    cleanups.push(() => observer.disconnect());

    return () => cleanups.forEach((fn) => fn());
  }, []);
  return null;
}
