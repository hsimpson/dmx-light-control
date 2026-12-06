import { expect, test } from '@playwright/test';
import { mockGraphql, mockedProject } from '../graphql-mock';
import { imagePath, shoot } from './manual-shots';

const SECTION = 'projects';
const now = '2026-01-01T00:00:00.000Z';
const DMX_UNIVERSE_SIZE = 512;
const CHANNELS_PER_ROW = 24;
const UNIVERSE_ROWS_SHOWN = 3;

const channel = (id: string, channelNumber: number, name: string, preset: string) => ({
  __typename: 'FixtureChannelAssignmentDto',
  publicId: id,
  channelNumber,
  fixtureChannelDefinition: { __typename: 'FixtureChannelDefinitionDto', name, preset, fixtureChannelRanges: [] },
});

const patch = (id: string, name: string, startAddress: number, channels: { name: string; preset: string }[]) => ({
  __typename: 'ProjectFixtureDto',
  publicId: id,
  startAddress,
  transform: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
  createdAt: now,
  updatedAt: now,
  fixture: {
    __typename: 'ProjectFixtureFixtureDto',
    publicId: `fixture-${id}`,
    name,
    model3dPath: null,
    beamAngle: 25,
    fixtureVendor: { __typename: 'FixtureVendorDto', publicId: 'vendor-generic', name: 'Generic' },
  },
  channelMode: {
    __typename: 'ProjectFixtureChannelModeDto',
    publicId: `mode-${id}`,
    name: `${channels.length}ch`,
    fixtureChannelAssignments: channels.map((entry, index) =>
      channel(`${id}-channel-${index + 1}`, index + 1, entry.name, entry.preset),
    ),
  },
});

const parChannels = [
  { name: 'Dimmer', preset: 'IntensityDimmer' },
  { name: 'Red', preset: 'IntensityRed' },
  { name: 'Green', preset: 'IntensityGreen' },
  { name: 'Blue', preset: 'IntensityBlue' },
];

// The spot starts at channel 21, so its six channels wrap from the first row of the universe into the second.
const spotChannels = [
  { name: 'Dimmer', preset: 'IntensityMasterDimmer' },
  { name: 'Red', preset: 'IntensityRed' },
  { name: 'Green', preset: 'IntensityGreen' },
  { name: 'Blue', preset: 'IntensityBlue' },
  { name: 'Strobe', preset: 'ShutterStrobeSlowFast' },
  { name: 'Color macro', preset: 'ColorMacro' },
];

const demoProject = {
  ...mockedProject,
  projectFixtures: [
    patch('aaaaaaaa-0001-4aaa-8aaa-aaaaaaaaaaaa', 'LED Par', 1, parChannels),
    patch('aaaaaaaa-0002-4aaa-8aaa-aaaaaaaaaaaa', 'LED Par', 5, parChannels),
    patch('aaaaaaaa-0003-4aaa-8aaa-aaaaaaaaaaaa', 'LED Spot', 21, spotChannels),
  ],
  project3dObjects: [],
  projectFunctions: [],
};

/** Channel number to the value the server reports; every other channel is 0. */
const LIVE_VALUES: Record<number, number> = {
  1: 255,
  2: 255,
  3: 120,
  4: 0,
  5: 180,
  6: 0,
  7: 80,
  8: 255,
  21: 200,
  22: 0,
  23: 255,
  24: 255,
  25: 0,
  26: 40,
};

const snapshot = Array.from({ length: DMX_UNIVERSE_SIZE }, (_, index) => LIVE_VALUES[index + 1] ?? 0);

const LABELS = {
  en: { dmxTab: 'DMX View', universeTab: 'Universe View' },
  de: { dmxTab: 'DMX-Ansicht', universeTab: 'Universumsansicht' },
} as const;

type Locale = keyof typeof LABELS;

for (const locale of Object.keys(LABELS) as Locale[]) {
  const labels = LABELS[locale];

  test.describe(`dmx view manual (${locale})`, () => {
    test.beforeEach(async ({ page }) => {
      await mockGraphql(page);
      await page.route('**/graphql', async route => {
        const body = route.request().postDataJSON() as { operationName?: string } | null;
        if (body?.operationName !== 'GetProject') {
          await route.fallback();
          return;
        }
        await route.fulfill({ json: { data: { project: demoProject } } });
      });
      await page.routeWebSocket(/\/dmx$/, ws => {
        ws.send(JSON.stringify({ type: 'snapshot', channels: snapshot }));
      });
    });

    test('dmx view', async ({ page }) => {
      await page.goto(`/${locale}/project/${demoProject.publicId}/dmx`);
      await expect(page.getByRole('tab', { name: labels.dmxTab, exact: true })).toHaveAttribute(
        'aria-selected',
        'true',
      );
      await expect(page.getByTestId('dmx-channel-1')).toHaveText('255');
      await expect(page.getByTestId('dmx-channel-26')).toHaveText('40');

      await shoot(page, imagePath(locale, 'dmx-view.png', SECTION), [
        page.getByRole('tablist'),
        page.getByTestId('dmx-view'),
      ]);
    });

    test('universe view', async ({ page }) => {
      await page.goto(`/${locale}/project/${demoProject.publicId}/universe`);
      await expect(page.getByRole('tab', { name: labels.universeTab, exact: true })).toHaveAttribute(
        'aria-selected',
        'true',
      );
      await expect(page.getByTestId('universe-view-grid')).toBeVisible();
      await expect(page.getByTestId('universe-fixture-label-3')).toBeVisible();

      await shoot(page, imagePath(locale, 'dmx-universe-view.png', SECTION), [
        page.getByRole('tablist'),
        page.getByTestId('universe-channel-1'),
        page.getByTestId(`universe-channel-${CHANNELS_PER_ROW * UNIVERSE_ROWS_SHOWN}`),
      ]);
    });
  });
}
