import { BRAND, type Locale } from '@one/core';
import { PageHero } from '@/components/catalog/bits';
import type { ResolvedLegalContent } from '@/lib/site-content';

/** Página legal: admite tanto el documento estático integrado como el HTML saneado editado desde Studio. */
export function LegalPage({ content, locale }: { content: ResolvedLegalContent; locale: Locale }) {
  const updatedIso =
    content.kind === 'html' ? content.updatedAt : `${BRAND.legal.updatedAt}T00:00:00Z`;
  const updated = new Date(updatedIso).toLocaleDateString(locale, {
    dateStyle: 'long',
    timeZone: 'UTC',
  });
  const title = content.kind === 'html' ? content.title : content.doc.title;
  const lead = content.kind === 'html' ? content.lead : content.doc.lead;

  return (
    <>
      <PageHero title={title} lead={lead} />
      <article className="container-one max-w-3xl space-y-8 py-12">
        {content.kind === 'html' ? (
          <div className="notion" dangerouslySetInnerHTML={{ __html: content.html }} />
        ) : (
          content.doc.sections.map((section) => (
            <section key={section.title}>
              <h2 className="text-xl font-bold">{section.title}</h2>
              {section.body.map((p, i) => (
                <p key={i} className="mt-3 leading-relaxed text-ink-soft">
                  {p}
                </p>
              ))}
            </section>
          ))
        )}
        <p className="text-sm text-muted">
          {locale === 'en' ? 'Last updated' : 'Última actualización'}: {updated}
        </p>
      </article>
    </>
  );
}
