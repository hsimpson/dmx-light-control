import { createE2eApp } from '@/testhelpers/e2e-app';
import { graphqlQuery } from '@/testhelpers/graphql-test-client';
import { NestFastifyApplication } from '@nestjs/platform-fastify';
import gql from 'graphql-tag';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

const PROJECT_ID = '1a2b3c4d-1111-4aaa-8aaa-000000000001';
const FUNCTION_ID = '1a2b3c4d-2222-4aaa-8aaa-000000000002';
const SHOW_ID = '1a2b3c4d-3333-4aaa-8aaa-000000000003';
const CLIP_ID = '1a2b3c4d-4444-4aaa-8aaa-000000000004';
const SECOND_CLIP_ID = '1a2b3c4d-5555-4aaa-8aaa-000000000005';

type ExportedShow = {
  publicId: string;
  name: string;
  lightTracks: { id: string; name: string; clips: { id: string; functionPublicId: string }[] }[];
  cues: { id: string; name: string; ms: number }[];
  audioClips: {
    publicId: string;
    fileName: string;
    startMs: number;
    durationMs: number;
    beatsMs: number[];
    peaks: number[];
  }[];
};

const EXPORT_SHOWS = gql`
  query {
    exportProjects {
      schemaVersion
      projects {
        publicId
        shows {
          publicId
          name
          lightTracks {
            id
            name
            clips {
              id
              functionPublicId
              startMs
              durationMs
              followBeat
            }
          }
          cues {
            id
            name
            ms
          }
          audioClips {
            publicId
            fileName
            startMs
            durationMs
            beatsMs
            peaks
          }
        }
      }
    }
  }
`;

const IMPORT_PROJECTS = gql`
  mutation ($document: ImportProjectsInput!) {
    importProjects(document: $document) {
      importedCount
    }
  }
`;

const chase = {
  publicId: FUNCTION_ID,
  name: 'Chase',
  type: 'Sequence',
  sequence: { direction: 'Forward', runOrder: 'Loop', steps: [] },
};

const audioClip = (publicId: string, startMs: number) => ({
  publicId,
  fileName: 'intro.mp3',
  startMs,
  durationMs: 4000,
  beatsMs: [500, 1000],
  peaks: [0.25, 0.5],
});

const opening = {
  publicId: SHOW_ID,
  name: 'Opening',
  lightTracks: [
    {
      id: 'track-1',
      name: 'Front',
      clips: [{ id: 'clip-1', functionPublicId: FUNCTION_ID, startMs: 0, durationMs: 2000, followBeat: true }],
    },
  ],
  cues: [
    { id: 'cue-2', name: 'Chorus', ms: 3000 },
    { id: 'cue-1', name: 'Verse', ms: 1000 },
  ],
  audioClips: [audioClip(CLIP_ID, 0)],
};

describe('Project import/export with shows', () => {
  let app: NestFastifyApplication;
  let assetsRoot: string;
  const server = () => app.getHttpAdapter().getInstance().server;

  async function importDocument(schemaVersion: number, project: Record<string, unknown>) {
    return graphqlQuery<{ importProjects: { importedCount: number } }>(server(), IMPORT_PROJECTS, {
      variables: {
        document: {
          schemaVersion,
          projects: [{ publicId: PROJECT_ID, name: 'Show Import', projectFunctions: [chase], ...project }],
        },
      },
    });
  }

  async function exportedShows(): Promise<ExportedShow[] | undefined> {
    const body = await graphqlQuery<{ exportProjects: { projects: { publicId: string; shows: ExportedShow[] }[] } }>(
      server(),
      EXPORT_SHOWS,
    );
    return body.data?.exportProjects.projects.find(project => project.publicId === PROJECT_ID)?.shows;
  }

  beforeAll(async () => {
    assetsRoot = await mkdtemp(join(tmpdir(), 'show-import-e2e-'));
    process.env.FIXTURE_ASSETS_ROOT = assetsRoot;
    app = await createE2eApp();
  });

  afterAll(async () => {
    await app.close();
    await rm(assetsRoot, { recursive: true, force: true });
  });

  it('GIVEN a v14 document with a show WHEN imported and exported again THEN the show round-trips with sorted cues', async () => {
    const imported = await importDocument(14, { shows: [opening] });
    expect(imported.errors).toBeUndefined();

    const shows = await exportedShows();
    expect(shows).toEqual([
      {
        ...opening,
        lightTracks: opening.lightTracks,
        cues: [
          { id: 'cue-1', name: 'Verse', ms: 1000 },
          { id: 'cue-2', name: 'Chorus', ms: 3000 },
        ],
      },
    ]);

    const again = await importDocument(14, { shows });
    expect(again.errors).toBeUndefined();
    expect(await exportedShows()).toEqual(shows);
  });

  it('GIVEN a v13 document without shows WHEN imported THEN the stored shows stay', async () => {
    await importDocument(14, { shows: [opening] });

    const imported = await importDocument(13, {});

    expect(imported.errors).toBeUndefined();
    expect((await exportedShows())?.map(show => show.publicId)).toEqual([SHOW_ID]);
  });

  it('GIVEN a show clip with a function the document lacks WHEN imported THEN the import fails and nothing changes', async () => {
    await importDocument(14, { shows: [opening] });
    const stranger = '1a2b3c4d-9999-4aaa-8aaa-000000000009';
    const track = {
      id: 'track-1',
      name: 'Front',
      clips: [{ ...opening.lightTracks[0]?.clips[0], functionPublicId: stranger }],
    };

    const imported = await importDocument(14, { shows: [{ ...opening, name: 'Changed', lightTracks: [track] }] });

    expect(imported.errors?.[0]?.message).toContain(stranger);
    expect((await exportedShows())?.map(show => show.name)).toEqual(['Opening']);
  });

  it('GIVEN overlapping audio clips WHEN imported THEN the import fails', async () => {
    const imported = await importDocument(14, {
      shows: [{ ...opening, audioClips: [audioClip(CLIP_ID, 0), audioClip(SECOND_CLIP_ID, 3000)] }],
    });

    expect(imported.errors?.[0]?.message).toContain('overlapping audio clips');
  });

  it('GIVEN a show with audio on disk WHEN an import drops the show THEN its audio folder is deleted', async () => {
    await importDocument(14, { shows: [opening] });
    const folder = join(assetsRoot, 'shows', SHOW_ID);
    await mkdir(folder, { recursive: true });
    await writeFile(join(folder, `${CLIP_ID}.pcm`), Buffer.alloc(16));

    const imported = await importDocument(14, { shows: [] });

    expect(imported.errors).toBeUndefined();
    expect(await exportedShows()).toEqual([]);
    await vi.waitFor(() => {
      expect(existsSync(folder)).toBe(false);
    });
  });
});
