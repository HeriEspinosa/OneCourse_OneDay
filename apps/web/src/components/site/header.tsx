import Link from 'next/link';
import { ChevronDown, Heart, Menu } from 'lucide-react';
import { BRAND, TAXONOMY_KINDS } from '@one/core';
import { Logo } from '@one/ui';
import { getT } from '@/i18n/server';
import { routes } from '@/lib/routes';
import { DropdownDetails } from './dropdown-details';
import { LocaleSwitcher } from './locale-switcher';
import { SearchPalette } from './search-palette';
import { ThemeToggle } from './theme-toggle';
import { UserMenu } from './user-menu';

/** Encabezado estático (sin datos por usuario): el menú de usuario se hidrata en el cliente. */
export async function Header() {
  const { locale, t } = await getT();
  const explore = [
    { href: routes.courses(locale), label: t.nav.courses },
    { href: routes.paths(locale), label: t.nav.paths },
    { href: routes.specializations(locale), label: t.nav.specializations },
    ...TAXONOMY_KINDS.map((kind) => ({
      href: routes.terms(locale, kind),
      label: t.terms.plural[kind],
    })),
  ];

  const userLabels = {
    signIn: t.nav.signIn,
    signOut: t.nav.signOut,
    myLearning: t.nav.myLearning,
    studio: t.nav.studio,
    admin: t.nav.admin,
    roles: t.nav.roles,
  };
  const userRoutes = {
    signIn: routes.signIn(locale),
    learning: routes.learning(locale),
    studio: routes.studio(locale),
    admin: routes.studio(locale, 'system'),
  };

  const donateLabel = locale === 'en' ? 'Support the project' : 'Apoyar el proyecto';

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-paper print:hidden">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-paper"
      >
        {t.nav.skip}
      </a>
      <div className="container-one flex h-16 items-center gap-1.5 sm:gap-3">
        <Link href={routes.home(locale)} aria-label={BRAND.name} className="shrink-0 sm:mr-2">
          <Logo name={BRAND.name} compactName={BRAND.compactName} responsive />
        </Link>

        <nav
          aria-label={t.nav.explore}
          className="hidden items-center gap-1 text-[0.95rem] font-medium lg:flex"
        >
          <DropdownDetails className="group relative">
            <summary className="flex cursor-pointer list-none items-center gap-1 rounded-full px-3 py-2 text-ink-soft hover:bg-card hover:text-ink [&::-webkit-details-marker]:hidden">
              {t.nav.explore}{' '}
              <ChevronDown className="size-4 transition group-open:rotate-180" aria-hidden />
            </summary>
            <div className="card absolute left-0 top-12 grid w-[30rem] grid-cols-2 gap-1 p-2 shadow-one">
              {explore.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded-lg px-3 py-2 text-ink-soft hover:bg-paper hover:text-ink"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </DropdownDetails>
          <Link
            href={routes.courses(locale)}
            className="rounded-full px-3 py-2 text-ink-soft hover:bg-card hover:text-ink"
          >
            {t.nav.courses}
          </Link>
          <Link
            href={routes.paths(locale)}
            className="rounded-full px-3 py-2 text-ink-soft hover:bg-card hover:text-ink"
          >
            {t.nav.paths}
          </Link>
          <Link
            href={routes.method(locale)}
            className="rounded-full px-3 py-2 font-semibold text-sun-strong hover:bg-sun-soft"
          >
            {t.nav.method}
          </Link>
        </nav>

        <div className="ml-auto flex items-center gap-1 sm:gap-1.5">
          <SearchPalette
            locale={locale}
            labels={{
              ...t.search,
              button: t.nav.search,
              placeholder: t.search.placeholder,
              typesLabels: t.search.types,
            }}
            searchPage={routes.search(locale)}
          />
          <LocaleSwitcher locale={locale} label={t.nav.language} />
          <ThemeToggle label={t.nav.theme} />
          <Link
            href={routes.donate(locale)}
            aria-label={donateLabel}
            title={donateLabel}
            className="grid size-9 place-items-center rounded-full text-sun-strong transition hover:bg-sun-soft sm:size-10"
          >
            <Heart className="size-[1.1rem] sm:size-[1.15rem]" aria-hidden />
          </Link>
          <UserMenu labels={userLabels} routes={userRoutes} />
          <DropdownDetails className="group relative lg:hidden">
            <summary
              className="grid size-9 cursor-pointer list-none place-items-center rounded-full hover:bg-card sm:size-10 [&::-webkit-details-marker]:hidden"
              aria-label={t.nav.menu}
            >
              <Menu className="size-5" aria-hidden />
            </summary>
            <nav
              aria-label={t.nav.menu}
              className="card absolute right-0 top-12 grid w-64 gap-1 p-2 shadow-one"
            >
              {explore.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded-lg px-3 py-2 text-ink-soft hover:bg-paper hover:text-ink"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href={routes.method(locale)}
                className="rounded-lg px-3 py-2 font-semibold text-sun-strong hover:bg-sun-soft"
              >
                {t.nav.method}
              </Link>
            </nav>
          </DropdownDetails>
        </div>
      </div>
    </header>
  );
}
