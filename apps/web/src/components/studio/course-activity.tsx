import { CheckCircle2, CloudOff, MessageSquareWarning, Rocket, Send } from 'lucide-react';
import type { ActivityEntry } from '@one/db';

const KIND: Record<ActivityEntry['kind'], { label: string; icon: typeof Send; tone: string }> = {
  SUBMITTED: { label: 'envió a revisión', icon: Send, tone: 'text-sky-strong' },
  CHANGES_REQUESTED: { label: 'pidió cambios', icon: MessageSquareWarning, tone: 'text-warn' },
  APPROVED: { label: 'aprobó', icon: CheckCircle2, tone: 'text-sprout-strong' },
  PUBLISHED: { label: 'publicó', icon: Rocket, tone: 'text-sprout-strong' },
  UNPUBLISHED: { label: 'despublicó', icon: CloudOff, tone: 'text-danger' },
};

const when = new Intl.DateTimeFormat('es', { dateStyle: 'medium', timeStyle: 'short' });
const VISIBLE = 6;

function EntryList({ entries }: { entries: ActivityEntry[] }) {
  return (
    <ol className="space-y-3">
      {entries.map((entry) => {
        const kind = KIND[entry.kind];
        const Icon = kind.icon;
        return (
          <li key={entry.id} className="flex gap-3 text-sm">
            <Icon className={`mt-0.5 size-4 shrink-0 ${kind.tone}`} aria-hidden />
            <div className="min-w-0">
              <p>
                <span className="font-semibold">{entry.actor ? entry.actor.name || entry.actor.email : 'Alguien'}</span> {kind.label}{' '}
                <time className="text-muted" dateTime={entry.createdAt.toISOString()}>
                  · {when.format(entry.createdAt)}
                </time>
              </p>
              {entry.note ? <p className="mt-1 whitespace-pre-wrap rounded-lg bg-paper px-3 py-2 text-ink-soft">{entry.note}</p> : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/** Historia editorial del curso: quién hizo qué, cuándo y con qué nota. */
export function CourseActivity({ entries }: { entries: ActivityEntry[] }) {
  if (!entries.length) return null;
  return (
    <section aria-labelledby="activity-title" className="mt-6 border-t border-line pt-4">
      <h3 id="activity-title" className="mb-3 text-sm font-bold uppercase tracking-wider text-muted">
        Actividad
      </h3>
      <EntryList entries={entries.slice(0, VISIBLE)} />
      {entries.length > VISIBLE ? (
        <details className="mt-3">
          <summary className="cursor-pointer text-sm font-semibold text-muted hover:text-ink">Ver {entries.length - VISIBLE} más</summary>
          <div className="mt-3">
            <EntryList entries={entries.slice(VISIBLE)} />
          </div>
        </details>
      ) : null}
    </section>
  );
}
