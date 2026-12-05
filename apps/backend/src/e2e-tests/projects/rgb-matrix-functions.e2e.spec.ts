import { createE2eApp } from '@/testhelpers/e2e-app';
import { graphqlQuery } from '@/testhelpers/graphql-test-client';
import { exportedDocument, importDocument } from '@/testhelpers/project-bundle';
import { NestFastifyApplication } from '@nestjs/platform-fastify';
import gql from 'graphql-tag';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

type MatrixFields = { pattern: string; colors: string[]; cells: (string | null)[]; gradient: { preset: string } };
type FunctionFields = { publicId: string; type: string; sequence: unknown; rgbMatrix: MatrixFields | null };
type ExportedFunction = { publicId: string; type: string; rgbMatrix?: unknown; sequence?: unknown };
type ExportDocument = { schemaVersion: number; projects: { publicId: string; projectFunctions: ExportedFunction[] }[] };

const MATRIX_FIELDS = gql`
  fragment MatrixFunction on ProjectFunctionDto {
    publicId
    type
    sequence {
      runOrder
    }
    rgbMatrix {
      pattern
      colors
      cells
      gradient {
        preset
      }
    }
  }
`;

const EMPTY_CELL = null;
const FIXTURE_ID = '0b9a7c55-3f3e-4f8e-9d43-2f6f0c1a2b3c';

function matrixInput(overrides: Record<string, unknown> = {}) {
  return {
    width: 2,
    height: 1,
    cells: [FIXTURE_ID, EMPTY_CELL],
    pattern: 'Alternate',
    alternate: { orientation: 'Horizontal', align: 'Start', blockSize: 1, offset: 0 },
    gradient: { preset: 'Rainbow', size: 5, orientation: 'Horizontal' },
    colors: ['#FF0000', '#0000ff'],
    fadeIn: 0,
    hold: 500,
    fadeOut: 0,
    direction: 'Forward',
    runOrder: 'Loop',
    ...overrides,
  };
}

describe('RGB matrix functions', () => {
  let app: NestFastifyApplication;

  beforeAll(async () => {
    app = await createE2eApp();
  });

  afterAll(async () => {
    await app.close();
  });

  const server = () => app.getHttpAdapter().getInstance().server;

  async function createProject(): Promise<string> {
    const created = await graphqlQuery<{ createProject: { publicId: string } }>(
      server(),
      gql`
        mutation ($input: CreateProjectInput!) {
          createProject(input: $input) {
            publicId
          }
        }
      `,
      { variables: { input: { name: `Matrix ${Date.now()}` } } },
    );
    return created.data?.createProject.publicId ?? '';
  }

  async function addMatrix(projectPublicId: string) {
    return graphqlQuery<{ addProjectFunction: FunctionFields }>(
      server(),
      gql`
        ${MATRIX_FIELDS}
        mutation ($input: AddProjectFunctionInput!) {
          addProjectFunction(input: $input) {
            ...MatrixFunction
          }
        }
      `,
      { variables: { input: { projectPublicId, name: 'Wall', type: 'RgbMatrix', rgbMatrix: matrixInput() } } },
    );
  }

  it('GIVEN a matrix WHEN added THEN it is stored with lower-case colours and no sequence', async () => {
    const added = await addMatrix(await createProject());

    expect(added.errors).toBeUndefined();
    expect(added.data?.addProjectFunction).toMatchObject({
      type: 'RgbMatrix',
      sequence: null,
      rgbMatrix: { pattern: 'Alternate', colors: ['#ff0000', '#0000ff'], cells: [FIXTURE_ID, null] },
    });
  });

  it('GIVEN a matrix WHEN updated with sequence properties THEN the update is rejected', async () => {
    const added = await addMatrix(await createProject());
    const updated = await graphqlQuery(
      server(),
      gql`
        mutation ($input: UpdateProjectFunctionInput!) {
          updateProjectFunction(input: $input) {
            publicId
          }
        }
      `,
      {
        variables: {
          input: {
            publicId: added.data?.addProjectFunction.publicId,
            sequence: { direction: 'Forward', runOrder: 'Loop', steps: [] },
          },
        },
      },
    );

    expect(updated.errors?.[0]?.message).toMatch(/RGB matrix properties only/);
  });

  it('GIVEN a matrix WHEN updated with new properties THEN they replace the old ones', async () => {
    const added = await addMatrix(await createProject());
    const updated = await graphqlQuery<{ updateProjectFunction: FunctionFields }>(
      server(),
      gql`
        ${MATRIX_FIELDS}
        mutation ($input: UpdateProjectFunctionInput!) {
          updateProjectFunction(input: $input) {
            ...MatrixFunction
          }
        }
      `,
      {
        variables: {
          input: {
            publicId: added.data?.addProjectFunction.publicId,
            rgbMatrix: matrixInput({
              pattern: 'Gradient',
              gradient: { preset: 'Ocean', size: 2, orientation: 'Radial' },
            }),
          },
        },
      },
    );

    expect(updated.errors).toBeUndefined();
    expect(updated.data?.updateProjectFunction.rgbMatrix).toMatchObject({
      pattern: 'Gradient',
      gradient: { preset: 'Ocean' },
    });
  });

  it('GIVEN an alternate look WHEN previewed THEN every step lists the cell colours', async () => {
    const preview = await graphqlQuery<{ rgbMatrixPreview: string[][] }>(
      server(),
      gql`
        query ($input: RgbMatrixLookInput!) {
          rgbMatrixPreview(input: $input)
        }
      `,
      {
        variables: {
          input: {
            width: 2,
            height: 1,
            pattern: 'Alternate',
            alternate: { orientation: 'Horizontal', align: 'Start', blockSize: 1, offset: 0 },
            gradient: { preset: 'Rainbow', size: 1, orientation: 'Horizontal' },
            colors: ['#ff0000', '#0000ff'],
          },
        },
      },
    );

    expect(preview.errors).toBeUndefined();
    expect(preview.data?.rgbMatrixPreview).toEqual([
      ['#ff0000', '#0000ff'],
      ['#0000ff', '#ff0000'],
    ]);
  });

  it('GIVEN a project with a matrix WHEN exported and imported THEN the matrix comes back unchanged', async () => {
    const projectPublicId = await createProject();
    const added = await addMatrix(projectPublicId);
    const document = await exportedDocument<ExportDocument>(app);
    const project = document.projects.find(entry => entry.publicId === projectPublicId);
    const exported = project?.projectFunctions.find(fn => fn.publicId === added.data?.addProjectFunction.publicId);

    expect(document.schemaVersion).toBe(15);
    expect(exported?.type).toBe('RgbMatrix');
    expect(exported).not.toHaveProperty('sequence');

    const imported = await importDocument(app, { ...document, projects: project ? [project] : [] });
    expect(imported.statusCode).toBe(201);
    const reexported = await exportedDocument<ExportDocument>(app);
    const again = reexported.projects
      .find(entry => entry.publicId === projectPublicId)
      ?.projectFunctions.find(fn => fn.publicId === exported?.publicId);
    expect(again?.rgbMatrix).toEqual(exported?.rgbMatrix);
  });
});
