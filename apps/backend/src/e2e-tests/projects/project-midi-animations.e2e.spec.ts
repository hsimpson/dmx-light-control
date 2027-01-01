import { createE2eApp } from '@/testhelpers/e2e-app';
import { graphqlQuery } from '@/testhelpers/graphql-test-client';
import { exportedDocument, importDocument } from '@/testhelpers/project-bundle';
import { NestFastifyApplication } from '@nestjs/platform-fastify';
import gql from 'graphql-tag';
import type { App } from 'supertest/types';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const UNKNOWN_PROJECT_PUBLIC_ID = '00000000-0000-4000-8000-000000000000';

const marquee = {
  name: 'Marquee HELLO',
  frameMs: 120,
  colors: [
    { key: 'r', color: 5, behavior: 6 },
    { key: 'w', color: 3, behavior: 6 },
  ],
  controllers: [
    { name: 'APC left', x: 0, y: 0, pads: [[56, 57, null, 59]] },
    { name: 'APC right', x: 4, y: 0, pads: [[56, 57, 58, 59]] },
  ],
  frames: [['r...r.ww'], ['.r...r.w']],
};

const ANIMATION_FIELDS = 'name frameMs colors { key color behavior } controllers { name x y pads } frames';

const CREATE_PROJECT = gql`
  mutation ($input: CreateProjectInput!) {
    createProject(input: $input) {
      publicId
    }
  }
`;

const UPDATE_ANIMATIONS = `
  mutation ($input: UpdateProjectMidiAnimationsInput!) {
    updateProjectMidiAnimations(input: $input) {
      publicId
      midiAnimations { ${ANIMATION_FIELDS} }
    }
  }
`;

const GET_PROJECT = `
  query ($publicId: UUID!) {
    project(publicId: $publicId) {
      midiAnimations { ${ANIMATION_FIELDS} }
    }
  }
`;

type Animation = typeof marquee;

describe('Project MIDI animations', () => {
  let app: NestFastifyApplication;
  let server: App;

  async function createProject(name: string): Promise<string> {
    const body = await graphqlQuery<{ createProject: { publicId: string } }>(server, CREATE_PROJECT, {
      variables: { input: { name } },
    });
    const publicId = body.data?.createProject.publicId;
    if (!publicId) throw new Error(`createProject failed: ${JSON.stringify(body.errors)}`);
    return publicId;
  }

  async function storedAnimations(publicId: string): Promise<Animation[] | undefined> {
    const body = await graphqlQuery<{ project: { midiAnimations: Animation[] } }>(server, GET_PROJECT, {
      variables: { publicId },
    });
    return body.data?.project.midiAnimations;
  }

  async function updateAnimations(publicId: string, midiAnimations: unknown[]) {
    return graphqlQuery<{ updateProjectMidiAnimations: { publicId: string; midiAnimations: Animation[] } }>(
      server,
      UPDATE_ANIMATIONS,
      { variables: { input: { publicId, midiAnimations } } },
    );
  }

  beforeAll(async () => {
    app = await createE2eApp();
    server = app.getHttpAdapter().getInstance().server;
  });

  afterAll(async () => {
    await app.close();
  });

  it('GIVEN a new project WHEN queried THEN it has no animations', async () => {
    const publicId = await createProject('Animation Empty Project');

    await expect(storedAnimations(publicId)).resolves.toEqual([]);
  });

  it('GIVEN an animation WHEN updateProjectMidiAnimations THEN it is stored', async () => {
    const publicId = await createProject('Animation Store Project');

    const body = await updateAnimations(publicId, [marquee]);

    expect(body.errors).toBeUndefined();
    expect(body.data?.updateProjectMidiAnimations.midiAnimations).toEqual([marquee]);
    await expect(storedAnimations(publicId)).resolves.toEqual([marquee]);
  });

  it('GIVEN two animations with the same name WHEN saved THEN BAD_USER_INPUT and nothing stored', async () => {
    const publicId = await createProject('Animation Duplicate Project');

    const body = await updateAnimations(publicId, [marquee, marquee]);

    expect(body.errors?.[0]?.extensions?.code).toBe('BAD_USER_INPUT');
    await expect(storedAnimations(publicId)).resolves.toEqual([]);
  });

  it('GIVEN an unknown project WHEN saved THEN PROJECT_NOT_FOUND', async () => {
    const body = await updateAnimations(UNKNOWN_PROJECT_PUBLIC_ID, [marquee]);

    expect(body.errors?.[0]?.extensions?.code).toBe('PROJECT_NOT_FOUND');
  });

  it('GIVEN a project with animations WHEN exported THEN schema v20 carries them', async () => {
    const publicId = await createProject('Animation Export Project');
    await updateAnimations(publicId, [marquee]);

    const exported = await exportedDocument<{
      schemaVersion: number;
      projects: { publicId: string; midiAnimations: Animation[] }[];
    }>(app);

    expect(exported.schemaVersion).toBe(20);
    expect(exported.projects.find(project => project.publicId === publicId)?.midiAnimations).toEqual([marquee]);
  });

  it('GIVEN an import without animations WHEN imported THEN the stored animations stay', async () => {
    const publicId = await createProject('Animation Keep Project');
    await updateAnimations(publicId, [marquee]);

    const imported = await importDocument(app, {
      schemaVersion: 19,
      projects: [{ publicId, name: 'Animation Keep Project' }],
    });

    expect(imported.statusCode).toBe(201);
    await expect(storedAnimations(publicId)).resolves.toEqual([marquee]);
  });

  it('GIVEN an import with animations WHEN imported THEN they replace the stored ones', async () => {
    const publicId = await createProject('Animation Replace Project');
    await updateAnimations(publicId, [marquee]);
    const replacement = { ...marquee, name: 'Replacement' };

    const imported = await importDocument(app, {
      schemaVersion: 20,
      projects: [{ publicId, name: 'Animation Replace Project', midiAnimations: [replacement] }],
    });

    expect(imported.statusCode).toBe(201);
    await expect(storedAnimations(publicId)).resolves.toEqual([replacement]);
  });

  it('GIVEN an import with duplicate animation names WHEN imported THEN it is rejected', async () => {
    const publicId = await createProject('Animation Invalid Import Project');

    const imported = await importDocument(app, {
      schemaVersion: 20,
      projects: [{ publicId, name: 'Animation Invalid Import Project', midiAnimations: [marquee, marquee] }],
    });

    expect(imported.statusCode).toBe(400);
    await expect(storedAnimations(publicId)).resolves.toEqual([]);
  });
});
