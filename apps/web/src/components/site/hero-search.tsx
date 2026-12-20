import { Search } from 'lucide-react';
import type { Locale } from '@one/core';

/** Formulario GET nativo: funciona sin JavaScript y lleva a la página de búsqueda indexable. */
export function HeroSearch({
  placeholder,
  action,
  label,
}: {
  locale: Locale;
  placeholder: string;
  action: string;
  label: string;
}) {
  return (
    <form
      action={action}
      method="get"
      role="search"
      className="mt-8 flex max-w-xl items-center gap-2 rounded-full border border-line-strong bg-card p-1.5 pl-5 shadow-one focus-within:border-ink"
    >
      <Search className="size-5 shrink-0 text-muted" aria-hidden />
      <label htmlFor="hero-q" className="sr-only">
        {label}
      </label>
      <input
        id="hero-q"
        name="q"
        type="search"
        required
        minLength={2}
        placeholder={placeholder}
        className="h-11 w-full bg-transparent text-lg outline-none placeholder:text-muted"
      />
      <button type="submit" className="btn btn-primary">
        {label}
      </button>
    </form>
  );
}
