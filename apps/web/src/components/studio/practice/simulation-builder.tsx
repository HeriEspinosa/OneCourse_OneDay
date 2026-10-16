'use client';

import { useState } from 'react';
import { Flag, GitBranch, Plus, Trash2, X } from 'lucide-react';
import { newNodeId, removeNode, renameNode, type SimChoice, type SimContent, type SimNode } from './model';
import { SimGraph } from './sim-graph';

interface Props {
  content: SimContent;
  threshold: number;
  onChange: (content: SimContent) => void;
}

const NEW = '__nuevo__';

export function SimulationBuilder({ content, threshold, onChange }: Props) {
  const sim: SimContent = { ...content, nodes: content.nodes ?? {}, competencies: content.competencies ?? [] };
  const ids = Object.keys(sim.nodes);
  const [selected, setSelected] = useState<string>(sim.start || ids[0] || '');
  const node = sim.nodes[selected];

  const setNode = (id: string, next: SimNode) => onChange({ ...sim, nodes: { ...sim.nodes, [id]: next } });
  const addNode = (ending = false): string => {
    const id = newNodeId(sim.nodes, ending ? 'final' : 'nodo');
    const fresh: SimNode = ending ? { text: 'Fin.', ending: { title: 'Resultado', score: 1 } } : { text: '', choices: [] };
    onChange({ ...sim, nodes: { ...sim.nodes, [id]: fresh }, start: sim.start || id });
    return id;
  };
  /** Crea un nodo nuevo y enlaza la opción en UNA sola actualización (evita perder cambios). */
  const linkNew = (choiceIndex: number, ending: boolean) => {
    const current = sim.nodes[selected];
    if (!current) return;
    const id = newNodeId(sim.nodes, ending ? 'final' : 'nodo');
    const fresh: SimNode = ending ? { text: 'Fin.', ending: { title: 'Resultado', score: 1 } } : { text: '', choices: [] };
    const choices = (current.choices ?? []).map((c, j) => (j === choiceIndex ? { ...c, next: id } : c));
    onChange({ ...sim, nodes: { ...sim.nodes, [selected]: { ...current, choices }, [id]: fresh } });
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="font-semibold">Título del escenario</span>
          <input className="input mt-1" value={sim.title ?? ''} onChange={(e) => onChange({ ...sim, title: e.target.value })} />
        </label>
        <label className="block text-sm">
          <span className="font-semibold">Contexto inicial</span>
          <input className="input mt-1" value={sim.intro ?? ''} onChange={(e) => onChange({ ...sim, intro: e.target.value })} />
        </label>
      </div>

      <fieldset className="rounded-xl border border-line bg-card p-3">
        <legend className="px-1 text-sm font-semibold">Competencias que se miden</legend>
        <div className="flex flex-wrap gap-2">
          {sim.competencies!.map((c, i) => (
            <span key={i} className="flex items-center gap-1 rounded-full border border-line bg-paper py-1 pl-2 pr-1 text-sm">
              <input className="w-20 bg-transparent font-mono text-xs outline-none" value={c.id} onChange={(e) => onChange({ ...sim, competencies: sim.competencies!.map((x, j) => (j === i ? { ...x, id: e.target.value.replace(/\W/g, '') } : x)) })} aria-label="Id de competencia" />
              <input className="w-36 bg-transparent outline-none" value={c.label} onChange={(e) => onChange({ ...sim, competencies: sim.competencies!.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)) })} aria-label="Nombre de competencia" />
              <button type="button" aria-label="Quitar competencia" onClick={() => onChange({ ...sim, competencies: sim.competencies!.filter((_, j) => j !== i) })} className="grid size-6 place-items-center rounded-full hover:bg-danger-soft">
                <X className="size-3.5" />
              </button>
            </span>
          ))}
          <button type="button" className="chip hover:border-ink" onClick={() => onChange({ ...sim, competencies: [...sim.competencies!, { id: `comp${sim.competencies!.length + 1}`, label: 'Nueva competencia' }] })}>
            + Competencia
          </button>
        </div>
      </fieldset>

      <SimGraph sim={sim} selected={selected} threshold={threshold} onSelect={setSelected} />

      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="font-semibold">Nodos:</span>
        {ids.map((id) => (
          <button key={id} type="button" onClick={() => setSelected(id)} className={`rounded-full border px-2.5 py-0.5 font-mono text-xs ${selected === id ? 'border-ink bg-ink text-paper' : 'border-line bg-card'}`}>
            {id}
          </button>
        ))}
        <button type="button" className="chip hover:border-ink" onClick={() => setSelected(addNode(false))}>
          <GitBranch className="size-3.5" /> Decisión
        </button>
        <button type="button" className="chip hover:border-ink" onClick={() => setSelected(addNode(true))}>
          <Flag className="size-3.5" /> Final
        </button>
        <label className="ml-auto flex items-center gap-2">
          Inicio
          <select className="input !w-auto !py-1 font-mono text-xs" value={sim.start} onChange={(e) => onChange({ ...sim, start: e.target.value })}>
            {ids.map((id) => (
              <option key={id} value={id}>
                {id}
              </option>
            ))}
          </select>
        </label>
      </div>

      {node ? (
        <div className="rounded-2xl border border-line-strong bg-card p-4">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <input
              key={selected}
              className="input !w-44 !py-1.5 font-mono text-sm"
              defaultValue={selected}
              aria-label="Id del nodo"
              onBlur={(e) => {
                const to = e.target.value.trim().replace(/\W/g, '_');
                if (to && to !== selected && !sim.nodes[to]) {
                  onChange(renameNode(sim, selected, to));
                  setSelected(to);
                } else e.target.value = selected;
              }}
            />
            <div className="flex rounded-full border border-line p-0.5 text-sm" role="radiogroup" aria-label="Tipo de nodo">
              {(['decision', 'ending'] as const).map((kind) => {
                const active = kind === 'ending' ? Boolean(node.ending) : !node.ending;
                return (
                  <button
                    key={kind}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() =>
                      setNode(selected, kind === 'ending' ? { text: node.text || 'Fin.', ending: node.ending ?? { title: 'Resultado', score: 1 } } : { text: node.text, choices: node.choices ?? [] })
                    }
                    className={`rounded-full px-3 py-1 ${active ? 'bg-ink text-paper' : 'text-muted'}`}
                  >
                    {kind === 'ending' ? 'Final' : 'Decisión'}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              className="ml-auto inline-flex items-center gap-1 text-sm text-danger hover:underline"
              onClick={() => {
                onChange(removeNode(sim, selected));
                setSelected(sim.start === selected ? (ids.find((i) => i !== selected) ?? '') : sim.start);
              }}
            >
              <Trash2 className="size-4" /> Eliminar nodo
            </button>
          </div>

          <label className="block text-sm">
            <span className="font-semibold">{node.ending ? 'Texto de cierre' : 'Situación'}</span>
            <textarea className="input mt-1" rows={2} value={node.text} onChange={(e) => setNode(selected, { ...node, text: e.target.value })} />
          </label>

          {node.ending ? (
            <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_14rem]">
              <label className="block text-sm">
                <span className="font-semibold">Título del final</span>
                <input className="input mt-1" value={node.ending.title} onChange={(e) => setNode(selected, { ...node, ending: { ...node.ending!, title: e.target.value } })} />
                <span className="mt-2 block font-semibold">Explicación</span>
                <textarea className="input mt-1" rows={2} value={node.ending.text ?? ''} onChange={(e) => setNode(selected, { ...node, ending: { ...node.ending!, text: e.target.value } })} />
              </label>
              <label className="block text-sm">
                <span className="font-semibold">Puntuación: {Math.round(node.ending.score * 100)} %</span>
                <input type="range" min={0} max={1} step={0.05} value={node.ending.score} onChange={(e) => setNode(selected, { ...node, ending: { ...node.ending!, score: Number(e.target.value) } })} className="mt-3 w-full accent-[var(--sprout)]" />
                <span className="text-xs text-muted">{node.ending.score >= threshold ? 'Aprueba' : 'No aprueba'} (umbral {Math.round(threshold * 100)} %). Debe existir al menos un final al 100 %.</span>
              </label>
            </div>
          ) : (
            <ChoicesEditor
              choices={node.choices ?? []}
              ids={ids.filter((id) => id !== selected)}
              competencies={sim.competencies!}
              onChange={(choices) => setNode(selected, { ...node, choices })}
              onLinkNew={linkNew}
            />
          )}
        </div>
      ) : (
        <p className="text-sm text-muted">Crea el primer nodo de decisión para empezar.</p>
      )}
    </div>
  );
}

function ChoicesEditor({
  choices,
  ids,
  competencies,
  onChange,
  onLinkNew,
}: {
  choices: SimChoice[];
  ids: string[];
  competencies: Array<{ id: string; label: string }>;
  onChange: (choices: SimChoice[]) => void;
  onLinkNew: (choiceIndex: number, ending: boolean) => void;
}) {
  const letters = 'ABCDEFGHIJ';
  const update = (i: number, patch: Partial<SimChoice>) => onChange(choices.map((c, j) => (j === i ? { ...c, ...patch } : c)));
  return (
    <div className="mt-3 space-y-3">
      <p className="text-sm font-semibold">Opciones <span className="font-normal text-muted">(mínimo 2; se barajan en cada intento)</span></p>
      {choices.map((choice, i) => (
        <div key={i} className="rounded-xl border border-line bg-paper p-3">
          <div className="flex items-start gap-2">
            <span className="mt-2 grid size-6 shrink-0 place-items-center rounded-full bg-sky-soft font-display text-xs font-bold text-sky-strong">{letters[i]}</span>
            <textarea className="input !py-1.5" rows={1} value={choice.text} onChange={(e) => update(i, { text: e.target.value })} placeholder="Lo que puede decidir el estudiante" />
            <button type="button" aria-label="Quitar opción" onClick={() => onChange(choices.filter((_, j) => j !== i))} className="mt-1.5 grid size-8 place-items-center rounded-lg text-danger hover:bg-danger-soft">
              <X className="size-4" />
            </button>
          </div>
          <div className="mt-2 grid gap-2 pl-8 sm:grid-cols-2">
            <label className="block text-xs">
              <span className="font-semibold">Lleva a</span>
              <select
                className={`input mt-1 !py-1.5 font-mono text-xs ${choice.next ? '' : 'border-danger'}`}
                value={choice.next}
                onChange={(e) => {
                  if (e.target.value === NEW) onLinkNew(i, false);
                  else if (e.target.value === `${NEW}fin`) onLinkNew(i, true);
                  else update(i, { next: e.target.value });
                }}
              >
                <option value="">— elige —</option>
                {ids.map((id) => (
                  <option key={id} value={id}>
                    {id}
                  </option>
                ))}
                <option value={NEW}>＋ Nueva decisión</option>
                <option value={`${NEW}fin`}>＋ Nuevo final</option>
              </select>
            </label>
            <label className="block text-xs">
              <span className="font-semibold">Consecuencia inmediata</span>
              <input className="input mt-1 !py-1.5 text-sm" value={choice.feedback ?? ''} onChange={(e) => update(i, { feedback: e.target.value })} placeholder="Lo que pasa tras elegir" />
            </label>
            {competencies.length ? (
              <div className="flex flex-wrap gap-3 text-xs sm:col-span-2">
                {competencies.map((c) => (
                  <label key={c.id} className="flex items-center gap-1">
                    {c.label}
                    <input
                      type="number"
                      step={1}
                      className="input !w-16 !py-1 text-xs"
                      value={choice.effects?.[c.id] ?? 0}
                      onChange={(e) => {
                        const value = Number(e.target.value);
                        const effects = { ...(choice.effects ?? {}) };
                        if (value) effects[c.id] = value;
                        else delete effects[c.id];
                        update(i, { effects });
                      }}
                    />
                  </label>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      ))}
      <button type="button" className="text-sm font-semibold text-sky-strong hover:underline" onClick={() => onChange([...choices, { text: '', next: '' }])}>
        <Plus className="mr-1 inline size-4" />
        Opción
      </button>
    </div>
  );
}
