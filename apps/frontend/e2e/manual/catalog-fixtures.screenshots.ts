import { expect, test } from '@playwright/test';
import { mockGraphql } from '../graphql-mock';
import { imagePath, shoot } from './manual-shots';

const SECTION = 'catalog';
const now = '2026-01-15T12:00:00.000Z';
const PAR_ID = 'fixture-par';

type RangeSpec = readonly [dmxStart: number, dmxEnd: number, description: string];
type DefinitionSpec = { name: string; preset: string; ranges?: readonly RangeSpec[] };
type ModeSpec = { name: string; channels: string[] };
type FixtureSpec = {
  publicId: string;
  vendor: string;
  name: string;
  size?: { weight: number; width: number; length: number; height: number; beamAngle: number };
  definitions?: DefinitionSpec[];
  modes: ModeSpec[];
};

const buildFixture = ({ publicId, vendor, name, size, definitions = [], modes }: FixtureSpec) => {
  const definitionDtos = definitions.map((definition, index) => ({
    __typename: 'FixtureChannelDefinitionDto',
    publicId: `${publicId}-definition-${index + 1}`,
    name: definition.name,
    order: index,
    preset: definition.preset,
    createdAt: now,
    updatedAt: now,
    fixtureChannelRanges: (definition.ranges ?? []).map(([dmxStart, dmxEnd, description], rangeIndex) => ({
      __typename: 'FixtureChannelRangeDto',
      publicId: `${publicId}-definition-${index + 1}-range-${rangeIndex + 1}`,
      dmxStart,
      dmxEnd,
      description,
      createdAt: now,
      updatedAt: now,
    })),
  }));

  return {
    __typename: 'FixtureDto',
    publicId,
    name,
    weight: size?.weight ?? null,
    width: size?.width ?? null,
    length: size?.length ?? null,
    height: size?.height ?? null,
    beamAngle: size?.beamAngle ?? 30,
    picturePath: null,
    picture2dPath: null,
    model3dPath: null,
    createdAt: now,
    updatedAt: now,
    fixtureVendor: {
      __typename: 'FixtureVendorDto',
      publicId: `vendor-${vendor.toLowerCase().replaceAll(' ', '-')}`,
      name: vendor,
      createdAt: now,
      updatedAt: now,
    },
    fixtureChannelDefinitions: definitionDtos,
    fixtureChannelModes: modes.map((mode, modeIndex) => ({
      __typename: 'FixtureChannelModeDto',
      publicId: `${publicId}-mode-${modeIndex + 1}`,
      name: mode.name,
      order: modeIndex,
      createdAt: now,
      updatedAt: now,
      fixtureChannelAssignments: mode.channels.map((channelName, channelIndex) => {
        const definition = definitionDtos.find(candidate => candidate.name === channelName);
        if (!definition) {
          throw new Error(`Unknown channel definition ${channelName}`);
        }
        return {
          __typename: 'FixtureChannelAssignmentDto',
          publicId: `${publicId}-mode-${modeIndex + 1}-assignment-${channelIndex + 1}`,
          channelNumber: channelIndex + 1,
          createdAt: now,
          updatedAt: now,
          fixtureChannelDefinition: definition,
        };
      }),
    })),
  };
};

const par = buildFixture({
  publicId: PAR_ID,
  vendor: 'Generic',
  name: 'LED Par',
  size: { weight: 1.8, width: 0.22, length: 0.22, height: 0.28, beamAngle: 25 },
  definitions: [
    { name: 'Dimmer', preset: 'IntensityDimmer' },
    { name: 'Red', preset: 'IntensityRed' },
    { name: 'Green', preset: 'IntensityGreen' },
    { name: 'Blue', preset: 'IntensityBlue' },
    {
      name: 'Strobe',
      preset: 'ShutterStrobeSlowFast',
      ranges: [
        [0, 9, 'No strobe'],
        [10, 249, 'Strobe, slow to fast'],
        [250, 255, 'Random strobe'],
      ],
    },
  ],
  modes: [
    { name: '4ch', channels: ['Dimmer', 'Red', 'Green', 'Blue'] },
    { name: '5ch', channels: ['Dimmer', 'Red', 'Green', 'Blue', 'Strobe'] },
  ],
});

const catalog = [
  par,
  buildFixture({
    publicId: 'fixture-bar',
    vendor: 'Generic',
    name: 'LED Bar 8',
    modes: [
      { name: '3ch', channels: [] },
      { name: '24ch', channels: [] },
    ],
  }),
  buildFixture({
    publicId: 'fixture-spot',
    vendor: 'Acme Lights',
    name: 'Spot 250',
    modes: [
      { name: '8ch', channels: [] },
      { name: '12ch', channels: [] },
    ],
  }),
  buildFixture({
    publicId: 'fixture-wash',
    vendor: 'Acme Lights',
    name: 'Wash 60',
    modes: [
      { name: '7ch', channels: [] },
      { name: '11ch', channels: [] },
    ],
  }),
  buildFixture({
    publicId: 'fixture-beam',
    vendor: 'Nova Stage',
    name: 'Beam 230',
    modes: [{ name: '16ch', channels: [] }],
  }),
];

const LABELS = {
  en: {
    listTitle: 'Fixture list',
    add: 'Add Fixture',
    import: 'Import fixtures',
    export: 'Export fixtures',
    dimensions: 'Dimensions',
    beamAngle: 'Beam angle',
    preset: 'Preset',
    assign: 'Assign a channel definition',
  },
  de: {
    listTitle: 'Fixtureliste',
    add: 'Fixture hinzufügen',
    import: 'Fixtures importieren',
    export: 'Fixtures exportieren',
    dimensions: 'Abmessungen',
    beamAngle: 'Abstrahlwinkel',
    preset: 'Voreinstellung',
    assign: 'Kanaldefinition zuweisen',
  },
} as const;

type Locale = keyof typeof LABELS;

for (const locale of Object.keys(LABELS) as Locale[]) {
  const labels = LABELS[locale];
  const detailUrl = (tab: string) => `/${locale}/fixture/${PAR_ID}/${tab}`;

  test.describe(`catalog fixtures manual (${locale})`, () => {
    test.use({ timezoneId: 'UTC' });

    test.beforeEach(async ({ page }) => {
      await mockGraphql(page);
      await page.route('**/graphql', async route => {
        const body = route.request().postDataJSON() as {
          operationName?: string;
          variables?: { publicId?: string };
        } | null;
        if (body?.operationName === 'GetFixtures') {
          await route.fulfill({ json: { data: { fixtures: catalog } } });
        } else if (body?.operationName === 'GetFixture') {
          const fixture = catalog.find(entry => entry.publicId === body.variables?.publicId) ?? null;
          await route.fulfill({ json: { data: { fixture } } });
        } else {
          await route.fallback();
        }
      });
    });

    test('list', async ({ page }) => {
      await page.goto(`/${locale}/fixture/list`);
      await expect(page.getByRole('row')).toHaveCount(catalog.length + 1);
      await page.waitForFunction(() => document.getAnimations().length === 0);

      await shoot(page, imagePath(locale, 'fixtures-list.png', SECTION), [
        page.getByRole('heading', { name: labels.listTitle }),
        page.getByRole('link', { name: labels.add, exact: true }),
        page.getByRole('button', { name: labels.import, exact: true }),
        page.getByRole('button', { name: labels.export, exact: true }),
        page.getByRole('table'),
      ]);
    });

    test('properties', async ({ page }) => {
      await page.goto(detailUrl('properties'));
      const beamAngle = page.getByLabel(labels.beamAngle, { exact: true });
      await expect(beamAngle).toHaveValue(/^25/);
      await page.waitForFunction(() => document.getAnimations().length === 0);

      await shoot(page, imagePath(locale, 'fixtures-properties.png', SECTION), [
        page.getByRole('heading', { name: 'Generic / LED Par' }),
        page.getByRole('tablist'),
        page.getByRole('heading', { name: labels.dimensions }),
        beamAngle,
      ]);
    });

    test('channels', async ({ page }) => {
      await page.setViewportSize({ width: 1500, height: 1100 });
      await page.goto(detailUrl('channels'));
      await page.getByRole('listitem').getByText('Strobe', { exact: true }).click();
      await expect(page.getByRole('combobox', { name: labels.preset, exact: true })).toHaveValue(
        'ShutterStrobeSlowFast',
      );
      await expect(page.getByRole('row')).toHaveCount(4);
      await page.mouse.move(0, 0);
      await page.waitForFunction(() => document.getAnimations().length === 0);

      await shoot(page, imagePath(locale, 'fixtures-channels.png', SECTION), [
        page.getByRole('heading', { name: 'Generic / LED Par' }),
        page.getByRole('tablist'),
        page.getByRole('listitem').first(),
        page.getByRole('listitem').last(),
        page.getByRole('table'),
      ]);
    });

    test('channel modes', async ({ page }) => {
      await page.setViewportSize({ width: 1500, height: 1100 });
      await page.goto(detailUrl('channel-modes'));
      await page.getByRole('listitem').getByText('5ch', { exact: true }).click();
      await expect(page.getByRole('listitem').getByText('Strobe', { exact: true })).toBeVisible();
      await page.mouse.move(0, 0);
      await page.waitForFunction(() => document.getAnimations().length === 0);

      await shoot(page, imagePath(locale, 'fixtures-channel-modes.png', SECTION), [
        page.getByRole('heading', { name: 'Generic / LED Par' }),
        page.getByRole('tablist'),
        page.getByPlaceholder(labels.assign),
        page.getByRole('listitem').first(),
        page.getByRole('listitem').last(),
      ]);
    });
  });
}
