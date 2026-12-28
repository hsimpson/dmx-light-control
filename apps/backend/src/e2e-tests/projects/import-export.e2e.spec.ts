import { identityTransform } from '@/projects/project-3d-object.transform';
import { createE2eApp } from '@/testhelpers/e2e-app';
import { graphqlQuery } from '@/testhelpers/graphql-test-client';
import { exportedDocument, importDocument } from '@/testhelpers/project-bundle';
import { NestFastifyApplication } from '@nestjs/platform-fastify';
import gql from 'graphql-tag';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const NEW_PROJECT_PUBLIC_ID = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const CONFLICT_SOURCE_PUBLIC_ID = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc';
const CONFLICT_TARGET_PUBLIC_ID = 'dddddddd-dddd-4ddd-8ddd-dddddddddddd';

type ExportedDocument = {
  schemaVersion: number;
  projects: {
    publicId: string;
    name: string;
    environmentType: string;
    virtualConsole: { schemaVersion: number; pages: { name: string }[] } | null;
    createdAt: string;
    updatedAt: string;
  }[];
};

type CreateProjectMutation = {
  createProject: {
    name: string;
    publicId: string;
  };
};

const CREATE_PROJECT = gql`
  mutation ($input: CreateProjectInput!) {
    createProject(input: $input) {
      name
      publicId
    }
  }
`;

describe('Project import/export', () => {
  let app: NestFastifyApplication;

  beforeAll(async () => {
    app = await createE2eApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it('exports created projects in a versioned document', async () => {
    await graphqlQuery<CreateProjectMutation>(app.getHttpAdapter().getInstance().server, CREATE_PROJECT, {
      variables: { input: { name: 'Export List Project' } },
    });

    const document = await exportedDocument<ExportedDocument>(app);
    expect(document.schemaVersion).toBe(19);
    const exported = document.projects.find(project => project.name === 'Export List Project');
    expect(exported?.environmentType).toBe('SimpleGround');
    expect(exported?.virtualConsole).toBeNull();
    expect(exported?.createdAt).toBeTruthy();
    expect(exported?.updatedAt).toBeTruthy();
  });

  it('imports a new project and upserts by publicId', async () => {
    const created = await importDocument(app, {
      schemaVersion: 1,
      projects: [{ publicId: NEW_PROJECT_PUBLIC_ID, name: 'Imported Show' }],
    });

    expect(created.statusCode).toBe(201);
    expect(created.body.importedCount).toBe(1);
    expect(created.body.projects?.[0]).toEqual({
      publicId: NEW_PROJECT_PUBLIC_ID,
      name: 'Imported Show',
    });

    const updated = await importDocument(app, {
      schemaVersion: 1,
      projects: [{ publicId: NEW_PROJECT_PUBLIC_ID, name: 'Imported Show Upserted' }],
    });

    expect(updated.statusCode).toBe(201);
    expect(updated.body.projects?.[0]?.name).toBe('Imported Show Upserted');
  });

  it('rejects an import when publicId and name match different projects', async () => {
    await importDocument(app, {
      schemaVersion: 1,
      projects: [
        { publicId: CONFLICT_SOURCE_PUBLIC_ID, name: 'Conflict Source' },
        { publicId: CONFLICT_TARGET_PUBLIC_ID, name: 'Conflict Target' },
      ],
    });

    const body = await importDocument(app, {
      schemaVersion: 1,
      projects: [{ publicId: CONFLICT_SOURCE_PUBLIC_ID, name: 'Conflict Target' }],
    });

    expect(body.body.message).toContain(CONFLICT_SOURCE_PUBLIC_ID);
  });

  it('imports schemaVersion 3 without environmentType as Room', async () => {
    const publicId = 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee';
    const imported = await importDocument(app, {
      schemaVersion: 3,
      projects: [{ publicId, name: 'Legacy Room Show', roomWidth: 12, roomLength: 9, roomHeight: 4 }],
    });

    expect(imported.statusCode).toBe(201);

    const query = gql`
      query ($publicId: UUID!) {
        project(publicId: $publicId) {
          environmentType
        }
      }
    `;
    const body = await graphqlQuery<{ project: { environmentType: string } | null }>(
      app.getHttpAdapter().getInstance().server,
      query,
      { variables: { publicId } },
    );
    expect(body.data?.project?.environmentType).toBe('Room');
  });

  it('rejects an unsupported schemaVersion', async () => {
    const body = await importDocument(app, {
      schemaVersion: 99,
      projects: [],
    });

    expect(body.body.message).toContain('schemaVersion');
  });

  it('imports 3D objects when scene object type publicId differs from seeded catalog ids', async () => {
    const publicId = 'ffffffff-ffff-4fff-8fff-ffffffffffff';
    const staleTypePublicId = '77dceb2b-6341-460f-b4f5-c6ea50ee3b64';
    const imported = await importDocument(app, {
      schemaVersion: 7,
      projects: [
        {
          publicId,
          name: 'Imported 3D Show',
          project3dObjects: [
            {
              name: 'Stage',
              sceneObjectTypePublicId: staleTypePublicId,
              sceneObjectTypeName: 'Box',
              sizeX: 4,
              sizeY: 0.5,
              sizeZ: 2,
              transform: identityTransform(),
            },
          ],
        },
      ],
    });

    expect(imported.statusCode).toBe(201);
    expect(imported.body.importedCount).toBe(1);

    const query = gql`
      query ($publicId: UUID!) {
        project(publicId: $publicId) {
          project3dObjects {
            name
            sceneObjectType {
              name
            }
          }
        }
      }
    `;
    const body = await graphqlQuery<{
      project: { project3dObjects: { name: string; sceneObjectType: { name: string } }[] } | null;
    }>(app.getHttpAdapter().getInstance().server, query, { variables: { publicId } });
    expect(body.data?.project?.project3dObjects).toEqual([{ name: 'Stage', sceneObjectType: { name: 'Box' } }]);
  });

  it('imports a virtual console with schemaVersion 8', async () => {
    const publicId = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
    const imported = await importDocument(app, {
      schemaVersion: 8,
      projects: [
        {
          publicId,
          name: 'Imported Console Show',
          virtualConsole: {
            schemaVersion: 1,
            width: 800,
            height: 600,
            pages: [
              {
                id: '11111111-1111-4111-8111-111111111111',
                name: 'Page 1',
                controls: [],
              },
            ],
          },
        },
      ],
    });

    expect(imported.statusCode).toBe(201);

    const query = gql`
      query ($publicId: UUID!) {
        project(publicId: $publicId) {
          virtualConsole {
            width
            height
            pages {
              name
            }
          }
        }
      }
    `;
    const body = await graphqlQuery<{
      project: { virtualConsole: { width: number; height: number; pages: { name: string }[] } } | null;
    }>(app.getHttpAdapter().getInstance().server, query, { variables: { publicId } });
    expect(body.data?.project?.virtualConsole).toEqual({
      width: 800,
      height: 600,
      pages: [{ name: 'Page 1' }],
    });
  });

  it('GIVEN a beat bar bound by function name WHEN imported THEN it rebinds to the imported function', async () => {
    const publicId = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc';
    const functionPublicId = 'dddddddd-dddd-4ddd-8ddd-dddddddddddd';
    const idleBar = { mode: 'none', minThreshold: 20, maxThreshold: 80 };
    const imported = await importDocument(app, {
      schemaVersion: 13,
      projects: [
        {
          publicId,
          name: 'Imported Beat Show',
          projectFunctions: [
            {
              publicId: functionPublicId,
              name: 'Chase',
              type: 'Sequence',
              sequence: { direction: 'forward', runOrder: 'loop', steps: [] },
            },
          ],
          virtualConsole: {
            schemaVersion: 1,
            width: 800,
            height: 600,
            pages: [
              {
                id: '22222222-2222-4222-8222-222222222222',
                name: 'Page 1',
                controls: [
                  {
                    id: '33333333-3333-4333-8333-333333333333',
                    type: 'audioTriggers',
                    x: 0,
                    y: 0,
                    width: 320,
                    height: 180,
                    label: 'Sound',
                    backgroundColor: '#000000',
                    bandCount: 1,
                    audioBars: [idleBar, idleBar],
                    beatBar: {
                      minThreshold: 35,
                      functionName: 'Chase',
                      timing: { fadeIn: 0, hold: 40, fadeOut: 60 },
                    },
                    stopRunningFunctions: true,
                    functionPublicIds: [functionPublicId],
                  },
                ],
              },
            ],
          },
        },
      ],
    });

    expect(imported.statusCode).toBe(201);
    const body = await graphqlQuery<{
      project: { virtualConsole: { pages: { controls: { beatBar: unknown }[] }[] } } | null;
    }>(
      app.getHttpAdapter().getInstance().server,
      gql`
        query ($publicId: UUID!) {
          project(publicId: $publicId) {
            virtualConsole {
              pages {
                controls {
                  stopRunningFunctions
                  functionPublicIds
                  beatBar {
                    minThreshold
                    functionPublicId
                    functionName
                    timing {
                      fadeIn
                      hold
                      fadeOut
                    }
                  }
                }
              }
            }
          }
        }
      `,
      { variables: { publicId } },
    );
    expect(body.data?.project?.virtualConsole.pages[0]?.controls[0]).toMatchObject({
      stopRunningFunctions: true,
      functionPublicIds: [functionPublicId],
    });
    expect(body.data?.project?.virtualConsole.pages[0]?.controls[0]?.beatBar).toEqual({
      minThreshold: 35,
      functionPublicId,
      functionName: null,
      timing: { fadeIn: 0, hold: 40, fadeOut: 60 },
    });
  });

  it('GIVEN a function with a stop fade WHEN imported and exported THEN the stop fade is kept', async () => {
    const publicId = 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee';
    const imported = await importDocument(app, {
      schemaVersion: 14,
      projects: [
        {
          publicId,
          name: 'Imported Fade Show',
          projectFunctions: [
            {
              publicId: 'ffffffff-ffff-4fff-8fff-ffffffffffff',
              name: 'Warm',
              type: 'Sequence',
              sequence: { direction: 'forward', runOrder: 'loop', steps: [], stopFadeOut: 500 },
            },
          ],
        },
      ],
    });
    expect(imported.statusCode).toBe(201);

    const document = await exportedDocument<{
      projects: { publicId: string; projectFunctions: { sequence: { stopFadeOut?: number } }[] }[];
    }>(app);

    const project = document.projects.find(entry => entry.publicId === publicId);
    expect(project?.projectFunctions[0]?.sequence.stopFadeOut).toBe(500);
  });
});
