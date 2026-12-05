import { expect, test } from '@playwright/test';
import { mockGraphql, mockedProject } from '../graphql-mock';
import { imagePath, shoot } from './manual-shots';

const SECTION = 'functions';
const MATRIX_ID = '66666666-6666-4666-8666-666666666666';
const now = '2026-01-01T00:00:00.000Z';

const channel = (publicId: string, channelNumber: number, name: string, preset: string) => ({
  __typename: 'FixtureChannelAssignmentDto',
  publicId,
  channelNumber,
  fixtureChannelDefinition: { __typename: 'FixtureChannelDefinitionDto', name, preset, fixtureChannelRanges: [] },
});

const par = (index: number) => ({
  __typename: 'ProjectFixtureDto',
  publicId: `5555555${index}-5555-4555-8555-555555555555`,
  startAddress: 1 + (index - 1) * 4,
  transform: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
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

const pars = [1, 2, 3, 4].map(par);

const matrix = {
  __typename: 'ProjectFunctionDto',
  publicId: MATRIX_ID,
  name: 'Front wall',
  type: 'RgbMatrix',
  sequence: null,
  rgbMatrix: {
    __typename: 'RgbMatrixPropertiesDto',
    width: 4,
    height: 1,
    cells: pars.map(fixture => fixture.publicId),
    pattern: 'Alternate',
    alternate: {
      __typename: 'AlternateSettingsDto',
      orientation: 'Horizontal',
      align: 'Start',
      blockSize: 1,
      offset: 0,
    },
    gradient: { __typename: 'GradientSettingsDto', preset: 'Rainbow', size: 2, orientation: 'Horizontal' },
    colors: ['#ff0000', '#0000ff'],
    fadeIn: 0,
    hold: 500,
    fadeOut: 0,
    direction: 'Forward',
    runOrder: 'Loop',
    stopFadeOut: null,
  },
};

const demoProject = { ...mockedProject, projectFixtures: pars, project3dObjects: [], projectFunctions: [matrix] };

// Rainbow at size 2 across 4 cells: red, yellow, green, cyan, then scrolling on by one blend per step.
const RAINBOW = ['#ff0000', '#808000', '#00ff00', '#008080', '#0000ff', '#800080'];
const gradientFrames = RAINBOW.map((_, step) =>
  Array.from({ length: 4 }, (__, cell) => RAINBOW[(cell + step) % RAINBOW.length] ?? '#000000'),
);

const LABELS = {
  en: {
    add: 'Add function',
    matrix: 'RGB Matrix',
    alternate: 'Alternate',
    gradient: 'Gradient',
    orientation: 'Orientation',
    name: 'Name',
    stopFadeOut: 'Fade out on stop (ms)',
    save: 'Save',
    back: 'Back',
  },
  de: {
    add: 'Funktion hinzufügen',
    matrix: 'RGB-Matrix',
    alternate: 'Abwechselnd',
    gradient: 'Verlauf',
    orientation: 'Anordnung',
    name: 'Name',
    stopFadeOut: 'Ausblenden beim Stopp (ms)',
    save: 'Speichern',
    back: 'Zurück',
  },
} as const;

type Locale = keyof typeof LABELS;

for (const locale of Object.keys(LABELS) as Locale[]) {
  const labels = LABELS[locale];

  test.describe(`rgb matrix manual (${locale})`, () => {
    test.beforeEach(async ({ page }) => {
      await mockGraphql(page);
      await page.route('**/graphql', async route => {
        const body = route.request().postDataJSON() as {
          operationName?: string;
          variables?: { input?: { pattern?: string } };
        } | null;
        if (body?.operationName === 'GetProject') {
          await route.fulfill({ json: { data: { project: demoProject } } });
        } else if (body?.operationName === 'RgbMatrixPreview' && body.variables?.input?.pattern === 'Gradient') {
          await route.fulfill({ json: { data: { rgbMatrixPreview: gradientFrames } } });
        } else {
          await route.fallback();
        }
      });
    });

    test('add menu', async ({ page }) => {
      await page.goto(`/${locale}/project/${demoProject.publicId}/functions`);
      const add = page.getByRole('button', { name: labels.add });
      await add.click();
      const item = page.getByRole('menuitem', { name: labels.matrix });
      await expect(item).toBeVisible();

      await shoot(page, imagePath(locale, 'rgb-matrix-add.png', SECTION), [add, item]);
    });

    test('editor', async ({ page }) => {
      await page.goto(`/${locale}/project/${demoProject.publicId}/functions/${MATRIX_ID}`);
      const cells = page.getByRole('img', { name: /^(Cell|Zelle) \d+: #/ });
      await expect(cells).toHaveCount(4);

      await shoot(page, imagePath(locale, 'rgb-matrix-editor.png', SECTION), [
        page.getByRole('button', { name: labels.back }),
        page.locator('label').filter({ hasText: new RegExp(`^${labels.name}$`) }),
        page.locator('label').filter({ hasText: labels.stopFadeOut }),
        page.getByRole('button', { name: labels.save, exact: true }),
        cells.last(),
      ]);
    });

    test('gradient', async ({ page }) => {
      await page.goto(`/${locale}/project/${demoProject.publicId}/functions/${MATRIX_ID}`);
      await page.getByText(labels.gradient, { exact: true }).click();
      // The segmented control slides its highlight; shoot it at rest.
      await page.waitForFunction(() => document.getAnimations().length === 0);
      const cells = page.getByRole('img', { name: /^(Cell|Zelle) \d+: #/ });
      await expect(cells.nth(1)).toHaveAccessibleName(/#808000|#00ff00|#008080|#0000ff|#800080|#ff0000/);
      await expect(page.getByRole('img', { name: /: #808000$/ }).first()).toBeVisible();

      await shoot(page, imagePath(locale, 'rgb-matrix-gradient.png', SECTION), [
        page.getByText(labels.alternate, { exact: true }),
        page.locator('label').filter({ hasText: new RegExp(`^${labels.orientation}$`) }),
        page.getByRole('combobox', { name: labels.orientation }),
        cells.first(),
        cells.last(),
      ]);
    });
  });
}
