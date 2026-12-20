import { CheckCircle2, CloudOff, MessageSquareWarning, Rocket, Send } from 'lucide-react';
import type { ActivityEntry } from '@one/db';
import { fmt, type Messages } from '@/i18n';

type Labels = Messages['studio']['activity'];

/** Icono y color de cada tipo de evento; el verbo llega del diccionario. */
const KIND: Record<ActivityEntry['kind'], { icon: typeof Send; tone: string }> = {
  SUBMITTED: { icon: Send, tone: 'text-sky-strong' },
  CHANGES_REQUESTED: { icon: MessageSquareWarning, tone: 'text-warn' },
  APPROVED: { icon: CheckCircle2, tone: 'text-sprout-strong' },
  PUBLISHED: { icon: Rocket, tone: 'text-sprout-strong' },
  UNPUBLISHED: { icon: CloudOff, tone: 'text-danger' },
};

const VISIBLE = 6;

interface ListProps {
  entries: ActivityEntry[];
  when: Intl.DateTimeFormat;
  labels: Labels;
  someone: string;
}

function EntryList({ entries, when, labels, someone }: ListProps) {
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
                <span className="font-semibold">
                  {entry.actor ? entry.actor.name || entry.actor.email : someone}
                </span>{' '}
                {labels.kinds[entry.kind]}{' '}
                <time className="text-muted" dateTime={entry.createdAt.toISOString()}>
                  · {when.format(entry.createdAt)}
                </time>
              </p>
              {entry.note ? (
                <p className="mt-1 whitespace-pre-wrap rounded-lg bg-paper px-3 py-2 text-ink-soft">
                  {entry.note}
                </p>
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

interface Props {
  entries: ActivityEntry[];
  /** Idioma de la interfaz: decide los textos y el formato de las fechas. */
  locale: string;
  labels: Labels;
  /** Nombre que se muestra cuando el evento no tiene autor (por ejemplo, una importación). */
  someone: string;
}

/** Historia editorial del curso: quién hizo qué, cuándo y con qué nota. */
export function CourseActivity({ entries, locale, labels, someone }: Props) {
  if (!entries.length) return null;
  const when = new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' });
  const list = { when, labels, someone };
  return (
    <section aria-labelledby="activity-title" className="mt-6 border-t border-line pt-4">
      <h3
        id="activity-title"
        className="mb-3 text-sm font-bold uppercase tracking-wider text-muted"
      >
        {labels.title}
      </h3>
      <EntryList entries={entries.slice(0, VISIBLE)} {...list} />
      {entries.length > VISIBLE ? (
        <details className="mt-3">
          <summary className="cursor-pointer text-sm font-semibold text-muted hover:text-ink">
            {fmt(labels.more, { n: entries.length - VISIBLE })}
          </summary>
          <div className="mt-3">
            <EntryList entries={entries.slice(VISIBLE)} {...list} />
          </div>
        </details>
      ) : null}
    </section>
  );
}
