import { deepEqualTolerant } from '../text';
import type { CodeSpec } from './schema';
import { sortRows } from './sql';

/** ¿La salida coincide con la esperada? En SQL sin ORDER BY exigido, el orden de las filas no cuenta. */
export function sameOutput(
  spec: Pick<CodeSpec, 'language' | 'sql'>,
  actual: unknown,
  expected: unknown,
): boolean {
  if (spec.language === 'sql' && !spec.sql?.orderMatters)
    return deepEqualTolerant(sortRows(actual), sortRows(expected));
  return deepEqualTolerant(actual, expected);
}
