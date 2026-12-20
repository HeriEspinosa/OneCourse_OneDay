export interface DiffLine {
  op: 'same' | 'add' | 'del';
  text: string;
}

/** Por encima de este tamaño (líneas × líneas) no se busca el diff mínimo: se reemplaza el bloque. */
const MAX_CELLS = 4_000_000;

/** Diff por líneas (LCS) entre dos textos, para comparar revisiones. */
export function diffLines(before: string, after: string): DiffLine[] {
  const a = before.split('\n');
  const b = after.split('\n');

  // Prefijo y sufijo comunes: lo habitual es editar un trozo pequeño de un texto largo.
  let start = 0;
  while (start < a.length && start < b.length && a[start] === b[start]) start++;
  let endA = a.length;
  let endB = b.length;
  while (endA > start && endB > start && a[endA - 1] === b[endB - 1]) {
    endA--;
    endB--;
  }

  const head = a.slice(0, start).map((text): DiffLine => ({ op: 'same', text }));
  const tail = a.slice(endA).map((text): DiffLine => ({ op: 'same', text }));
  const midA = a.slice(start, endA);
  const midB = b.slice(start, endB);

  if (midA.length * midB.length > MAX_CELLS) {
    return [
      ...head,
      ...midA.map((text): DiffLine => ({ op: 'del', text })),
      ...midB.map((text): DiffLine => ({ op: 'add', text })),
      ...tail,
    ];
  }

  // Tabla LCS (de atrás hacia delante) y recorrido.
  const n = midA.length;
  const m = midB.length;
  const lcs = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      lcs[i]![j] =
        midA[i] === midB[j] ? lcs[i + 1]![j + 1]! + 1 : Math.max(lcs[i + 1]![j]!, lcs[i]![j + 1]!);
    }
  }
  const mid: DiffLine[] = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (midA[i] === midB[j]) {
      mid.push({ op: 'same', text: midA[i]! });
      i++;
      j++;
    } else if (lcs[i + 1]![j]! >= lcs[i]![j + 1]!) mid.push({ op: 'del', text: midA[i++]! });
    else mid.push({ op: 'add', text: midB[j++]! });
  }
  while (i < n) mid.push({ op: 'del', text: midA[i++]! });
  while (j < m) mid.push({ op: 'add', text: midB[j++]! });

  return [...head, ...mid, ...tail];
}

/** Resumen de un diff: líneas añadidas y quitadas. */
export function diffStats(diff: DiffLine[]): { added: number; removed: number } {
  return {
    added: diff.filter((d) => d.op === 'add').length,
    removed: diff.filter((d) => d.op === 'del').length,
  };
}
