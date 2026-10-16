import { cn } from './cn';

/**
 * Marca ONE: un sol que nace sobre el horizonte (un día) y el ciclo O·N·E.
 * El círculo es la "O" de Objetivo.
 */
export function LogoMark({ className, title }: { className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn('shrink-0', className)} role={title ? 'img' : undefined} aria-hidden={title ? undefined : true}>
      {title ? <title>{title}</title> : null}
      <circle cx="16" cy="18" r="9" fill="var(--sun)" />
      <rect x="2" y="21" width="28" height="3" rx="1.5" fill="var(--ink)" />
      <rect x="9" y="27" width="14" height="2.5" rx="1.25" fill="var(--ink)" opacity="0.35" />
    </svg>
  );
}

export function Logo({ className, name = 'OneCourse OneDay' }: { className?: string; name?: string }) {
  const [first, second] = name.split(' ');
  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <LogoMark className="size-7" />
      <span className="font-display text-[1.05rem] leading-none tracking-tight">
        <span className="font-extrabold">{first}</span>
        {second ? <span className="hidden font-medium text-[var(--muted)] sm:inline"> {second}</span> : null}
      </span>
    </span>
  );
}

/** Insignia del ciclo O·N·E (se usa en tarjetas y en el riel de progreso). */
export function OneCycle({ active, done = [], className }: { active?: 'O' | 'N' | 'E'; done?: Array<'O' | 'N' | 'E'>; className?: string }) {
  const phases = [
    { key: 'O', color: 'var(--sun)' },
    { key: 'N', color: 'var(--sky)' },
    { key: 'E', color: 'var(--sprout)' },
  ] as const;
  return (
    <span className={cn('inline-flex items-center gap-1 font-display text-xs font-extrabold', className)} aria-hidden="true">
      {phases.map((p) => {
        const isDone = done.includes(p.key);
        const isActive = active === p.key;
        return (
          <span
            key={p.key}
            className="grid size-5 place-items-center rounded-full border transition-colors"
            style={{
              borderColor: p.color,
              background: isDone || isActive ? p.color : 'transparent',
              color: isDone || isActive ? 'var(--paper)' : p.color,
            }}
          >
            {p.key}
          </span>
        );
      })}
    </span>
  );
}
