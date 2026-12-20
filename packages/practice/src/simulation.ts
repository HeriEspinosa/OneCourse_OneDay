import { z } from 'zod';
import { createRng } from './rng';

/**
 * Simulación: escenario ramificado (grafo acíclico de decisiones).
 * El grafo completo es SECRETO: el navegador solo recibe el nodo actual
 * y el servidor valida cada transición contra el estado del intento.
 */

const choiceSchema = z.object({
  text: z.string().min(1),
  next: z.string().min(1),
  effects: z.record(z.string(), z.number()).default({}),
  feedback: z.string().optional(),
});

const nodeSchema = z.object({
  text: z.string().min(1),
  choices: z.array(choiceSchema).default([]),
  ending: z
    .object({
      title: z.string().min(1),
      text: z.string().optional(),
      score: z.number().min(0).max(1),
    })
    .optional(),
});

export const simulationAuthoringSchema = z.object({
  title: z.string().optional(),
  intro: z.string().optional(),
  competencies: z.array(z.object({ id: z.string().min(1), label: z.string().min(1) })).default([]),
  start: z.string().min(1),
  nodes: z.record(z.string(), nodeSchema),
});

export type SimulationAuthoring = z.infer<typeof simulationAuthoringSchema>;

export interface SimulationSpec {
  kind: 'SIMULATION';
  title?: string;
  intro?: string;
  competencies: Array<{ id: string; label: string }>;
}

export interface SimulationKey {
  kind: 'SIMULATION';
  start: string;
  nodes: SimulationAuthoring['nodes'];
}

export function splitSimulation(authoring: SimulationAuthoring): {
  spec: SimulationSpec;
  key: SimulationKey;
  issues: string[];
} {
  const issues: string[] = [];
  const { nodes, start } = authoring;
  const competencyIds = new Set(authoring.competencies.map((c) => c.id));

  if (!nodes[start]) issues.push(`start: el nodo "${start}" no existe`);

  for (const [id, node] of Object.entries(nodes)) {
    if (node.ending && node.choices.length)
      issues.push(`nodes.${id}: un final no puede tener opciones`);
    if (!node.ending && node.choices.length < 2)
      issues.push(`nodes.${id}: un nodo de decisión necesita al menos 2 opciones`);
    node.choices.forEach((choice, i) => {
      if (!nodes[choice.next])
        issues.push(`nodes.${id}.choices[${i}].next: el nodo "${choice.next}" no existe`);
      for (const comp of Object.keys(choice.effects)) {
        if (!competencyIds.has(comp))
          issues.push(`nodes.${id}.choices[${i}].effects: competencia "${comp}" no declarada`);
      }
    });
  }

  // Acíclico y sin nodos inalcanzables.
  if (nodes[start]) {
    const state = new Map<string, 'visiting' | 'done'>();
    const visit = (id: string, trail: string[]) => {
      if (state.get(id) === 'done') return;
      if (state.get(id) === 'visiting') {
        issues.push(`ciclo detectado: ${[...trail, id].join(' → ')}`);
        return;
      }
      state.set(id, 'visiting');
      for (const choice of nodes[id]?.choices ?? [])
        if (nodes[choice.next]) visit(choice.next, [...trail, id]);
      state.set(id, 'done');
    };
    visit(start, []);
    for (const id of Object.keys(nodes))
      if (!state.has(id)) issues.push(`nodes.${id}: inalcanzable desde "${start}"`);
  }

  if (!Object.values(nodes).some((n) => n.ending && n.ending.score >= 0.999)) {
    issues.push('la simulación necesita al menos un final con score 1 (camino ideal)');
  }

  return {
    spec: {
      kind: 'SIMULATION',
      title: authoring.title,
      intro: authoring.intro,
      competencies: authoring.competencies,
    },
    key: { kind: 'SIMULATION', start, nodes },
    issues,
  };
}

// ─── Estado del intento (solo servidor) ───────────────────────────────────

export interface SimulationState {
  kind: 'SIMULATION';
  seed: string;
  nodeId: string;
  step: number;
  /** id opaco → índice de opción, para el nodo actual. */
  choices: Array<[string, number]>;
  path: Array<{ nodeId: string; choice: number }>;
  scores: Record<string, number>;
  finished: boolean;
}

export interface SimulationView {
  kind: 'SIMULATION';
  title?: string;
  intro?: string;
  step: number;
  node: { text: string; choices: Array<{ id: string; text: string }> };
  /** Consecuencia de la última decisión (aprendizaje inmediato). */
  consequence?: string;
  ending?: { title: string; text?: string };
}

export interface SimulationResult {
  kind: 'SIMULATION';
  score: number;
  ending: { title: string; text?: string };
  competencies: Array<{ id: string; label: string; value: number }>;
  steps: number;
}

function presentChoices(
  key: SimulationKey,
  seed: string,
  nodeId: string,
  step: number,
): Array<[string, number]> {
  const rng = createRng(`${seed}::${step}::${nodeId}`);
  const count = key.nodes[nodeId]?.choices.length ?? 0;
  return rng
    .shuffle(Array.from({ length: count }, (_, i) => i))
    .map((i) => [rng.id(6), i] as [string, number]);
}

export function startSimulation(key: SimulationKey, seed: string): SimulationState {
  return {
    kind: 'SIMULATION',
    seed,
    nodeId: key.start,
    step: 0,
    choices: presentChoices(key, seed, key.start, 0),
    path: [],
    scores: {},
    finished: Boolean(key.nodes[key.start]?.ending),
  };
}

export function renderSimulationView(
  spec: SimulationSpec,
  key: SimulationKey,
  state: SimulationState,
  consequence?: string,
): SimulationView {
  const node = key.nodes[state.nodeId];
  if (!node) throw new Error(`Nodo ${state.nodeId} no existe`);
  return {
    kind: 'SIMULATION',
    title: spec.title,
    intro: state.step === 0 ? spec.intro : undefined,
    step: state.step,
    node: {
      text: node.text,
      choices: state.choices.map(([id, i]) => ({ id, text: node.choices[i]!.text })),
    },
    consequence,
    ending: node.ending ? { title: node.ending.title, text: node.ending.text } : undefined,
  };
}

export class SimulationError extends Error {}

/** Avanza la simulación. Rechaza cualquier opción que no pertenezca al nodo actual. */
export function advanceSimulation(
  key: SimulationKey,
  state: SimulationState,
  choiceId: string,
): { state: SimulationState; consequence?: string } {
  if (state.finished) throw new SimulationError('La simulación ya terminó');
  const node = key.nodes[state.nodeId];
  const entry = state.choices.find(([id]) => id === choiceId);
  if (!node || !entry) throw new SimulationError('Opción inválida para el nodo actual');
  const choice = node.choices[entry[1]]!;

  const scores = { ...state.scores };
  for (const [comp, delta] of Object.entries(choice.effects))
    scores[comp] = (scores[comp] ?? 0) + delta;

  const step = state.step + 1;
  const nextNode = key.nodes[choice.next]!;
  return {
    consequence: choice.feedback,
    state: {
      ...state,
      nodeId: choice.next,
      step,
      choices: presentChoices(key, state.seed, choice.next, step),
      path: [...state.path, { nodeId: state.nodeId, choice: entry[1] }],
      scores,
      finished: Boolean(nextNode.ending),
    },
  };
}

export function gradeSimulation(
  spec: SimulationSpec,
  key: SimulationKey,
  state: SimulationState,
): SimulationResult {
  const ending = key.nodes[state.nodeId]?.ending;
  if (!state.finished || !ending) throw new SimulationError('La simulación no ha terminado');
  return {
    kind: 'SIMULATION',
    score: ending.score,
    ending: { title: ending.title, text: ending.text },
    competencies: spec.competencies.map((c) => ({ ...c, value: state.scores[c.id] ?? 0 })),
    steps: state.step,
  };
}
