/**
 * Ejecuta `task` sobre cada elemento con, como máximo, `limit` tareas en curso a la vez.
 *
 * Pensado para escrituras contra una base de datos remota: cada consulta paga la latencia
 * de red, así que solaparlas reduce el tiempo total sin superar el pool de conexiones.
 *
 * - Devuelve los resultados en el mismo orden que `items`.
 * - Si una tarea falla, no se lanzan tareas nuevas y se rechaza con el primer error
 *   (las que ya estaban en curso terminan por su cuenta).
 */
export async function mapWithConcurrency<T, R>(
  items: readonly T[],
  limit: number,
  task: (item: T, index: number) => Promise<R>,
): Promise<R[]> {
  const results = new Array<R>(items.length);
  const workers = Math.max(1, Math.min(Math.floor(limit) || 1, items.length));
  let next = 0;
  let failed = false;

  const worker = async () => {
    while (!failed && next < items.length) {
      const index = next++;
      try {
        results[index] = await task(items[index]!, index);
      } catch (error) {
        failed = true;
        throw error;
      }
    }
  };

  await Promise.all(Array.from({ length: workers }, worker));
  return results;
}
