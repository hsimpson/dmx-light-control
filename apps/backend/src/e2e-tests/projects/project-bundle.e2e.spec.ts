import { createE2eApp } from '@/testhelpers/e2e-app';
import { graphqlQuery } from '@/testhelpers/graphql-test-client';
import { importDocument, postBundle, unzipBundle, zipBundle } from '@/testhelpers/project-bundle';
import { ProjectService } from '@/projects/project.service';
import { NestFastifyApplication } from '@nestjs/platform-fastify';
import gql from 'graphql-tag';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

const PROJECT_ID = '2b3c4d5e-1111-4aaa-8aaa-000000000001';
const SHOW_ID = '2b3c4d5e-3333-4aaa-8aaa-000000000003';
const CLIP_ID = '2b3c4d5e-4444-4aaa-8aaa-000000000004';
const SILENT_CLIP_ID = '2b3c4d5e-5555-4aaa-8aaa-000000000005';
const PCM = Buffer.from([1, 2, 3, 4, 5, 6, 7, 8]);

const audioClip = (publicId: string, startMs: number) => ({
  publicId,
  fileName: `${publicId}.wav`,
  startMs,
  durationMs: 1000,
  beatsMs: [],
  peaks: [],
});

const projectDocument = (name: string) => ({
  schemaVersion: 14,
  projects: [
    {
      publicId: PROJECT_ID,
      name,
      shows: [
        {
          publicId: SHOW_ID,
          name: 'Opening',
          lightTracks: [],
          cues: [],
          audioClips: [audioClip(CLIP_ID, 0), audioClip(SILENT_CLIP_ID, 2000)],
        },
      ],
    },
  ],
});

describe('Project bundle', () => {
  let app: NestFastifyApplication;
  let assetsRoot: string;
  const inject = () => app.getHttpAdapter().getInstance();
  const pcmPath = (clipPublicId: string) => join(assetsRoot, 'shows', SHOW_ID, `${clipPublicId}.pcm`);

  const importBundle = async (content: Buffer) => postBundle(app, content);

  async function projectName(): Promise<string | undefined> {
    const body = await graphqlQuery<{ project: { name: string } | null }>(
      app.getHttpAdapter().getInstance().server,
      gql`
        query ($publicId: UUID!) {
          project(publicId: $publicId) {
            name
          }
        }
      `,
      { variables: { publicId: PROJECT_ID } },
    );
    return body.data?.project?.name;
  }

  beforeAll(async () => {
    assetsRoot = await mkdtemp(join(tmpdir(), 'project-bundle-e2e-'));
    process.env.FIXTURE_ASSETS_ROOT = assetsRoot;
    app = await createE2eApp();
    await importDocument(app, projectDocument('Bundle'));
    await mkdir(join(assetsRoot, 'shows', SHOW_ID), { recursive: true });
    await writeFile(pcmPath(CLIP_ID), PCM);
  });

  afterAll(async () => {
    await app.close();
    await rm(assetsRoot, { recursive: true, force: true });
  });

  it('GIVEN a show with audio WHEN exported and imported after the audio is gone THEN the audio is back', async () => {
    const exported = await inject().inject({ method: 'GET', url: '/projects/export.zip' });
    expect(exported.statusCode).toBe(200);
    expect(exported.headers['content-type']).toBe('application/zip');
    const files = await unzipBundle(exported.rawPayload);
    expect(files.get(`shows/${SHOW_ID}/${CLIP_ID}.pcm`)).toEqual(PCM);
    // The second clip has no file on disk: it is skipped, not an error.
    expect(files.has(`shows/${SHOW_ID}/${SILENT_CLIP_ID}.pcm`)).toBe(false);

    await rm(join(assetsRoot, 'shows', SHOW_ID), { recursive: true });
    const refresh = vi.spyOn(app.get(ProjectService), 'refreshActiveProject');
    const imported = await importBundle(exported.rawPayload);

    expect(imported.statusCode).toBe(201);
    expect(imported.body.projects).toContainEqual({
      publicId: PROJECT_ID,
      name: 'Bundle',
    });
    expect(await readFile(pcmPath(CLIP_ID))).toEqual(PCM);
    // The loaded project may be the imported one: its console and devices reload.
    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it('GIVEN a bundle with an unexpected file WHEN imported THEN it is refused and nothing changes', async () => {
    const bundle = await zipBundle({
      'projects.json': Buffer.from(JSON.stringify(projectDocument('Renamed'))),
      'notes.txt': Buffer.from('hello'),
    });

    const imported = await importBundle(bundle);

    expect(imported.statusCode).toBe(400);
    expect(imported.body.message).toContain('notes.txt');
    expect(await projectName()).toBe('Bundle');
  });

  it('GIVEN audio for a clip the document lacks WHEN imported THEN it is refused and nothing changes', async () => {
    const stranger = '2b3c4d5e-9999-4aaa-8aaa-000000000009';
    const bundle = await zipBundle({
      'projects.json': Buffer.from(JSON.stringify(projectDocument('Renamed'))),
      [`shows/${SHOW_ID}/${stranger}.pcm`]: PCM,
    });

    const imported = await importBundle(bundle);

    expect(imported.statusCode).toBe(400);
    expect(await projectName()).toBe('Bundle');
    expect(existsSync(pcmPath(stranger))).toBe(false);
  });

  it('GIVEN an invalid document WHEN imported THEN it is refused with the validation error', async () => {
    const document = projectDocument('Renamed');
    const bundle = await zipBundle({
      'projects.json': Buffer.from(JSON.stringify({ ...document, projects: [{ ...document.projects[0], name: '' }] })),
    });

    const imported = await importBundle(bundle);

    expect(imported.statusCode).toBe(400);
    expect(imported.body.message).toContain('name');
    expect(await projectName()).toBe('Bundle');
  });

  it('GIVEN a file that is no zip WHEN imported THEN it is refused', async () => {
    const imported = await importBundle(Buffer.from('not a zip'));

    expect(imported.statusCode).toBe(400);
  });
});
