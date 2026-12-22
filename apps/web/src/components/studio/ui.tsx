import { cn } from '@one/ui';
import type { Messages } from '@/i18n';
import { CollapsiblePanel } from './collapsible-panel';

export function Field({
  label,
  hint,
  children,
  className,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={cn('block', className)}>
      <span className="text-sm font-semibold">{label}</span>
      {hint ? <span className="ml-2 text-xs text-muted">{hint}</span> : null}
      <div className="mt-1.5">{children}</div>
    </label>
  );
}

interface PanelBaseProps {
  title: string;
  description?: string;
  children: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}

/** Panel fijo (siempre visible). */
interface StaticPanelProps extends PanelBaseProps {
  id?: string;
  collapsible?: false;
}

/** Panel que se contrae/expande; necesita `id` para el ancla y para recordar su estado. */
interface CollapsiblePanelOptions extends PanelBaseProps {
  id: string;
  collapsible: true;
  defaultOpen?: boolean;
}

/**
 * Sección con título, descripción y acciones. Con `collapsible` se convierte en una
 * sección plegable accesible cuyo estado se recuerda por navegador.
 */
export function Panel(props: StaticPanelProps | CollapsiblePanelOptions) {
  if (props.collapsible) {
    const { collapsible: _collapsible, ...rest } = props;
    return <CollapsiblePanel {...rest} />;
  }
  const { id, title, description, children, actions, className } = props;
  return (
    <section id={id} className={cn('card p-5', className)}>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-display text-lg font-bold">{title}</h2>
          {description ? <p className="mt-0.5 text-sm text-muted">{description}</p> : null}
        </div>
        {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
      </div>
      {children}
    </section>
  );
}

/** Cabecera uniforme para todas las pantallas de Studio y Administración. */
export function PageHeader({
  eyebrow,
  title,
  lead,
  actions,
}: {
  eyebrow?: string;
  title: string;
  lead?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
      <div className="min-w-0">
        {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
        <h1 className="mt-1 text-3xl font-extrabold">{title}</h1>
        {lead ? <p className="mt-1 max-w-2xl text-sm text-muted sm:text-base">{lead}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

/** Tarjeta de métrica (KPI) para el panel de Studio y Analítica. */
export function StatCard({
  label,
  value,
  hint,
  icon,
  tone = 'default',
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon?: React.ReactNode;
  tone?: 'default' | 'sun' | 'sky' | 'sprout' | 'warn';
}) {
  const iconTone: Record<typeof tone, string> = {
    default: 'bg-paper text-ink',
    sun: 'bg-sun-soft text-sun-strong',
    sky: 'bg-sky-soft text-sky-strong',
    sprout: 'bg-sprout-soft text-sprout-strong',
    warn: 'bg-warn-soft text-warn',
  };
  return (
    <div className="card flex items-start justify-between gap-3 p-4">
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</p>
        <p className="mt-1 font-display text-2xl font-extrabold tabular-nums">{value}</p>
        {hint ? <p className="mt-1 text-xs text-muted">{hint}</p> : null}
      </div>
      {icon ? (
        <span
          className={cn('grid size-9 shrink-0 place-items-center rounded-xl', iconTone[tone])}
          aria-hidden
        >
          {icon}
        </span>
      ) : null}
    </div>
  );
}

/** Estado vacío coherente para tablas y bibliotecas sin elementos. */
export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-line bg-paper/60 px-6 py-10 text-center">
      {icon ? (
        <span
          className="mx-auto mb-3 grid size-11 place-items-center rounded-2xl bg-card text-muted shadow-one"
          aria-hidden
        >
          {icon}
        </span>
      ) : null}
      <p className="font-display text-base font-bold">{title}</p>
      {description ? (
        <p className="mx-auto mt-1 max-w-md text-sm text-muted">{description}</p>
      ) : null}
      {action ? <div className="mt-4 flex justify-center">{action}</div> : null}
    </div>
  );
}

/** Barra de progreso accesible (<meter>) estilizada mediante tokens CSS sin estilos inline. */
export function ProgressMeter({
  value,
  max,
  low,
  high,
  optimum,
  label,
  tone,
}: {
  value: number;
  max: number;
  low?: number;
  high?: number;
  optimum?: number;
  label: string;
  tone?: 'sun' | 'sky' | 'danger';
}) {
  const safeMax = Math.max(max, 1);
  const clamped = Math.max(0, Math.min(value, safeMax));
  return (
    <meter
      className="studio-meter"
      data-tone={tone}
      min={0}
      max={safeMax}
      low={low}
      high={high}
      optimum={optimum}
      value={clamped}
      aria-label={label}
    />
  );
}

const STATUS: Record<string, string> = {
  DRAFT: 'bg-paper text-ink-soft',
  REVIEW: 'bg-sky-soft text-sky-strong',
  PUBLISHED: 'bg-sprout-soft text-sprout-strong',
  ARCHIVED: 'bg-danger-soft text-danger',
};

/** Insignia del estado editorial; las etiquetas llegan del diccionario del idioma de la interfaz. */
export function StatusBadge({
  status,
  labels,
}: {
  status: string;
  labels: Messages['studio']['status'];
}) {
  const label = status in labels ? labels[status as keyof typeof labels] : status;
  return (
    <span className={cn('rounded-full px-2.5 py-0.5 text-xs font-semibold', STATUS[status])}>
      {label}
    </span>
  );
}
