'use client';

import { useMemo } from 'react';
import type { Messages } from '@/i18n';
import type { SimContent } from './model';

const W = 168;
const H = 58;
const GAP_X = 64;
const GAP_Y = 22;

interface Layout {
  pos: Map<string, { x: number; y: number; col: number }>;
  width: number;
  height: number;
  backEdges: Set<string>;
  unreachable: Set<string>;
}

/** Capas por camino más largo desde el inicio: las decisiones fluyen de izquierda a derecha. */
function layout(sim: SimContent): Layout {
  const depth = new Map<string, number>();
  const backEdges = new Set<string>();
  const visiting = new Set<string>();

  const visit = (id: string, d: number) => {
    if (!sim.nodes[id]) return;
    if (visiting.has(id)) return;
    if ((depth.get(id) ?? -1) >= d) return;
    depth.set(id, d);
    visiting.add(id);
    for (const choice of sim.nodes[id]!.choices ?? []) {
      if (visiting.has(choice.next)) backEdges.add(`${id}->${choice.next}`);
      else visit(choice.next, d + 1);
    }
    visiting.delete(id);
  };
  if (sim.nodes[sim.start]) visit(sim.start, 0);

  const maxDepth = Math.max(0, ...depth.values());
  const unreachable = new Set(Object.keys(sim.nodes).filter((id) => !depth.has(id)));
  unreachable.forEach((id) => depth.set(id, maxDepth + 1));

  const columns = new Map<number, string[]>();
  for (const id of Object.keys(sim.nodes)) {
    const col = depth.get(id)!;
    columns.set(col, [...(columns.get(col) ?? []), id]);
  }
  const pos = new Map<string, { x: number; y: number; col: number }>();
  let rows = 0;
  for (const [col, ids] of columns) {
    ids.forEach((id, row) =>
      pos.set(id, { x: 12 + col * (W + GAP_X), y: 12 + row * (H + GAP_Y), col }),
    );
    rows = Math.max(rows, ids.length);
  }
  const cols = Math.max(...columns.keys(), 0) + 1;
  return {
    pos,
    width: 24 + cols * W + (cols - 1) * GAP_X,
    height: 24 + rows * H + (rows - 1) * GAP_Y,
    backEdges,
    unreachable,
  };
}

function endingColor(score: number, threshold: number) {
  if (score >= threshold) return { stroke: 'var(--sprout)', fill: 'var(--sprout-soft)' };
  if (score >= 0.4) return { stroke: 'var(--warn)', fill: 'var(--warn-soft)' };
  return { stroke: 'var(--danger)', fill: 'var(--danger-soft)' };
}

export function SimGraph({
  sim,
  selected,
  threshold,
  labels: t,
  onSelect,
}: {
  sim: SimContent;
  selected?: string;
  threshold: number;
  /** Textos del grafo y su leyenda (se reutilizan los del constructor de simulaciones). */
  labels: Pick<
    Messages['studio']['sim'],
    'graph' | 'legendStart' | 'legendDecision' | 'legendPass' | 'legendPartial' | 'legendFail'
  >;
  onSelect: (id: string) => void;
}) {
  const g = useMemo(() => layout(sim), [sim]);
  const letters = 'ABCDEFGHIJ';

  return (
    <div className="overflow-x-auto rounded-xl border border-line bg-paper">
      <svg width={g.width} height={g.height} role="img" aria-label={t.graph} className="block">
        <defs>
          <marker
            id="arrow"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M0,0 L10,5 L0,10 z" fill="var(--muted)" />
          </marker>
        </defs>
        {Object.entries(sim.nodes).flatMap(([id, node]) =>
          (node.choices ?? []).map((choice, i) => {
            const a = g.pos.get(id);
            const b = g.pos.get(choice.next);
            if (!a || !b) return null;
            const back = g.backEdges.has(`${id}->${choice.next}`);
            const x1 = a.x + W;
            const y1 = a.y + H / 2;
            const x2 = b.x;
            const y2 = b.y + H / 2;
            const mid = (x1 + x2) / 2;
            const d = back
              ? `M${x1},${y1} C${x1 + 60},${y1 - 70} ${x2 - 60},${y2 - 70} ${x2},${y2}`
              : `M${x1},${y1} C${mid},${y1} ${mid},${y2} ${x2},${y2}`;
            return (
              <g key={`${id}-${i}`}>
                <path
                  d={d}
                  fill="none"
                  stroke={back ? 'var(--danger)' : 'var(--line-strong)'}
                  strokeWidth={1.6}
                  strokeDasharray={back ? '5 4' : undefined}
                  markerEnd="url(#arrow)"
                />
                <text
                  x={x1 + 8}
                  y={y1 - 6 + i * 2}
                  fontSize="10"
                  fill="var(--muted)"
                  fontWeight="700"
                >
                  {letters[i]}
                </text>
              </g>
            );
          }),
        )}
        {Object.entries(sim.nodes).map(([id, node]) => {
          const p = g.pos.get(id)!;
          const colors = node.ending
            ? endingColor(node.ending.score, threshold)
            : { stroke: 'var(--sky)', fill: 'var(--card)' };
          const label = node.ending
            ? `${node.ending.title} · ${Math.round(node.ending.score * 100)}%`
            : node.text;
          const isStart = id === sim.start;
          return (
            <g
              key={id}
              transform={`translate(${p.x},${p.y})`}
              onClick={() => onSelect(id)}
              className="cursor-pointer"
              role="button"
              aria-label={`Nodo ${id}`}
            >
              <rect
                width={W}
                height={H}
                rx={12}
                fill={colors.fill}
                stroke={
                  selected === id
                    ? 'var(--ink)'
                    : g.unreachable.has(id)
                      ? 'var(--danger)'
                      : colors.stroke
                }
                strokeWidth={selected === id ? 3 : 1.6}
                strokeDasharray={g.unreachable.has(id) ? '4 3' : undefined}
              />
              <text
                x={10}
                y={18}
                fontSize="10"
                fontWeight="700"
                fill={isStart ? 'var(--sun-strong)' : 'var(--muted)'}
              >
                {isStart ? `▶ ${id}` : id}
              </text>
              <foreignObject x={8} y={22} width={W - 16} height={H - 26}>
                <p
                  style={{
                    fontSize: 11,
                    lineHeight: 1.25,
                    color: 'var(--ink)',
                    overflow: 'hidden',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    margin: 0,
                  }}
                >
                  {label}
                </p>
              </foreignObject>
            </g>
          );
        })}
      </svg>
      <p className="flex flex-wrap gap-x-4 gap-y-1 border-t border-line px-3 py-2 text-xs text-muted">
        <span>{t.legendStart}</span>
        <span className="text-sky-strong">{t.legendDecision}</span>
        <span className="text-sprout-strong">{t.legendPass}</span>
        <span className="text-warn">{t.legendPartial}</span>
        <span className="text-danger">{t.legendFail}</span>
      </p>
    </div>
  );
}
