import { describe, expect, it } from 'vitest';
import { mapWithConcurrency } from './async';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

describe('mapWithConcurrency', () => {
  it('conserva el orden de los resultados aunque terminen desordenadas', async () => {
    const result = await mapWithConcurrency([30, 5, 20, 1], 4, async (ms, i) => {
      await sleep(ms);
      return `${i}:${ms}`;
    });
    expect(result).toEqual(['0:30', '1:5', '2:20', '3:1']);
  });

  it('nunca supera el límite de tareas simultáneas', async () => {
    let running = 0;
    let peak = 0;
    await mapWithConcurrency(
      Array.from({ length: 12 }, (_, i) => i),
      3,
      async () => {
        running++;
        peak = Math.max(peak, running);
        await sleep(5);
        running--;
      },
    );
    expect(peak).toBe(3);
  });

  it('con límite inválido o lista vacía se comporta de forma segura', async () => {
    expect(await mapWithConcurrency([], 4, async () => 1)).toEqual([]);
    expect(await mapWithConcurrency([1, 2], 0, async (x) => x * 2)).toEqual([2, 4]);
  });

  it('al fallar una tarea rechaza con ese error y no lanza tareas nuevas', async () => {
    const started: number[] = [];
    const run = mapWithConcurrency([0, 1, 2, 3, 4, 5], 2, async (i) => {
      started.push(i);
      await sleep(5);
      if (i === 1) throw new Error('falló 1');
      return i;
    });
    await expect(run).rejects.toThrow('falló 1');
    await sleep(30);
    expect(started.length).toBeLessThan(6);
  });
});
