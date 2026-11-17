import { BRAND, type Locale } from '@one/core';
import { PageHero } from '@/components/catalog/bits';
import type { LegalDocument } from './legal-content';

/** Página legal: texto estático, sin JS de cliente. */
export function LegalPage({ doc, locale }: { doc: LegalDocument; locale: Locale }) {
  const updated = new Date(`${BRAND.legal.updatedAt}T00:00:00Z`).toLocaleDateString(locale, { dateStyle: 'long', timeZone: 'UTC' });
  return (
    <>
      <PageHero title={doc.title} lead={doc.lead} />
      <article className="container-one max-w-3xl space-y-8 py-12">
        {doc.sections.map((section) => (
          <section key={section.title}>
            <h2 className="text-xl font-bold">{section.title}</h2>
            {section.body.map((p, i) => (
              <p key={i} className="mt-3 leading-relaxed text-ink-soft">
                {p}
              </p>
            ))}
          </section>
        ))}
        <p className="text-sm text-muted">
          {locale === 'en' ? 'Last updated' : 'Última actualización'}: {updated}
        </p>
      </article>
    </>
  );
}
