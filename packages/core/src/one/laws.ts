/**
 * Las tres leyes de ONE, expresadas como límites del sistema.
 *
 *   1. Un concepto  → cada unidad enseña una sola idea (ciclo O·N·E).
 *   2. Una práctica → ningún concepto existe sin su Ejecución.
 *   3. Un día       → ningún curso supera la jornada de aprendizaje.
 */
export interface OneLaws {
  /** Mínimo de conceptos para que un curso tenga sentido como unidad de un día. */
  minConcepts: number;
  /** Máximo de conceptos: más de esto ya no cabe en un día. */
  maxConcepts: number;
  /** Duración máxima total del curso (minutos). Ley "Un día". */
  maxCourseMinutes: number;
  /** Duración máxima de un concepto (minutos): un concepto es una idea, no un capítulo. */
  maxConceptMinutes: number;
  /** Palabras mínimas de la Noción para que exista explicación real. */
  minNotionWords: number;
  /** Longitud máxima del Objetivo: una frase verificable, no un párrafo. */
  maxObjectiveChars: number;
  /** Umbral de dominio por defecto de la Ejecución (0..1). */
  defaultPassThreshold: number;
}

export const ONE_LAWS: Readonly<OneLaws> = Object.freeze({
  minConcepts: 3,
  maxConcepts: 8,
  maxCourseMinutes: 360,
  maxConceptMinutes: 60,
  minNotionWords: 40,
  maxObjectiveChars: 160,
  defaultPassThreshold: 0.8,
});

/** Las fases del ciclo ONE dentro de cada concepto. */
export const ONE_CYCLE = ['objective', 'notion', 'execution'] as const;
export type OneCyclePhase = (typeof ONE_CYCLE)[number];

export const ONE_CYCLE_LETTERS: Record<OneCyclePhase, 'O' | 'N' | 'E'> = {
  objective: 'O',
  notion: 'N',
  execution: 'E',
};
