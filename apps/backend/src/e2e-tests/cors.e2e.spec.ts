import { createE2eApp } from '@/testhelpers/e2e-app';
import { NestFastifyApplication } from '@nestjs/platform-fastify';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const FRONTEND_ORIGIN = 'http://localhost:3001';
const SHOW_ID = '5f0c1a2b-3c4d-4e5f-8a9b-0c1d2e3f4a5b';
const CLIP_ID = '6a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d';

describe('CORS', () => {
  let app: NestFastifyApplication;

  beforeAll(async () => {
    app = await createE2eApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GIVEN the frontend on another origin WHEN it asks to DELETE show audio THEN the preflight allows it', async () => {
    const response = await app
      .getHttpAdapter()
      .getInstance()
      .inject({
        method: 'OPTIONS',
        url: `/shows/${SHOW_ID}/audio/${CLIP_ID}`,
        headers: { origin: FRONTEND_ORIGIN, 'access-control-request-method': 'DELETE' },
      });

    expect(response.statusCode).toBe(204);
    expect(response.headers['access-control-allow-methods']).toContain('DELETE');
  });
});
