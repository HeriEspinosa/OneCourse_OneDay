import { describe, expect, it } from 'vitest';
import type { CodeRunRequest, CodeRunner } from '../runner';
import { createDockerRunner } from './docker-runner';

const request = (language: CodeRunRequest['language'], code: string): CodeRunRequest => ({
  language,
  code,
  entry: 'one',
  cases: [{ args: [1] }],
  timeoutMs: 1000,
  signature: { params: ['int'], returns: 'int' },
});

/** Runner falso que anota lo que ejecuta y cuántas ejecuciones coinciden en el tiempo. */
function fakeRunner(name: string, failOnce = false) {
  const state = { codes: [] as string[], active: 0, peak: 0 };
  let fail = failOnce;
  const runner: CodeRunner = {
    name,
    isolated: false,
    async run({ code }) {
      state.codes.push(code);
      state.active += 1;
      state.peak = Math.max(state.peak, state.active);
      await new Promise((resolve) => setTimeout(resolve, 5));
      state.active -= 1;
      if (fail) {
        fail = false;
        throw new Error('Docker se detuvo');
      }
      return { cases: [{ ok: true, value: `${name}:${code}`, ms: 1 }] };
    },
  };
  return { runner, state };
}

function setup(failOnce = false) {
  const compiled = fakeRunner('imagen', failOnce);
  const others = fakeRunner('local');
  const runner = createDockerRunner({
    image: 'x',
    compiled: compiled.runner,
    others: others.runner,
  });
  return { runner, compiled: compiled.state, others: others.state };
}

describe('createDockerRunner', () => {
  it('envía Rust, Go y C# a la imagen y el resto al otro runner', async () => {
    const { runner, compiled, others } = setup();
    await Promise.all([
      runner.run(request('rust', 'r')),
      runner.run(request('go', 'g')),
      runner.run(request('csharp', 'c')),
      runner.run(request('javascript', 'j')),
      runner.run(request('sql', 's')),
    ]);
    expect(compiled.codes).toEqual(['r', 'g', 'c']);
    expect(others.codes).toEqual(['j', 's']);
  });

  it('nunca usa dos contenedores a la vez', async () => {
    const { runner, compiled } = setup();
    await Promise.all(['a', 'b', 'c', 'd'].map((code) => runner.run(request('csharp', code))));
    expect(compiled.codes).toHaveLength(4);
    expect(compiled.peak).toBe(1);
  });

  it('no repite una petición idéntica (la misma referencia en es y en)', async () => {
    const { runner, compiled } = setup();
    const [es, en] = await Promise.all([
      runner.run(request('go', 'igual')),
      runner.run(request('go', 'igual')),
    ]);
    expect(es).toEqual(en);
    await runner.run({ ...request('go', 'igual'), cases: [{ args: [2] }] });
    expect(compiled.codes).toEqual(['igual', 'igual']);
  });

  it('un fallo de Docker se propaga, no bloquea la cola y se puede reintentar', async () => {
    const { runner, compiled } = setup(true);
    const failed = runner.run(request('rust', 'x'));
    const next = runner.run(request('rust', 'y'));
    await expect(failed).rejects.toThrow('Docker se detuvo');
    await expect(next).resolves.toMatchObject({ cases: [{ ok: true }] });
    await expect(runner.run(request('rust', 'x'))).resolves.toMatchObject({
      cases: [{ ok: true }],
    });
    expect(compiled.codes).toEqual(['x', 'y', 'x']);
  });
});
