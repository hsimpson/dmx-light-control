import { createE2eApp } from '@/testhelpers/e2e-app';
import { graphqlQuery } from '@/testhelpers/graphql-test-client';
import { NestFastifyApplication } from '@nestjs/platform-fastify';
import gql from 'graphql-tag';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { type Entry, fromBuffer } from 'yauzl';
import { ZipFile } from 'yazl';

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

async function zipBuffer(files: Record<string, Buffer>): Promise<Buffer> {
  const zip = new ZipFile();
  for (const [name, content] of Object.entries(files)) zip.addBuffer(content, name);
  zip.end();
  const chunks: Buffer[] = [];
  for await (const chunk of zip.outputStream) {
    if (Buffer.isBuffer(chunk)) chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

async function unzip(buffer: Buffer): Promise<Map<string, Buffer>> {
  const files = new Map<string, Buffer>();
  const zip = await new Promise<import('yauzl').ZipFile>((resolve, reject) => {
    fromBuffer(buffer, { lazyEntries: true }, (error, opened) => {
      if (error) reject(error);
      else resolve(opened);
    });
  });
  await new Promise<void>((resolve, reject) => {
    zip.on('entry', (entry: Entry) => {
      zip.openReadStream(entry, (error, stream) => {
        if (error) {
          reject(error);
          return;
        }
        const chunks: Buffer[] = [];
        stream.on('data', (chunk: Buffer) => chunks.push(chunk));
        stream.on('end', () => {
          files.set(entry.fileName, Buffer.concat(chunks));
          zip.readEntry();
        });
      });
    });
    zip.once('end', resolve);
    zip.once('error', reject);
    zip.readEntry();
  });
  return files;
}

function zipMultipart(content: Buffer) {
  const boundary = '----bundleBoundary';
  const header = Buffer.from(
    `--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="projects.zip"\r\nContent-Type: application/zip\r\n\r\n`,
  );
  return {
    payload: Buffer.concat([header, content, Buffer.from(`\r\n--${boundary}--\r\n`)]),
    headers: { 'content-type': `multipart/form-data; boundary=${boundary}` },
  };
}

describe('Project bundle', () => {
  let app: NestFastifyApplication;
  let assetsRoot: string;
  const inject = () => app.getHttpAdapter().getInstance();
  const pcmPath = (clipPublicId: string) => join(assetsRoot, 'shows', SHOW_ID, `${clipPublicId}.pcm`);

  async function importBundle(content: Buffer) {
    return inject().inject({ method: 'POST', url: '/projects/import.zip', ...zipMultipart(content) });
  }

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
    await graphqlQuery(
      app.getHttpAdapter().getInstance().server,
      gql`
        mutation ($document: ImportProjectsInput!) {
          importProjects(document: $document) {
            importedCount
          }
        }
      `,
      { variables: { document: projectDocument('Bundle') } },
    );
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
    const files = await unzip(exported.rawPayload);
    expect(files.get(`shows/${SHOW_ID}/${CLIP_ID}.pcm`)).toEqual(PCM);
    // The second clip has no file on disk: it is skipped, not an error.
    expect(files.has(`shows/${SHOW_ID}/${SILENT_CLIP_ID}.pcm`)).toBe(false);

    await rm(join(assetsRoot, 'shows', SHOW_ID), { recursive: true });
    const imported = await importBundle(exported.rawPayload);

    expect(imported.statusCode).toBe(201);
    expect(imported.json<{ projects: { publicId: string; name: string }[] }>().projects).toContainEqual({
      publicId: PROJECT_ID,
      name: 'Bundle',
    });
    expect(await readFile(pcmPath(CLIP_ID))).toEqual(PCM);
  });

  it('GIVEN a bundle with an unexpected file WHEN imported THEN it is refused and nothing changes', async () => {
    const bundle = await zipBuffer({
      'projects.json': Buffer.from(JSON.stringify(projectDocument('Renamed'))),
      'notes.txt': Buffer.from('hello'),
    });

    const imported = await importBundle(bundle);

    expect(imported.statusCode).toBe(400);
    expect(imported.json<{ message: string }>().message).toContain('notes.txt');
    expect(await projectName()).toBe('Bundle');
  });

  it('GIVEN audio for a clip the document lacks WHEN imported THEN it is refused and nothing changes', async () => {
    const stranger = '2b3c4d5e-9999-4aaa-8aaa-000000000009';
    const bundle = await zipBuffer({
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
    const bundle = await zipBuffer({
      'projects.json': Buffer.from(JSON.stringify({ ...document, projects: [{ ...document.projects[0], name: '' }] })),
    });

    const imported = await importBundle(bundle);

    expect(imported.statusCode).toBe(400);
    expect(imported.json<{ message: string }>().message).toContain('name');
    expect(await projectName()).toBe('Bundle');
  });

  it('GIVEN a file that is no zip WHEN imported THEN it is refused', async () => {
    const imported = await importBundle(Buffer.from('not a zip'));

    expect(imported.statusCode).toBe(400);
  });
});
