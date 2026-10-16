import { LOCALES, TAXONOMY_KINDS } from '@one/core';
import { getDb } from '@one/db';
import { saveTerm } from '@/app/actions/studio';
import { Field, Panel } from '@/components/studio/ui';
import { getMessages } from '@/i18n';
import { getLocale } from '@/i18n/server';

export const instant = false;

export default async function TaxonomyStudio() {
  const locale = await getLocale();
  const t = getMessages(locale);
  const terms = await getDb().taxonomyTerm.findMany({ orderBy: [{ kind: 'asc' }, { order: 'asc' }], include: { translations: true, _count: { select: { courses: true } } } });
  const name = (term: (typeof terms)[number]) => (term.translations.find((x) => x.locale === locale) ?? term.translations[0])?.name ?? term.key;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold">Grafo de aprendizaje</h1>
        <p className="mt-1 text-muted">Ramas → secciones, profesiones, industrias y tecnologías. Cada nodo es una página indexable que conecta cursos y rutas.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-4">
          {TAXONOMY_KINDS.map((kind) => (
            <Panel key={kind} title={t.terms.plural[kind]}>
              <ul className="flex flex-wrap gap-2">
                {terms
                  .filter((term) => term.kind === kind)
                  .map((term) => (
                    <li key={term.id} className="chip" title={term.key}>
                      {name(term)} <span className="text-muted">· {term._count.courses}</span>
                      {term.parentId ? <span className="text-muted">↳ {name(terms.find((p) => p.id === term.parentId)!)}</span> : null}
                    </li>
                  ))}
              </ul>
            </Panel>
          ))}
        </div>

        <Panel title="Añadir o actualizar nodo">
          <form action={saveTerm} className="space-y-3">
            <Field label="Tipo">
              <select name="kind" className="input" required>
                {TAXONOMY_KINDS.map((kind) => (
                  <option key={kind} value={kind}>
                    {t.terms[kind]}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Clave" hint="opcional; reusar una clave actualiza el nodo">
              <input name="key" className="input font-mono text-sm" placeholder="tec/python" />
            </Field>
            <Field label="Padre" hint="para secciones: su rama">
              <select name="parent" className="input">
                <option value="">—</option>
                {terms
                  .filter((term) => term.kind === 'BRANCH')
                  .map((term) => (
                    <option key={term.id} value={term.key}>
                      {name(term)}
                    </option>
                  ))}
              </select>
            </Field>
            {LOCALES.map((l) => (
              <fieldset key={l} className="space-y-2 rounded-xl border border-line p-3">
                <legend className="px-1 text-xs font-bold uppercase">{l}</legend>
                <input name={`name.${l}`} className="input" placeholder="Nombre" required={l === 'es'} />
                <input name={`slug.${l}`} className="input font-mono text-sm" placeholder="slug (opcional)" />
                <textarea name={`description.${l}`} className="input" rows={2} placeholder="Descripción (SEO)" />
              </fieldset>
            ))}
            <button className="btn btn-primary w-full">Guardar nodo</button>
          </form>
        </Panel>
      </div>
    </div>
  );
}
