'use client';

import { ArrowDown, ArrowUp, Copy, Plus, Trash2, X } from 'lucide-react';
import { createRng, evaluate, renderTemplate } from '@one/practice';
import { InlineMd } from '@/components/practice/inline-md';
import { ITEM_KIND_LABEL, ITEM_KINDS, convertItem, newItemId, type ItemKind, type Locale, type QuizContent, type QuizItem } from './model';

interface Props {
  content: QuizContent;
  locale: Locale;
  onChange: (content: QuizContent) => void;
}

const move = <T,>(list: T[], from: number, to: number) => {
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item!);
  return next;
};

export function QuizBuilder({ content, locale, onChange }: Props) {
  const items = content.items ?? [];
  const setItems = (next: QuizItem[]) => onChange({ ...content, items: next });
  const updateItem = (index: number, patch: Partial<QuizItem>) => setItems(items.map((it, i) => (i === index ? { ...it, ...patch } : it)));

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-[1fr_1fr_12rem]">
        <label className="block text-sm">
          <span className="font-semibold">Título de la práctica</span>
          <input className="input mt-1" value={content.title ?? ''} onChange={(e) => onChange({ ...content, title: e.target.value })} />
        </label>
        <label className="block text-sm">
          <span className="font-semibold">Introducción</span>
          <input className="input mt-1" value={content.intro ?? ''} onChange={(e) => onChange({ ...content, intro: e.target.value })} />
        </label>
        <label className="block text-sm">
          <span className="font-semibold">Preguntas por intento</span>
          <input
            type="number"
            min={1}
            max={items.length || 1}
            className="input mt-1"
            value={content.itemsPerAttempt ?? items.length}
            onChange={(e) => onChange({ ...content, itemsPerAttempt: Math.max(1, Number(e.target.value)) })}
          />
          <span className="mt-1 block text-xs text-muted">
            Banco: {items.length}. Cada intento elige {Math.min(content.itemsPerAttempt ?? items.length, items.length)} al azar.
          </span>
        </label>
      </div>

      <ol className="space-y-3">
        {items.map((item, index) => (
          <li key={`${item.id}-${index}`} className="rounded-2xl border border-line bg-card p-4">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="grid size-7 place-items-center rounded-full bg-paper font-display text-sm font-bold">{index + 1}</span>
              <select className="input !w-auto !py-1.5 text-sm" value={item.kind} onChange={(e) => updateItem(index, convertItem(item, e.target.value as ItemKind))} aria-label="Tipo de pregunta">
                {ITEM_KINDS.map((k) => (
                  <option key={k} value={k}>
                    {ITEM_KIND_LABEL[k]}
                  </option>
                ))}
              </select>
              <input className="input !w-28 !py-1.5 font-mono text-xs" value={item.id} onChange={(e) => updateItem(index, { id: e.target.value.toLowerCase().replace(/[^a-z0-9_-]+/g, '-') })} aria-label="Id de la pregunta" title="Id (estable entre idiomas)" />
              <div className="ml-auto flex gap-1">
                <IconButton label="Subir" disabled={index === 0} onClick={() => setItems(move(items, index, index - 1))}>
                  <ArrowUp className="size-4" />
                </IconButton>
                <IconButton label="Bajar" disabled={index === items.length - 1} onClick={() => setItems(move(items, index, index + 1))}>
                  <ArrowDown className="size-4" />
                </IconButton>
                <IconButton label="Duplicar" onClick={() => setItems([...items.slice(0, index + 1), { ...structuredClone(item), id: newItemId(items) }, ...items.slice(index + 1)])}>
                  <Copy className="size-4" />
                </IconButton>
                <IconButton label="Eliminar" danger onClick={() => setItems(items.filter((_, i) => i !== index))}>
                  <Trash2 className="size-4" />
                </IconButton>
              </div>
            </div>

            <label className="block text-sm">
              <span className="font-semibold">Enunciado</span>
              {item.kind === 'numeric' ? <span className="ml-2 text-xs text-muted">Usa {'{variable}'} para insertar valores y {'{=expresión}'} para cálculos.</span> : null}
              <textarea className="input mt-1" rows={2} value={item.prompt} onChange={(e) => updateItem(index, { prompt: e.target.value })} />
            </label>

            <div className="mt-3">
              <ItemAnswerEditor item={item} locale={locale} onChange={(patch) => updateItem(index, patch)} />
            </div>

            <label className="mt-3 block text-sm">
              <span className="font-semibold">Explicación</span>
              <span className="ml-2 text-xs text-muted">Se muestra después de responder.</span>
              <textarea className="input mt-1" rows={2} value={item.explanation ?? ''} onChange={(e) => updateItem(index, { explanation: e.target.value })} />
            </label>
          </li>
        ))}
      </ol>

      <button type="button" className="btn btn-ghost" onClick={() => setItems([...items, convertItem({ id: newItemId(items), kind: 'single', prompt: '' }, 'single')])}>
        <Plus className="size-4" /> Añadir pregunta
      </button>
    </div>
  );
}

function IconButton({ label, onClick, disabled, danger, children }: { label: string; onClick: () => void; disabled?: boolean; danger?: boolean; children: React.ReactNode }) {
  return (
    <button type="button" aria-label={label} title={label} disabled={disabled} onClick={onClick} className={`grid size-8 place-items-center rounded-lg disabled:opacity-30 ${danger ? 'text-danger hover:bg-danger-soft' : 'hover:bg-paper'}`}>
      {children}
    </button>
  );
}

function ItemAnswerEditor({ item, locale, onChange }: { item: QuizItem; locale: Locale; onChange: (patch: Partial<QuizItem>) => void }) {
  switch (item.kind) {
    case 'single':
    case 'multiple': {
      const options = item.options ?? [];
      const setOptions = (next: NonNullable<QuizItem['options']>) => onChange({ options: next });
      return (
        <fieldset>
          <legend className="text-sm font-semibold">
            Opciones <span className="font-normal text-muted">({item.kind === 'single' ? 'marca la correcta' : 'marca todas las correctas'}; se barajan en cada intento)</span>
          </legend>
          <ul className="mt-2 space-y-2">
            {options.map((option, i) => (
              <li key={i} className="flex items-center gap-2">
                <input
                  type={item.kind === 'single' ? 'radio' : 'checkbox'}
                  name={`correct-${item.id}`}
                  checked={Boolean(option.correct)}
                  onChange={() =>
                    setOptions(options.map((o, j) => (item.kind === 'single' ? { ...o, correct: j === i } : j === i ? { ...o, correct: !o.correct } : o)))
                  }
                  className="size-4 accent-[var(--sprout)]"
                  aria-label={`Opción ${i + 1} correcta`}
                />
                <input className="input !py-1.5" value={option.text} onChange={(e) => setOptions(options.map((o, j) => (j === i ? { ...o, text: e.target.value } : o)))} placeholder={`Opción ${i + 1}`} />
                <IconButton label="Quitar opción" disabled={options.length <= 2} onClick={() => setOptions(options.filter((_, j) => j !== i))}>
                  <X className="size-4" />
                </IconButton>
              </li>
            ))}
          </ul>
          <button type="button" className="mt-2 text-sm font-semibold text-sky-strong hover:underline" onClick={() => setOptions([...options, { text: '' }])}>
            + Opción
          </button>
        </fieldset>
      );
    }
    case 'truefalse':
      return (
        <div className="flex items-center gap-2 text-sm">
          <span className="font-semibold">Respuesta correcta:</span>
          {[true, false].map((v) => (
            <button key={String(v)} type="button" onClick={() => onChange({ answer: v })} className={`btn !py-1.5 text-sm ${item.answer === v ? 'btn-primary' : 'btn-ghost'}`}>
              {v ? 'Verdadero' : 'Falso'}
            </button>
          ))}
        </div>
      );
    case 'order': {
      const steps = item.steps ?? [];
      return (
        <fieldset>
          <legend className="text-sm font-semibold">
            Pasos en el orden correcto <span className="font-normal text-muted">(el estudiante los recibe desordenados)</span>
          </legend>
          <ol className="mt-2 space-y-2">
            {steps.map((step, i) => (
              <li key={i} className="flex items-center gap-2">
                <span className="w-5 text-right text-sm font-bold text-muted">{i + 1}.</span>
                <input className="input !py-1.5" value={step} onChange={(e) => onChange({ steps: steps.map((s, j) => (j === i ? e.target.value : s)) })} />
                <IconButton label="Subir" disabled={i === 0} onClick={() => onChange({ steps: move(steps, i, i - 1) })}>
                  <ArrowUp className="size-4" />
                </IconButton>
                <IconButton label="Quitar paso" disabled={steps.length <= 3} onClick={() => onChange({ steps: steps.filter((_, j) => j !== i) })}>
                  <X className="size-4" />
                </IconButton>
              </li>
            ))}
          </ol>
          <button type="button" className="mt-2 text-sm font-semibold text-sky-strong hover:underline" onClick={() => onChange({ steps: [...steps, ''] })}>
            + Paso
          </button>
        </fieldset>
      );
    }
    case 'fill':
      return (
        <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
          <label className="block text-sm">
            <span className="font-semibold">Respuestas aceptadas</span> <span className="text-xs text-muted">(separadas por « | »; se ignoran acentos y espacios)</span>
            <input className="input mt-1 font-mono text-sm" value={(item.accept ?? []).join(' | ')} onChange={(e) => onChange({ accept: e.target.value.split('|').map((s) => s.trim()) })} />
          </label>
          <label className="mt-6 flex items-center gap-2 text-sm">
            <input type="checkbox" checked={Boolean(item.caseSensitive)} onChange={(e) => onChange({ caseSensitive: e.target.checked })} className="size-4" />
            Distinguir mayúsculas
          </label>
        </div>
      );
    case 'numeric':
      return <NumericEditor item={item} locale={locale} onChange={onChange} />;
  }
}

function NumericEditor({ item, locale, onChange }: { item: QuizItem; locale: Locale; onChange: (patch: Partial<QuizItem>) => void }) {
  const vars = item.vars ?? {};
  const entries = Object.entries(vars);
  const setVar = (name: string, patch: Partial<{ name: string; min: number; max: number; step: number }>) => {
    const next: NonNullable<QuizItem['vars']> = {};
    for (const [n, v] of entries) {
      if (n === name) next[patch.name ?? n] = { min: patch.min ?? v.min, max: patch.max ?? v.max, step: patch.step ?? v.step ?? 1 };
      else next[n] = v;
    }
    onChange({ vars: next });
  };

  // Muestra de lo que verá un estudiante (variante aleatoria), para detectar errores al instante.
  const sample = (() => {
    try {
      const rng = createRng(`muestra-${item.id}-${JSON.stringify(vars)}`);
      const values = Object.fromEntries(entries.map(([n, v]) => [n, rng.stepped(v.min, v.max, v.step ?? 1)]));
      return { ok: true as const, prompt: renderTemplate(item.prompt, values, locale), answer: evaluate(String(item.answer ?? ''), values) };
    } catch (error) {
      return { ok: false as const, error: (error as Error).message };
    }
  })();

  return (
    <div className="space-y-3">
      <fieldset>
        <legend className="text-sm font-semibold">
          Variables <span className="font-normal text-muted">(cada intento genera valores distintos)</span>
        </legend>
        <ul className="mt-2 space-y-2">
          {entries.map(([name, v]) => (
            <li key={name} className="flex flex-wrap items-center gap-2 text-sm">
              <input className="input !w-24 !py-1.5 font-mono" defaultValue={name} onBlur={(e) => e.target.value && e.target.value !== name && setVar(name, { name: e.target.value.replace(/\W/g, '') })} aria-label="Nombre" />
              <span className="text-muted">de</span>
              <input type="number" className="input !w-24 !py-1.5" value={v.min} onChange={(e) => setVar(name, { min: Number(e.target.value) })} aria-label="Mínimo" />
              <span className="text-muted">a</span>
              <input type="number" className="input !w-24 !py-1.5" value={v.max} onChange={(e) => setVar(name, { max: Number(e.target.value) })} aria-label="Máximo" />
              <span className="text-muted">paso</span>
              <input type="number" className="input !w-20 !py-1.5" value={v.step ?? 1} onChange={(e) => setVar(name, { step: Number(e.target.value) || 1 })} aria-label="Paso" />
              <IconButton label="Quitar variable" onClick={() => onChange({ vars: Object.fromEntries(entries.filter(([n]) => n !== name)) })}>
                <X className="size-4" />
              </IconButton>
            </li>
          ))}
        </ul>
        <button
          type="button"
          className="mt-2 text-sm font-semibold text-sky-strong hover:underline"
          onClick={() => {
            const letters = 'abcdefghijklmnopqrstuvwxyz'.split('');
            const name = letters.find((l) => !(l in vars)) ?? `v${entries.length}`;
            onChange({ vars: { ...vars, [name]: { min: 1, max: 10, step: 1 } } });
          }}
        >
          + Variable
        </button>
      </fieldset>
      <div className="grid gap-3 sm:grid-cols-[1fr_8rem_8rem]">
        <label className="block text-sm">
          <span className="font-semibold">Fórmula de la respuesta</span>
          <input className="input mt-1 font-mono text-sm" value={String(item.answer ?? '')} onChange={(e) => onChange({ answer: e.target.value })} placeholder="precio * (1 - descuento / 100)" />
        </label>
        <label className="block text-sm">
          <span className="font-semibold">Tolerancia</span>
          <input type="number" step="any" className="input mt-1" value={item.tolerance ?? 0} onChange={(e) => onChange({ tolerance: Number(e.target.value) })} />
        </label>
        <label className="block text-sm">
          <span className="font-semibold">Unidad</span>
          <input className="input mt-1" value={item.unit ?? ''} onChange={(e) => onChange({ unit: e.target.value })} placeholder="USD" />
        </label>
      </div>
      <p className={`rounded-xl px-3 py-2 text-sm ${sample.ok ? 'bg-sky-soft' : 'bg-danger-soft text-danger'}`}>
        {sample.ok ? (
          <>
            <span className="font-semibold">Ejemplo de variante:</span> <InlineMd text={sample.prompt} /> → <span className="font-mono font-semibold">{Number(sample.answer.toFixed(6))}</span>
          </>
        ) : (
          <>Fórmula inválida: {sample.error}</>
        )}
      </p>
    </div>
  );
}
