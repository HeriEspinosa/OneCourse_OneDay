import { cn } from './cn';

/** ViewBox canónico de la marca Impulso O·1. */
export const LOGO_MARK_VIEWBOX = '0 0 64 64';

/**
 * Geometría vectorial única de la marca «Impulso O·1» (OneCourse OneDay):
 * - `ring`: 75 % del anillo en tinta — rigor y conocimiento estructurado.
 * - `impulse`: cuadrante solar superior derecho (25 %, desplazado en diagonal ascendente) —
 *   la chispa de ejecución práctica que cierra y valida el aprendizaje.
 * - `one`: dígito «1» geométrico biselado — un concepto, una práctica, un día.
 */
export const LOGO_MARK_PATHS = {
  ring: 'M56.81 35.61A25.5 25.5 0 1 1 28.39 7.19L29.18 13.64A19 19 0 1 0 50.36 34.82Z',
  impulse: 'M36.41 5.39A25.5 25.5 0 0 1 58.61 27.59L52.16 28.38A19 19 0 0 0 35.62 11.84Z',
  one: 'M23.8 25.8L31.4 19.8H36.6V45.0H30.2V27.6L26.2 30.7L23.8 25.8Z',
} as const;

export interface LogoMarkProps {
  className?: string;
  /** Título accesible. Si se omite, el isotipo se marca como decorativo (`aria-hidden`). */
  title?: string;
  /** `brand` usa los tokens de marca (`--ink` y `--sun`); `mono` hereda `currentColor`. */
  variant?: 'brand' | 'mono';
}

/** Isotipo oficial «Impulso O·1» de OneCourse OneDay. */
export function LogoMark({ className, title, variant = 'brand' }: LogoMarkProps) {
  const isMono = variant === 'mono';
  return (
    <svg
      viewBox={LOGO_MARK_VIEWBOX}
      fill="none"
      className={cn('shrink-0', className)}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
    >
      {title ? <title>{title}</title> : null}
      <path d={LOGO_MARK_PATHS.ring} fill={isMono ? 'currentColor' : 'var(--ink)'} />
      <path
        d={LOGO_MARK_PATHS.impulse}
        fill={isMono ? 'currentColor' : 'var(--sun)'}
        fillOpacity={isMono ? 0.5 : undefined}
      />
      <path d={LOGO_MARK_PATHS.one} fill={isMono ? 'currentColor' : 'var(--ink)'} />
    </svg>
  );
}

export interface LogoProps {
  className?: string;
  name?: string;
  /** Etiqueta compacta para badges o pantallas estrechas (por defecto «ONE»). */
  compactName?: string;
  /** `full` horizontal completo, `compact` versión corta «ONE», `stacked` apilado para portadas. */
  variant?: 'full' | 'compact' | 'stacked';
  /** En modo `full`, cambia automáticamente a `compactName` en móviles estrechos (`< sm`). */
  responsive?: boolean;
  /** Línea descriptiva opcional (recomendada en variante `stacked`). */
  tagline?: string;
  markVariant?: 'brand' | 'mono';
}

/** Imagotipo oficial de OneCourse OneDay con soporte completo, compacto («ONE») y apilado. */
export function Logo({
  className,
  name = 'OneCourse OneDay',
  compactName = 'ONE',
  variant = 'full',
  responsive = false,
  tagline,
  markVariant = 'brand',
}: LogoProps) {
  const [first, ...rest] = name.split(' ');
  const second = rest.join(' ');

  if (variant === 'compact') {
    return (
      <span className={cn('inline-flex items-center gap-2', className)}>
        <LogoMark className="size-7" variant={markVariant} />
        <span className="font-display text-[1.05rem] font-extrabold leading-none tracking-[0.04em] text-ink">
          {compactName}
        </span>
      </span>
    );
  }

  if (variant === 'stacked') {
    return (
      <span className={cn('inline-flex flex-col items-center gap-3 text-center', className)}>
        <LogoMark className="size-14" variant={markVariant} />
        <span className="font-display text-2xl leading-none tracking-[-0.03em]">
          <span className="font-extrabold text-ink">{first}</span>
          {second ? <span className="font-medium text-muted"> {second}</span> : null}
        </span>
        {tagline ? <span className="text-xs text-muted">{tagline}</span> : null}
      </span>
    );
  }

  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <LogoMark className="size-7" variant={markVariant} />
      {responsive ? (
        <>
          <span className="font-display text-[1.05rem] font-extrabold leading-none tracking-[0.04em] text-ink sm:hidden">
            {compactName}
          </span>
          <span className="hidden font-display text-[1.08rem] leading-none tracking-[-0.03em] sm:inline">
            <span className="font-extrabold text-ink">{first}</span>
            {second ? <span className="font-medium text-muted"> {second}</span> : null}
          </span>
        </>
      ) : (
        <span className="font-display text-[1.08rem] leading-none tracking-[-0.03em]">
          <span className="font-extrabold text-ink">{first}</span>
          {second ? <span className="font-medium text-muted"> {second}</span> : null}
        </span>
      )}
    </span>
  );
}

/** Sello oficial de marca para Certificados ONE (verificables y listos para impresión PDF). */
export function CertificateSeal({ className, title }: { className?: string; title?: string }) {
  return (
    <span
      className={cn(
        'mx-auto inline-grid size-20 place-items-center rounded-full border border-line-strong bg-paper shadow-one print:shadow-none',
        className,
      )}
    >
      <LogoMark className="size-12" title={title} />
    </span>
  );
}

const ONE_CYCLE_PHASES = [
  { key: 'O', phaseClass: 'one-phase-o' },
  { key: 'N', phaseClass: 'one-phase-n' },
  { key: 'E', phaseClass: 'one-phase-e' },
] as const;

/** Insignia del ciclo O·N·E con contraste garantizado WCAG AA (sin estilos inline). */
export function OneCycle({
  active,
  done = [],
  className,
}: {
  active?: 'O' | 'N' | 'E';
  done?: Array<'O' | 'N' | 'E'>;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 font-display text-xs font-extrabold',
        className,
      )}
      aria-hidden="true"
    >
      {ONE_CYCLE_PHASES.map((phase) => {
        const filled = done.includes(phase.key) || active === phase.key;
        return (
          <span
            key={phase.key}
            data-filled={filled ? 'true' : 'false'}
            className={cn(
              'one-cycle-pill grid size-5 place-items-center rounded-full border transition-colors',
              phase.phaseClass,
            )}
          >
            {phase.key}
          </span>
        );
      })}
    </span>
  );
}
