import { describe, expect, it } from 'vitest';
import { assertLocalTestDatabase, NonLocalTestDatabaseError } from './test-database-guard';

describe('assertLocalTestDatabase', () => {
  it('sin DATABASE_URL no bloquea: los tests de integración se omiten solos', () => {
    expect(() => assertLocalTestDatabase(undefined)).not.toThrow();
    expect(() => assertLocalTestDatabase('')).not.toThrow();
  });

  it.each([
    'postgresql://one:one@localhost:5440/onecourse',
    'postgres://one:one@LOCALHOST:5432/onecourse',
    'postgresql://one:one@127.0.0.1:5432/onecourse',
    'postgresql://one:one@[::1]:5432/onecourse',
    'postgresql://one:one@localhost:5432/onecourse?sslmode=disable',
    'postgresql:///onecourse?host=/var/run/postgresql',
  ])('acepta la base local %s', (url) => {
    expect(() => assertLocalTestDatabase(url)).not.toThrow();
  });

  it.each([
    'postgresql://user:pass@ep-demo-pooler.us-east-2.aws.neon.tech/neondb?sslmode=require',
    'postgresql://user:pass@db.example.com:5432/app',
    'postgresql://user:pass@localhost.example.com:5432/app',
    'postgresql://user:pass@10.0.0.5:5432/app',
    // `pg` usa ?host= por encima del host de la URL.
    'postgresql://user:pass@localhost:5432/app?host=db.example.com',
    // Varios hosts (failover): no se interpreta como URL y se rechaza.
    'postgresql://user:pass@localhost:5432,db.example.com:5432/app',
  ])('rechaza la base remota %s', (url) => {
    expect(() => assertLocalTestDatabase(url)).toThrow(NonLocalTestDatabaseError);
  });

  it('rechaza URLs ilegibles o de otro motor', () => {
    expect(() => assertLocalTestDatabase('no-es-una-url')).toThrow(NonLocalTestDatabaseError);
    expect(() => assertLocalTestDatabase('mysql://root@localhost/app')).toThrow(
      NonLocalTestDatabaseError,
    );
  });

  it('el mensaje no filtra la URL ni las credenciales', () => {
    const secretUrl = 'postgresql://admin:s3cr3t@prod.example.com:5432/app';
    expect(() => assertLocalTestDatabase(secretUrl)).toThrow(
      expect.objectContaining({
        message: expect.not.stringMatching(/s3cr3t|prod\.example\.com|admin/),
      }),
    );
  });
});
