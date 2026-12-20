'use client';

import { Moon, Sun } from 'lucide-react';

export function ThemeToggle({ label }: { label: string }) {
  const toggle = () => {
    const root = document.documentElement;
    const current =
      root.dataset.theme ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    const next = current === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try {
      localStorage.setItem('one-theme', next);
    } catch {
      // almacenamiento no disponible: el tema dura solo esta visita
    }
  };
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className="hidden size-10 place-items-center rounded-full text-ink-soft hover:bg-card hover:text-ink sm:grid"
    >
      <Sun className="size-[1.15rem] dark:hidden" aria-hidden />
      <Moon className="hidden size-[1.15rem] dark:block" aria-hidden />
    </button>
  );
}
