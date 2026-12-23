import Link from 'next/link';
import { ChevronRight, Route } from 'lucide-react';
import type { Locale, TaxonomyKind } from '@one/core';
import type { PathCard as Path, TermRef } from '@one/db';
import { fmt, formatMinutes, getMessages } from '@/i18n';
import { routes } from '@/lib/routes';

export function Breadcrumbs({ items }: { items: Array<{ name: string; href?: string }> }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-muted">
      <ol className="flex flex-wrap items-center gap-1">
        {items.map((item, i) => (
          <li key={`${item.name}-${i}`} className="inline-flex items-center gap-1">
            {i > 0 ? <ChevronRight className="size-3.5" aria-hidden /> : null}
            {item.href && i < items.length - 1 ? (
              <Link href={item.href} className="hover:text-ink hover:underline">
                {item.name}
              </Link>
            ) : (
              <span
                aria-current={i === items.length - 1 ? 'page' : undefined}
                className="text-ink-soft"
              >
                {item.name}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

const KIND_STYLE: Record<TaxonomyKind, string> = {
  BRANCH: 'before:bg-ink',
  SECTION: 'before:bg-sky',
  PROFESSION: 'before:bg-sun',
  INDUSTRY: 'before:bg-warn',
  TECHNOLOGY: 'before:bg-sprout',
};

/** Chips del grafo: cada término lleva a su página (todo te lleva a otra cosa). */
export function TermChips({
  terms,
  locale,
  showKind = false,
  scrollOnMobile = false,
}: {
  terms: Array<TermRef & { courseCount?: number }>;
  locale: Locale;
  showKind?: boolean;
  /** En móvil convierte listas extensas de filtros en un carrusel horizontal táctil limpio. */
  scrollOnMobile?: boolean;
}) {
  const t = getMessages(locale);
  return (
    <ul
      className={
        scrollOnMobile
          ? 'flex flex-nowrap gap-2 overflow-x-auto pb-2 md:flex-wrap md:overflow-visible md:pb-0'
          : 'flex flex-wrap gap-2'
      }
    >
      {terms.map((term) => (
        <li key={term.id} className={scrollOnMobile ? 'shrink-0' : undefined}>
          <Link
            href={routes.term(locale, term.kind, term.slug)}
            className={`chip whitespace-nowrap before:size-2 before:shrink-0 before:rounded-full before:content-[''] ${KIND_STYLE[term.kind]}`}
          >
            {showKind ? <span className="text-muted">{t.terms[term.kind]}:</span> : null}
            {term.name}
            {term.courseCount !== undefined ? (
              <span className="text-muted">· {term.courseCount}</span>
            ) : null}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function PathCard({
  path,
  locale,
  headingLevel: Heading = 'h3',
}: {
  path: Path;
  locale: Locale;
  /** `h2` cuando las tarjetas van directamente bajo el título de la página, para no saltar niveles. */
  headingLevel?: 'h2' | 'h3';
}) {
  const t = getMessages(locale);
  return (
    <article className="card card-hover group relative flex flex-col p-5">
      <div className="flex items-center gap-2 text-sky-strong">
        <Route className="size-5" aria-hidden />
        <span className="font-display text-sm font-bold">
          {fmt(t.paths.days, { n: path.courseCount })}
        </span>
        <span className="text-sm text-muted">· {formatMinutes(path.minutes, locale)}</span>
      </div>
      <Heading className="mt-3 text-xl font-bold">
        <Link href={routes.path(locale, path.slug)} className="after:absolute after:inset-0">
          {path.title}
        </Link>
      </Heading>
      <p className="mt-2 text-[0.95rem] text-muted">{path.summary}</p>
      <div className="mt-auto flex gap-1 pt-5" aria-hidden>
        {Array.from({ length: path.courseCount }, (_, i) => (
          <span
            key={i}
            className="h-1.5 flex-1 rounded-full bg-sky/30 group-hover:bg-sky"
            style={{ transitionDelay: `${i * 60}ms` }}
          />
        ))}
      </div>
    </article>
  );
}

export function SectionTitle({
  title,
  lead,
  action,
}: {
  title: string;
  lead?: string;
  action?: { href: string; label: string };
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 className="text-2xl font-bold sm:text-3xl">{title}</h2>
        {lead ? <p className="mt-1 text-muted">{lead}</p> : null}
      </div>
      {action ? (
        <Link href={action.href} className="text-sm font-semibold text-ink hover:underline">
          {action.label} →
        </Link>
      ) : null}
    </div>
  );
}

export function PageHero({
  eyebrow,
  title,
  lead,
  children,
}: {
  eyebrow?: string;
  title: string;
  lead?: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="sunrise border-b border-line">
      <div className="container-one py-12 sm:py-16">
        {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
        <h1 className="mt-2 max-w-3xl text-4xl font-extrabold sm:text-5xl">{title}</h1>
        {lead ? <p className="mt-4 max-w-2xl text-lg text-muted">{lead}</p> : null}
        {children}
      </div>
    </section>
  );
}
