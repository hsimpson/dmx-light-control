import { resolveDatabaseUrl } from '@/db/connection';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { Client } from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const MIGRATION = resolve(__dirname, 'migrations/20261222132823_virtual_console_button_functions/migration.sql');

describe('virtual_console_button_functions migration', () => {
  let client: Client;

  beforeAll(async () => {
    client = new Client({ connectionString: resolveDatabaseUrl() });
    await client.connect();
    // Shadows the real table for this connection, so other specs keep their projects.
    await client.query('CREATE TEMP TABLE projects (id int, virtual_console jsonb)');
  });

  afterAll(async () => {
    await client.end();
  });

  async function migrated(virtualConsole: unknown): Promise<unknown> {
    await client.query('TRUNCATE pg_temp.projects');
    await client.query('INSERT INTO projects VALUES (1, $1)', [virtualConsole && JSON.stringify(virtualConsole)]);
    await client.query(readFileSync(MIGRATION, 'utf-8'));
    const result = await client.query<{ virtual_console: unknown }>('SELECT virtual_console FROM projects');
    return result.rows[0]?.virtual_console;
  }

  it('GIVEN buttons at the root and in nested frames WHEN migrated THEN each keeps its function in a list', async () => {
    const audio = {
      id: 'a',
      audioBars: [{ mode: 'function', functionPublicId: 'f3' }],
      beatBar: { functionPublicId: 'f4' },
    };
    const before = {
      width: 1280,
      pages: [
        {
          id: 'p1',
          controls: [
            { id: 'b1', functionPublicId: 'f1', functionName: 'Chase' },
            { id: 'o1', children: [{ id: 'o2', children: [{ id: 'b2', functionPublicId: 'f2' }] }, audio] },
            { id: 'b3', functionPublicId: null },
          ],
        },
        { id: 'p2', controls: [] },
      ],
    };

    expect(await migrated(before)).toEqual({
      width: 1280,
      pages: [
        {
          id: 'p1',
          controls: [
            { id: 'b1', functionPublicIds: ['f1'] },
            { id: 'o1', children: [{ id: 'o2', children: [{ id: 'b2', functionPublicIds: ['f2'] }] }, audio] },
            { id: 'b3' },
          ],
        },
        { id: 'p2', controls: [] },
      ],
    });
  });

  it('GIVEN a project without a console WHEN migrated THEN it stays without one', async () => {
    expect(await migrated(null)).toBeNull();
  });
});
