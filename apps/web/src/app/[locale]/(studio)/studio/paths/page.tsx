import { LOCALES } from '@one/core';
import { getDb } from '@one/db';
import { saveSequence } from '@/app/actions/studio';
import { Field, Panel } from '@/components/studio/ui';
import { getLocale } from '@/i18n/server';

export const instant = false;

function SequenceForm({ kind, itemsHint, items }: { kind: 'path' | 'specialization'; itemsHint: string; items: string[] }) {
  return (
    <form action={saveSequence.bind(null, kind)} className="space-y-3">
      <Field label="Clave" hint="reusar una clave actualiza">
        <input name="key" className="input font-mono text-sm" />
      </Field>
      {LOCALES.map((l) => (
        <fieldset key={l} className="space-y-2 rounded-xl border border-line p-3">
          <legend className="px-1 text-xs font-bold uppercase">{l}</legend>
          <input name={`title.${l}`} className="input" placeholder="Título" required={l === 'es'} />
          <input name={`slug.${l}`} className="input font-mono text-sm" placeholder="slug (opcional)" />
          <textarea name={`summary.${l}`} className="input" rows={2} placeholder="Resumen" />
          {kind === 'specialization' ? <textarea name={`outcomes.${l}`} className="input" rows={2} placeholder="Logros (uno por línea)" /> : null}
        </fieldset>
      ))}
      <Field label={itemsHint} hint="claves en orden, separadas por comas">
        <input name="items" className="input font-mono text-sm" list={`${kind}-items`} required />
        <datalist id={`${kind}-items`}>
          {items.map((i) => (
            <option key={i} value={i} />
          ))}
        </datalist>
      </Field>
      <button className="btn btn-primary w-full">Guardar</button>
    </form>
  );
}

export default async function PathsStudio() {
  const locale = await getLocale();
  const db = getDb();
  const [paths, specs, courses] = await Promise.all([
    db.path.findMany({ orderBy: { order: 'asc' }, include: { translations: true, courses: { orderBy: { order: 'asc' }, include: { course: { select: { key: true } } } } } }),
    db.specialization.findMany({ orderBy: { order: 'asc' }, include: { translations: true, paths: { orderBy: { order: 'asc' }, include: { path: { select: { key: true } } } } } }),
    db.course.findMany({ select: { key: true } }),
  ]);
  const title = (translations: Array<{ locale: string; title: string }>) => (translations.find((t) => t.locale === locale) ?? translations[0])?.title;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold">Rutas y especializaciones</h1>
        <p className="mt-1 text-muted">Una ruta encadena cursos (un día cada uno). Una especialización encadena rutas.</p>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Rutas">
          <ul className="mb-6 space-y-2 text-sm">
            {paths.map((p) => (
              <li key={p.id} className="rounded-xl border border-line p-3">
                <p className="font-semibold">{title(p.translations)}</p>
                <p className="font-mono text-xs text-muted">
                  {p.key}: {p.courses.map((c, i) => `día ${i + 1} ${c.course.key}`).join(' → ')}
                </p>
              </li>
            ))}
          </ul>
          <SequenceForm kind="path" itemsHint="Cursos" items={courses.map((c) => c.key)} />
        </Panel>
        <Panel title="Especializaciones">
          <ul className="mb-6 space-y-2 text-sm">
            {specs.map((s) => (
              <li key={s.id} className="rounded-xl border border-line p-3">
                <p className="font-semibold">{title(s.translations)}</p>
                <p className="font-mono text-xs text-muted">
                  {s.key}: {s.paths.map((p) => p.path.key).join(' → ')}
                </p>
              </li>
            ))}
          </ul>
          <SequenceForm kind="specialization" itemsHint="Rutas" items={paths.map((p) => p.key)} />
        </Panel>
      </div>
    </div>
  );
}
