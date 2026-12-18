import { cn } from '@one/ui';
import type { Messages } from '@/i18n';

export function Field({ label, hint, children, className }: { label: string; hint?: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={cn('block', className)}>
      <span className="text-sm font-semibold">{label}</span>
      {hint ? <span className="ml-2 text-xs text-muted">{hint}</span> : null}
      <div className="mt-1.5">{children}</div>
    </label>
  );
}

export function Panel({ title, children, actions, className }: { title: string; children: React.ReactNode; actions?: React.ReactNode; className?: string }) {
  return (
    <section className={cn('card p-5', className)}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="font-display text-lg font-bold">{title}</h2>
        {actions}
      </div>
      {children}
    </section>
  );
}

const STATUS: Record<string, string> = {
  DRAFT: 'bg-paper text-ink-soft',
  REVIEW: 'bg-sky-soft text-sky-strong',
  PUBLISHED: 'bg-sprout-soft text-sprout-strong',
  ARCHIVED: 'bg-danger-soft text-danger',
};

/** Insignia del estado editorial; las etiquetas llegan del diccionario del idioma de la interfaz. */
export function StatusBadge({ status, labels }: { status: string; labels: Messages['studio']['status'] }) {
  const label = status in labels ? labels[status as keyof typeof labels] : status;
  return <span className={cn('rounded-full px-2.5 py-0.5 text-xs font-semibold', STATUS[status])}>{label}</span>;
}
