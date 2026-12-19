import { afterEach, describe, expect, it, vi } from 'vitest';
import { dbPoolMax, normalizeDatabaseUrl, writeConcurrency } from './client';

describe('normalizeDatabaseUrl', () => {
  it.each(['prefer', 'require', 'verify-ca'])(
    'actualiza sslmode=%s a verify-full conservando los demás parámetros',
    (mode) => {
      const input = `postgresql://user:p%40ss@ep-demo-pooler.us-east-2.aws.neon.tech/neondb?sslmode=${mode}&channel_binding=require`;
      expect(normalizeDatabaseUrl(input)).toBe(
        'postgresql://user:p%40ss@ep-demo-pooler.us-east-2.aws.neon.tech/neondb?sslmode=verify-full&channel_binding=require',
      );
    },
  );

  it('no modifica URLs sin sslmode ni modos ya explícitos', () => {
    const local = 'postgresql://one:one@localhost:5440/onecourse';
    const full = 'postgresql://user:pass@host.neon.tech/db?sslmode=verify-full';
    const disabled = 'postgresql://user:pass@localhost:5432/db?sslmode=disable';
    const noVerify = 'postgresql://user:pass@host/db?sslmode=no-verify';

    expect(normalizeDatabaseUrl(local)).toBe(local);
    expect(normalizeDatabaseUrl(full)).toBe(full);
    expect(normalizeDatabaseUrl(disabled)).toBe(disabled);
    expect(normalizeDatabaseUrl(noVerify)).toBe(noVerify);
  });

  it('respeta uselibpqcompat=true cuando el usuario pide semántica libpq explícita', () => {
    const libpq = 'postgresql://user:pass@host/db?uselibpqcompat=true&sslmode=require';
    expect(normalizeDatabaseUrl(libpq)).toBe(libpq);
  });

  it('deja intactos los formatos no URL como sockets Unix', () => {
    const socket = '/var/run/postgresql onecourse';
    expect(normalizeDatabaseUrl(socket)).toBe(socket);
  });
});

describe('dbPoolMax / writeConcurrency', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('usa DB_POOL_MAX y deja una conexión libre para consultas sueltas', () => {
    vi.stubEnv('DB_POOL_MAX', '8');
    expect(dbPoolMax()).toBe(8);
    expect(writeConcurrency()).toBe(7);
  });

  it('valores inválidos vuelven al pool por defecto (5) y nunca baja de 1', () => {
    vi.stubEnv('DB_POOL_MAX', 'abc');
    expect(dbPoolMax()).toBe(5);
    expect(writeConcurrency()).toBe(4);
    vi.stubEnv('DB_POOL_MAX', '1');
    expect(writeConcurrency()).toBe(1);
  });
});
