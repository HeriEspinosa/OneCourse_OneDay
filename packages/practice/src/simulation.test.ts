import { describe, expect, it } from 'vitest';
import { compilePractice } from './practice';
import {
  advanceSimulation,
  gradeSimulation,
  renderSimulationView,
  SimulationError,
  splitSimulation,
  startSimulation,
  type SimulationKey,
  type SimulationSpec,
} from './simulation';

const content = {
  title: 'Objeción de precio',
  competencies: [{ id: 'valor', label: 'Valor' }],
  start: 'n1',
  nodes: {
    n1: {
      text: 'El cliente dice: "Es muy caro".',
      choices: [
        {
          text: 'Ofrezco descuento',
          next: 'bad',
          effects: { valor: -1 },
          feedback: 'Cediste margen.',
        },
        { text: 'Pregunto comparado con qué', next: 'n2', effects: { valor: 1 } },
      ],
    },
    n2: {
      text: 'Responde: "Con la competencia".',
      choices: [
        { text: 'Muestro el costo total', next: 'good', effects: { valor: 2 } },
        { text: 'Critico a la competencia', next: 'bad' },
      ],
    },
    good: { text: 'Cierre', ending: { title: 'Venta con margen', score: 1 } },
    bad: { text: 'Fin', ending: { title: 'Venta perdida', score: 0.2 } },
  },
};

function compiled() {
  const result = compilePractice({ type: 'SIMULATION', content: { es: content } });
  expect(result.issues).toEqual([]);
  return {
    spec: result.locales.es!.spec as SimulationSpec,
    key: result.locales.es!.key as SimulationKey,
  };
}

describe('simulation', () => {
  it('la spec pública no contiene el grafo', () => {
    const { spec } = compiled();
    expect(JSON.stringify(spec)).not.toContain('Ofrezco descuento');
    expect(JSON.stringify(spec)).not.toContain('next');
  });

  it('solo expone el nodo actual con ids opacos', () => {
    const { spec, key } = compiled();
    const state = startSimulation(key, 'seed');
    const view = renderSimulationView(spec, key, state);
    expect(view.node.choices).toHaveLength(2);
    expect(JSON.stringify(view)).not.toMatch(/Muestro el costo total|"next"|"effects"|"score"/);
  });

  it('recorre el camino ideal y califica', () => {
    const { spec, key } = compiled();
    let state = startSimulation(key, 'seed');
    const pick = (text: string) => {
      const view = renderSimulationView(spec, key, state);
      const choice = view.node.choices.find((c) => c.text === text)!;
      state = advanceSimulation(key, state, choice.id).state;
    };
    pick('Pregunto comparado con qué');
    pick('Muestro el costo total');
    const result = gradeSimulation(spec, key, state);
    expect(result).toMatchObject({ score: 1, ending: { title: 'Venta con margen' }, steps: 2 });
    expect(result.competencies).toEqual([{ id: 'valor', label: 'Valor', value: 3 }]);
  });

  it('rechaza opciones que no pertenecen al nodo actual', () => {
    const { key } = compiled();
    const state = startSimulation(key, 'seed');
    expect(() => advanceSimulation(key, state, 'forged')).toThrow(SimulationError);
  });

  it('valida el grafo al compilar: ciclos, nodos huérfanos y falta de camino ideal', () => {
    const { issues } = splitSimulation({
      competencies: [],
      start: 'a',
      nodes: {
        a: {
          text: 'a',
          choices: [
            { text: '1', next: 'b', effects: {} },
            { text: '2', next: 'a', effects: {} },
          ],
        },
        b: { text: 'b', choices: [], ending: { title: 'fin', score: 0.5 } },
        z: { text: 'z', choices: [], ending: { title: 'z', score: 0.1 } },
      },
    });
    expect(issues.join('\n')).toMatch(/ciclo detectado: a → a/);
    expect(issues.join('\n')).toMatch(/nodes\.z: inalcanzable/);
    expect(issues.join('\n')).toMatch(/camino ideal/);
  });
});
