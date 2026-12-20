import Link from 'next/link';
import type { Locale } from '@one/core';
import { getAnnouncement } from '@/lib/site-content';
import { AnnouncementDismiss } from './announcement-dismiss';

const TONE_CLASS = {
  info: 'border-sky/30 bg-sky-soft text-sky-strong',
  success: 'border-sprout/30 bg-sprout-soft text-sprout-strong',
  warning: 'border-warn/30 bg-warn-soft text-warn',
  promo: 'border-sun/35 bg-sun-soft text-sun-strong',
} as const;

/**
 * Banner global de anuncios editado desde Studio → Sitio.
 * Se lee con `'use cache'` para mantener estático el shell público; si es descartable, un script mínimo
 * evita saltos de maquetación (CLS) cuando la persona ya lo cerró en este navegador.
 */
export async function AnnouncementBar({ locale }: { locale: Locale }) {
  const config = await getAnnouncement();
  if (!config) return null;

  const message = config.message[locale] || config.message.es || config.message.en;
  if (!message) return null;
  const linkText = config.linkText[locale] || config.linkText.es || config.linkText.en;
  const linkUrl = config.linkUrl;
  const isExternal = linkUrl.startsWith('https://');
  const safeVersion = JSON.stringify(config.version).replace(/</g, '\\u003c');

  const dismissScript = `try{if(localStorage.getItem('one-announcement')===${safeVersion}){var e=document.getElementById('one-announcement');if(e)e.hidden=true;}}catch(err){}`;

  return (
    <>
      <div
        id="one-announcement"
        data-version={config.version}
        suppressHydrationWarning
        role="region"
        aria-label={locale === 'en' ? 'Site announcement' : 'Anuncio del sitio'}
        className={`border-b print:hidden ${TONE_CLASS[config.tone]}`}
      >
        <div className="container-one flex items-center justify-center gap-3 py-2 text-sm font-medium">
          <p className="text-center">
            <span>{message}</span>
            {linkUrl && linkText ? (
              isExternal ? (
                <a
                  href={linkUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="ml-2 font-bold underline underline-offset-2"
                >
                  {linkText}
                </a>
              ) : (
                <Link href={linkUrl} className="ml-2 font-bold underline underline-offset-2">
                  {linkText}
                </Link>
              )
            ) : null}
          </p>
          {config.dismissible ? (
            <AnnouncementDismiss
              version={config.version}
              label={locale === 'en' ? 'Dismiss announcement' : 'Cerrar anuncio'}
            />
          ) : null}
        </div>
      </div>
      {config.dismissible ? <script dangerouslySetInnerHTML={{ __html: dismissScript }} /> : null}
    </>
  );
}
