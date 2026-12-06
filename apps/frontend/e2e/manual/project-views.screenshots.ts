import { expect, test } from '@playwright/test';
import { mockGraphql, mockedProject } from '../graphql-mock';
import { imagePath, shoot } from './manual-shots';

const SECTION = 'projects';
const now = '2026-01-01T00:00:00.000Z';
const DEG = Math.PI / 180;

// Column-major 4x4 matrix: a rotation around Y or Z, then the translation.
const pose = (x: number, y: number, z: number, axis: 'y' | 'z', degrees: number) => {
  const cos = Math.cos(degrees * DEG);
  const sin = Math.sin(degrees * DEG);
  const rotation =
    axis === 'y' ? [cos, 0, -sin, 0, 0, 1, 0, 0, sin, 0, cos, 0] : [cos, sin, 0, 0, -sin, cos, 0, 0, 0, 0, 1, 0];
  return [...rotation, x, y, z, 1];
};

const channel = (publicId: string, channelNumber: number, name: string, preset: string) => ({
  __typename: 'FixtureChannelAssignmentDto',
  publicId,
  channelNumber,
  fixtureChannelDefinition: { __typename: 'FixtureChannelDefinitionDto', name, preset, fixtureChannelRanges: [] },
});

const par = (index: number, transform: number[]) => ({
  __typename: 'ProjectFixtureDto',
  publicId: `5555555${index}-5555-4555-8555-555555555555`,
  startAddress: 1 + (index - 1) * 4,
  transform,
  createdAt: now,
  updatedAt: now,
  fixture: {
    __typename: 'ProjectFixtureFixtureDto',
    publicId: 'fixture-par',
    name: 'LED Par',
    model3dPath: null,
    beamAngle: 25,
    fixtureVendor: { __typename: 'FixtureVendorDto', publicId: 'vendor-generic', name: 'Generic' },
  },
  channelMode: {
    __typename: 'ProjectFixtureChannelModeDto',
    publicId: 'mode-4',
    name: '4ch',
    fixtureChannelAssignments: [
      channel(`par-${index}-dimmer`, 1, 'Dimmer', 'IntensityDimmer'),
      channel(`par-${index}-red`, 2, 'Red', 'IntensityRed'),
      channel(`par-${index}-green`, 3, 'Green', 'IntensityGreen'),
      channel(`par-${index}-blue`, 4, 'Blue', 'IntensityBlue'),
    ],
  },
});

const fixtures = [
  par(1, pose(-3, 4, -2, 'z', -40)),
  par(2, pose(0, 4, -2, 'z', -40)),
  par(3, pose(3, 4, -2, 'z', -40)),
];

const boxType = {
  __typename: 'SceneObjectTypeDto',
  publicId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
  name: 'Box',
  geometryKind: 'Box',
  modelPath: null,
  isScalable: true,
  defaultSizeX: 2,
  defaultSizeY: 0.5,
  defaultSizeZ: 1,
  createdAt: now,
  updatedAt: now,
};

const lightStandType = {
  __typename: 'SceneObjectTypeDto',
  publicId: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
  name: 'Light stand',
  geometryKind: 'Gltf',
  modelPath: '/assets/3d/light_stand.glb',
  isScalable: false,
  defaultSizeX: 1,
  defaultSizeY: 1,
  defaultSizeZ: 1,
  createdAt: now,
  updatedAt: now,
};

const sceneObjects = [
  {
    __typename: 'Project3dObjectDto',
    publicId: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc',
    name: 'Box 1',
    sizeX: 2,
    sizeY: 0.5,
    sizeZ: 1,
    transform: pose(1.5, 0.25, 1, 'y', 30),
    sceneObjectType: boxType,
    createdAt: now,
    updatedAt: now,
  },
  {
    __typename: 'Project3dObjectDto',
    publicId: 'dddddddd-dddd-4ddd-8ddd-dddddddddddd',
    name: 'Light stand 1',
    sizeX: null,
    sizeY: null,
    sizeZ: null,
    transform: pose(-3, 0, -2, 'y', 0),
    sceneObjectType: lightStandType,
    createdAt: now,
    updatedAt: now,
  },
];

const demoProject = {
  ...mockedProject,
  environmentType: 'Room',
  projectFixtures: fixtures,
  project3dObjects: sceneObjects,
  projectFunctions: [],
};

const LABELS = {
  en: {
    environment: 'Environment',
    objects: 'Scene objects',
    fixtures: 'Fixtures',
    save: 'Save',
    selectedObject: 'Selected object',
    selectedFixture: 'Selected fixture',
    objectName: 'Name',
    remove: 'Delete',
    rotationZ: 'Rotation Z',
  },
  de: {
    environment: 'Umgebung',
    objects: 'Szenenobjekte',
    fixtures: 'Geräte',
    save: 'Speichern',
    selectedObject: 'Ausgewähltes Objekt',
    selectedFixture: 'Ausgewähltes Gerät',
    objectName: 'Name',
    remove: 'Löschen',
    rotationZ: 'Drehung Z',
  },
} as const;

type Locale = keyof typeof LABELS;

for (const locale of Object.keys(LABELS) as Locale[]) {
  const labels = LABELS[locale];

  test.describe(`project views manual (${locale})`, () => {
    test.beforeEach(async ({ page }) => {
      await mockGraphql(page);
      await page.route('**/graphql', async route => {
        const body = route.request().postDataJSON() as { operationName?: string } | null;
        if (body?.operationName === 'GetProject') {
          await route.fulfill({ json: { data: { project: demoProject } } });
        } else if (body?.operationName === 'GetSceneObjectTypes') {
          await route.fulfill({ json: { data: { sceneObjectTypes: [boxType, lightStandType] } } });
        } else {
          await route.fallback();
        }
      });
      // Tall enough that the whole side panel fits without scrolling.
      await page.setViewportSize({ width: 1280, height: 1500 });
      await page.goto(`/${locale}/project/${demoProject.publicId}/3d`);
      await expect(page.getByRole('heading', { name: labels.environment, level: 3 })).toBeVisible();
    });

    test('environment', async ({ page }) => {
      await shoot(page, imagePath(locale, 'views-environment.png', SECTION), [
        page.getByRole('heading', { name: labels.environment, level: 3 }),
        page.getByRole('button', { name: labels.save, exact: true }),
      ]);
    });

    test('scene object', async ({ page }) => {
      await page.getByRole('combobox', { name: labels.selectedObject, exact: true }).click();
      const option = page.getByRole('option', { name: 'Box 1' });
      await option.click();
      await expect(option).toBeHidden();
      await expect(page.getByRole('textbox', { name: labels.objectName, exact: true })).toHaveValue('Box 1');
      await page.waitForFunction(() => document.getAnimations().length === 0);

      await shoot(page, imagePath(locale, 'views-scene-object.png', SECTION), [
        page.getByRole('heading', { name: labels.objects, level: 3 }),
        page.getByRole('button', { name: labels.remove, exact: true }),
      ]);
    });

    test('fixture', async ({ page }) => {
      await page.getByRole('combobox', { name: labels.selectedFixture, exact: true }).click();
      const option = page.getByRole('option', { name: 'LED Par [2]' });
      await option.click();
      await expect(option).toBeHidden();
      const rotationZ = page.getByRole('textbox', { name: labels.rotationZ });
      await expect(rotationZ).toBeVisible();
      await page.waitForFunction(() => document.getAnimations().length === 0);

      await shoot(page, imagePath(locale, 'views-fixture.png', SECTION), [
        page.getByRole('heading', { name: labels.fixtures, level: 3 }),
        rotationZ,
      ]);
    });
  });
}
