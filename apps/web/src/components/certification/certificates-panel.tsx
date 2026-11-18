import Link from 'next/link';
import { Award, CheckCircle2, Circle, Repeat } from 'lucide-react';
import { LOCALE_META, type CertificationRequirement, type Locale } from '@one/core';
import { getDb } from '@one/db';
import { fmt, getMessages } from '@/i18n';
import { routes } from '@/lib/routes';
import { getCertificates } from '@/lib/services';
import { CertificateNameForm, ClaimCertificatesButton } from './certificate-actions';

const formatDate = (iso: string, locale: Locale) =>
  new Intl.DateTimeFormat(LOCALE_META[locale].hreflang, {
    dateStyle: 'medium',
    timeZone: 'UTC',
  }).format(new Date(iso));

function Requirements({ list, locale }: { list: CertificationRequirement[]; locale: Locale }) {
  const t = getMessages(locale).certification.requirements;
  return (
    <ul className="mt-3 grid gap-2 sm:grid-cols-2">
      {list.map((r) => {
        const copy = t[r.id as keyof typeof t];
        const pct = r.id === 'excellence';
        const values = pct
          ? { current: Math.round(r.current * 100), target: Math.round(r.target * 100) }
          : { current: r.current, target: r.target };
        return (
          <li key={r.id} className="flex items-start gap-2 text-sm">
            {r.met ? (
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-sprout" aria-hidden />
            ) : (
              <Circle className="mt-0.5 size-4 shrink-0 text-muted" aria-hidden />
            )}
            <span>
              <span className="font-semibold">{copy.title}</span>{' '}
              <span className="text-muted">· {fmt(copy.progress, values)}</span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}

function Bar({ value }: { value: number }) {
  return (
    <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-line" aria-hidden>
      <div
        className="h-full rounded-full bg-sprout"
        style={{ width: `${Math.round(value * 100)}%` }}
      />
    </div>
  );
}

/** "Mi aprendizaje": certificados obtenidos y progreso hacia los siguientes. */
export async function CertificatesPanel({ userId, locale }: { userId: string; locale: Locale }) {
  const t = getMessages(locale).certification;
  const certificates = getCertificates();
  const [overview, mine, user] = await Promise.all([
    certificates.overview(userId, locale),
    certificates.listForUser(userId, locale),
    getDb().user.findUnique({ where: { id: userId }, select: { name: true } }),
  ]);
  const hasName = Boolean(user?.name.trim());
  const pending = [...overview.paths, ...overview.specializations].filter((x) => !x.certificate);
  const claimable = pending.some((x) => x.verdict.eligible);
  if (!mine.length && !pending.length) return null;

  return (
    <section className="space-y-6" aria-labelledby="certificates-title">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 id="certificates-title" className="text-2xl font-bold">
          {t.mineTitle}
        </h2>
        <Link href={routes.certificates(locale)} className="text-sm font-semibold underline">
          {t.howLink}
        </Link>
      </div>

      {!hasName ? (
        <CertificateNameForm
          initial=""
          labels={{
            lead: t.needName,
            label: t.nameLabel,
            save: t.saveName,
            saved: t.savedName,
            invalid: t.nameInvalid,
          }}
        />
      ) : null}

      {mine.length ? (
        <ul className="grid gap-3 md:grid-cols-2">
          {mine.map((c) => (
            <li key={c.code}>
              <Link
                href={routes.certificate(locale, c.code)}
                className={`card card-hover flex items-center gap-4 p-5 ${c.revoked ? 'opacity-60' : ''}`}
              >
                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-sun-soft">
                  <Award className="size-6 text-sun-strong" aria-hidden />
                </span>
                <span className="min-w-0">
                  <span className="block text-xs uppercase tracking-wide text-muted">
                    {c.kind === 'PATH' ? t.pathTitle : t.specTitle}
                  </span>
                  <span className="block font-bold">{c.title}</span>
                  <span className="block font-mono text-xs text-muted">
                    {c.code} · {formatDate(c.issuedAt, locale)}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}

      {pending.length ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-xl font-bold">{t.progressTitle}</h3>
            {claimable && hasName ? (
              <ClaimCertificatesButton
                labels={{ claim: t.claim, claiming: t.claiming, none: t.claimedNone }}
              />
            ) : null}
          </div>
          <ul className="grid gap-3 lg:grid-cols-2">
            {overview.paths
              .filter((p) => !p.certificate)
              .map((p) => (
                <li key={p.id} className="card p-5">
                  <p className="text-xs uppercase tracking-wide text-muted">{t.pathTitle}</p>
                  <Link href={routes.path(locale, p.slug)} className="font-bold hover:underline">
                    {p.title}
                  </Link>
                  {p.verdict.eligible ? (
                    <span className="ml-2 rounded-full bg-sprout-soft px-2 py-0.5 text-xs font-semibold text-sprout-strong">
                      {t.ready}
                    </span>
                  ) : null}
                  <Bar value={p.verdict.progress} />
                  <Requirements list={p.verdict.requirements} locale={locale} />
                </li>
              ))}
            {overview.specializations
              .filter((s) => !s.certificate)
              .map((s) => (
                <li key={s.id} className="card p-5">
                  <p className="text-xs uppercase tracking-wide text-muted">{t.specTitle}</p>
                  <Link
                    href={routes.specialization(locale, s.slug)}
                    className="font-bold hover:underline"
                  >
                    {s.title}
                  </Link>
                  {s.verdict.eligible ? (
                    <span className="ml-2 rounded-full bg-sprout-soft px-2 py-0.5 text-xs font-semibold text-sprout-strong">
                      {t.ready}
                    </span>
                  ) : null}
                  <Bar value={s.verdict.progress} />
                  <Requirements list={s.verdict.requirements} locale={locale} />
                  <ul className="mt-4 space-y-2 border-t border-line pt-3 text-sm">
                    {s.consolidation.map((c) => (
                      <li key={c.pathKey} className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <Repeat
                          className={`size-4 shrink-0 ${c.done ? 'text-sprout' : 'text-muted'}`}
                          aria-hidden
                        />
                        <span className="font-semibold">{c.title}</span>
                        <span className="text-muted">
                          ·{' '}
                          {c.done
                            ? t.reviewDone
                            : !c.opensAt
                              ? t.reviewPending
                              : new Date(c.opensAt) > new Date()
                                ? fmt(t.reviewOpens, { date: formatDate(c.opensAt, locale) })
                                : null}
                        </span>
                        {!c.done && c.opensAt && new Date(c.opensAt) <= new Date() && c.review ? (
                          <Link
                            href={routes.concept(locale, c.review.courseSlug, c.review.conceptSlug)}
                            className="font-semibold text-sun-strong underline"
                          >
                            {fmt(t.review, { title: c.review.title })}
                          </Link>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
