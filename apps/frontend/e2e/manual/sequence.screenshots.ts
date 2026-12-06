import { expect, test, type WebSocketRoute } from '@playwright/test';
import { mockGraphql, mockedProject } from '../graphql-mock';
import { imagePath, shoot } from './manual-shots';

const SECTION = 'functions';
const CHASE_ID = '11111111-bbbb-4bbb-8bbb-111111111111';
const STROBE_ID = '22222222-bbbb-4bbb-8bbb-222222222222';
const SWEEP_ID = '33333333-bbbb-4bbb-8bbb-333333333333';
const WALL_ID = '44444444-bbbb-4bbb-8bbb-444444444444';
const DMX_CHANNELS = 512;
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

const pars = [1, 2, 3].map(par);
const [firstPar, secondPar] = pars;
const chaseFixtures = [firstPar?.publicId ?? '', secondPar?.publicId ?? ''];

type Level = readonly [channel: number, value: number];

const step = (fadeIn: number, hold: number, fadeOut: number, levels: readonly Level[]) => ({
  __typename: 'SequenceStepDto',
  fadeIn,
  hold,
  fadeOut,
  dmxValues: levels.map(([dmxChannel, value]) => ({
    __typename: 'SequenceStepDmxValueDto',
    channel: dmxChannel,
    value,
  })),
});

/** A four-channel par (dimmer, red, green, blue) at its start address, dimmer fully open. */
const color = (start: number, red: number, green: number, blue: number): Level[] => [
  [start, 255],
  [start + 1, red],
  [start + 2, green],
  [start + 3, blue],
];

type SequenceOptions = {
  direction: 'Forward' | 'Backward';
  runOrder: 'Loop' | 'SingleShot' | 'PingPong';
  stopFadeOut: number | null;
  fixturePublicIds: string[];
};

const sequence = (
  publicId: string,
  name: string,
  { fixturePublicIds, ...options }: SequenceOptions,
  steps: ReturnType<typeof step>[],
) => ({
  __typename: 'ProjectFunctionDto',
  publicId,
  name,
  type: 'Sequence',
  rgbMatrix: null,
  sequence: { __typename: 'SequencePropertiesDto', ...options, fixturePublicIds, steps },
});

const chase = sequence(
  CHASE_ID,
  'Color chase',
  { direction: 'Forward', runOrder: 'Loop', stopFadeOut: 500, fixturePublicIds: chaseFixtures },
  [
    step(200, 800, 0, [...color(1, 255, 0, 0), ...color(5, 0, 0, 255)]),
    step(200, 800, 0, [...color(1, 0, 255, 0), ...color(5, 255, 0, 0)]),
    step(200, 800, 0, [...color(1, 0, 0, 255), ...color(5, 0, 255, 0)]),
    step(0, 400, 300, [...color(1, 255, 0, 255), ...color(5, 255, 0, 255)]),
  ],
);

const strobe = sequence(
  STROBE_ID,
  'Strobe burst',
  {
    direction: 'Forward',
    runOrder: 'SingleShot',
    stopFadeOut: null,
    fixturePublicIds: pars.map(fixture => fixture.publicId),
  },
  [
    step(0, 100, 0, [
      [1, 255],
      [5, 255],
      [9, 255],
    ]),
    step(0, 100, 0, [
      [1, 0],
      [5, 0],
      [9, 0],
    ]),
  ],
);

const sweep = sequence(
  SWEEP_ID,
  'Sweep',
  {
    direction: 'Backward',
    runOrder: 'PingPong',
    stopFadeOut: null,
    fixturePublicIds: pars.map(fixture => fixture.publicId),
  },
  [step(300, 200, 300, [[1, 255]]), step(300, 200, 300, [[5, 255]]), step(300, 200, 300, [[9, 255]])],
);

const wall = {
  __typename: 'ProjectFunctionDto',
  publicId: WALL_ID,
  name: 'Front wall',
  type: 'RgbMatrix',
  sequence: null,
  rgbMatrix: {
    __typename: 'RgbMatrixPropertiesDto',
    width: 3,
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
    direction: 'Forward',
    runOrder: 'Loop',
    stopFadeOut: null,
  },
};

const demoProject = {
  ...mockedProject,
  projectFixtures: pars,
  project3dObjects: [],
  projectFunctions: [chase, strobe, sweep, wall],
};

const LABELS = {
  en: {
    add: 'Add function',
    back: 'Back',
    name: 'Name',
    stopFadeOut: 'Fade out on stop (ms)',
    live: 'Live',
    fixtures: 'Fixtures',
    expandAll: 'Expand all',
    matrix: 'Sequence steps',
    hold: 'Hold (ms)',
    step: 'Step',
    clear: 'Clear',
    captured: '2 channels captured',
  },
  de: {
    add: 'Funktion hinzufügen',
    back: 'Zurück',
    name: 'Name',
    stopFadeOut: 'Ausblenden beim Stopp (ms)',
    live: 'Live',
    fixtures: 'Fixtures',
    expandAll: 'Alle ausklappen',
    matrix: 'Sequenzschritte',
    hold: 'Halten (ms)',
    step: 'Schritt',
    clear: 'Leeren',
    captured: '2 Kanäle erfasst',
  },
} as const;

type Locale = keyof typeof LABELS;

for (const locale of Object.keys(LABELS) as Locale[]) {
  const labels = LABELS[locale];

  test.describe(`sequence manual (${locale})`, () => {
    const connection: { socket?: WebSocketRoute } = {};

    test.beforeEach(async ({ page }) => {
      await mockGraphql(page);
      await page.route('**/graphql', async route => {
        const body = route.request().postDataJSON() as { operationName?: string } | null;
        if (body?.operationName === 'GetProject') {
          await route.fulfill({ json: { data: { project: demoProject } } });
        } else {
          await route.fallback();
        }
      });
      await page.routeWebSocket(/\/dmx$/, ws => {
        connection.socket = ws;
        ws.send(JSON.stringify({ type: 'snapshot', channels: Array.from({ length: DMX_CHANNELS }, () => 0) }));
      });
    });

    test('function list', async ({ page }) => {
      await page.goto(`/${locale}/project/${demoProject.publicId}/functions`);
      const lastRow = page.getByRole('row').filter({ hasText: 'Front wall' });
      await expect(lastRow).toBeVisible();

      await shoot(page, imagePath(locale, 'sequence-list.png', SECTION), [
        page.getByRole('tablist'),
        page.getByRole('button', { name: labels.add }),
        lastRow,
      ]);
    });

    test('editor', async ({ page }) => {
      await page.setViewportSize({ width: 1500, height: 1100 });
      await page.goto(`/${locale}/project/${demoProject.publicId}/functions/${CHASE_ID}`);
      const grid = page.getByRole('grid', { name: labels.matrix });
      await expect(grid).toBeVisible();
      await expect(page.getByRole('gridcell', { name: `${labels.hold}, ${labels.step} 1`, exact: true })).toHaveText(
        '800',
      );

      await page.getByRole('button', { name: labels.fixtures }).click();
      const thirdPar = page.getByText('LED Par [3]', { exact: true });
      await expect(thirdPar).toBeVisible();
      await page.getByRole('button', { name: labels.expandAll, exact: true }).click();
      await page.getByRole('gridcell', { name: `${labels.hold}, ${labels.step} 2`, exact: true }).click();
      await page.waitForFunction(() => document.getAnimations().length === 0);

      await shoot(page, imagePath(locale, 'sequence-editor.png', SECTION), [
        page.getByRole('button', { name: labels.back }),
        page.locator('label').filter({ hasText: new RegExp(`^${labels.name}$`) }),
        page.locator('label').filter({ hasText: labels.stopFadeOut }),
        page.getByRole('button', { name: labels.clear, exact: true }),
        thirdPar,
        grid,
      ]);
    });

    test('live mode', async ({ page }) => {
      await page.setViewportSize({ width: 1500, height: 1100 });
      await page.goto(`/${locale}/project/${demoProject.publicId}/functions/${CHASE_ID}`);
      await expect(page.getByRole('grid', { name: labels.matrix })).toBeVisible();
      await page.getByRole('gridcell', { name: `${labels.hold}, ${labels.step} 2`, exact: true }).click();

      const liveSwitch = page.getByRole('switch', { name: labels.live, exact: true });
      await expect(liveSwitch).toBeEnabled();
      // Mantine hides the switch input visually; force the click onto it.
      await liveSwitch.check({ force: true });
      await expect(page.getByText('LIVE', { exact: true })).toBeVisible();
      const panel = page.getByTestId('sequence-slider-panel');
      await expect(panel).toBeVisible();
      await expect(page.getByRole('slider')).toHaveCount(8);

      // Values that change without the editor sending them count as captured.
      expect(connection.socket).toBeDefined();
      connection.socket?.send(
        JSON.stringify({
          type: 'delta',
          values: [
            { channel: 2, value: 180 },
            { channel: 3, value: 90 },
          ],
        }),
      );
      await expect(page.getByText(labels.captured)).toBeVisible();
      await page.waitForFunction(() => document.getAnimations().length === 0);

      await shoot(page, imagePath(locale, 'sequence-live.png', SECTION), [
        page.getByRole('button', { name: labels.back }),
        page.locator('label').filter({ hasText: new RegExp(`^${labels.name}$`) }),
        page.locator('label').filter({ hasText: labels.stopFadeOut }),
        page.getByRole('button', { name: labels.clear, exact: true }),
        panel,
      ]);
    });
  });
}
