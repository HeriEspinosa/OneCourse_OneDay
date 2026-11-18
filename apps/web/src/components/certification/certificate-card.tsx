import Link from 'next/link';
import { Award } from 'lucide-react';
import type { Locale } from '@one/core';
import { getMessages } from '@/i18n';
import { routes } from '@/lib/routes';

const RULES = {
  PATH: ['mastery', 'excellence', 'integrity', 'rhythm'],
  SPECIALIZATION: ['paths', 'excellence', 'consolidation'],
} as const;

/** "Certificado incluido": qué se acredita al terminar una ruta o especialización y cómo. */
export function CertificateCard({
  kind,
  locale,
}: {
  kind: 'PATH' | 'SPECIALIZATION';
  locale: Locale;
}) {
  const t = getMessages(locale).certification;
  return (
    <div className="card border-sun/40 p-5">
      <p className="flex items-center gap-2 font-display text-lg font-bold">
        <Award className="size-5 text-sun-strong" aria-hidden /> {t.cardTitle}
      </p>
      <p className="mt-2 text-sm text-ink-soft">{kind === 'PATH' ? t.cardPath : t.cardSpec}</p>
      <ul className="mt-3 space-y-1.5 text-sm">
        {RULES[kind].map((id) => (
          <li key={id} className="flex gap-2">
            <span className="mt-2 size-1.5 shrink-0 rounded-full bg-sun" aria-hidden />
            <span>
              <span className="font-semibold">{t.requirements[id].title}:</span>{' '}
              <span className="text-muted">{t.requirements[id].text}</span>
            </span>
          </li>
        ))}
      </ul>
      <Link
        href={routes.certificates(locale)}
        className="mt-4 inline-block text-sm font-semibold underline"
      >
        {t.howLink} →
      </Link>
    </div>
  );
}
