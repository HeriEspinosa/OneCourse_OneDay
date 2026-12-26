import { beforeEach, describe, expect, it, vi } from 'vitest';

const { connection, queryRaw, ping } = vi.hoisted(() => ({
  connection: vi.fn(async () => undefined),
  queryRaw: vi.fn(),
  ping: vi.fn(),
}));

vi.mock('next/server', () => ({ connection }));
vi.mock('@one/db', () => ({ getDb: () => ({ $queryRaw: queryRaw }) }));
vi.mock('@upstash/redis', () => ({
  Redis: class {
    ping = ping;
  },
}));

import { GET as live } from './route';
import { GET as ready } from './ready/route';

beforeEach(() => {
  vi.clearAllMocks();
  queryRaw.mockResolvedValue([{ '?column?': 1 }]);
  ping.mockResolvedValue('PONG');
  vi.stubEnv('UPSTASH_REDIS_REST_URL', 'http://redis.test');
  vi.stubEnv('UPSTASH_REDIS_REST_TOKEN', 'token');
});

describe('GET /api/health (ligero)', () => {
  it('responde en cada petición sin tocar la base de datos ni Redis', async () => {
    const res = await live();
    expect(res.status).toBe(200);
    expect(res.headers.get('cache-control')).toContain('no-store');
    expect(await res.json()).toMatchObject({ status: 'ok' });
    expect(connection).toHaveBeenCalledOnce();
    expect(queryRaw).not.toHaveBeenCalled();
    expect(ping).not.toHaveBeenCalled();
  });
});

describe('GET /api/health/ready (completo)', () => {
  it('responde 200 cuando PostgreSQL y Redis funcionan', async () => {
    const res = await ready();
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ status: 'ok', checks: { db: 'ok', redis: 'ok' } });
  });

  it('responde 503 sin filtrar el error si la base de datos falla', async () => {
    queryRaw.mockRejectedValue(new Error('53000: exceeded the quota'));
    const res = await ready();
    expect(res.status).toBe(503);
    const text = await res.text();
    expect(JSON.parse(text)).toMatchObject({ status: 'error', checks: { db: 'error' } });
    expect(text).not.toContain('quota');
  });

  it('se degrada sin caer si solo falla Redis', async () => {
    ping.mockRejectedValue(new Error('timeout'));
    const res = await ready();
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ status: 'degraded', checks: { redis: 'degraded' } });
  });
});
