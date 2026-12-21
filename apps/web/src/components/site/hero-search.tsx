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
      className="mt-8 flex max-w-xl items-center gap-1.5 rounded-full border border-line-strong bg-card p-1 pl-3.5 shadow-one focus-within:border-ink sm:gap-2 sm:p-1.5 sm:pl-5"
    >
      <Search className="size-4 shrink-0 text-muted sm:size-5" aria-hidden />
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
        className="h-10 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted sm:h-11 sm:text-lg"
      />
      <button
        type="submit"
        className="btn btn-primary shrink-0 px-4 py-2 text-sm sm:px-5 sm:py-2.5 sm:text-[0.95rem]"
      >
        {label}
      </button>
    </form>
  );
}
