import { expect, type Page, test } from '@playwright/test';
import { mockGraphql, mockedFixture, mockedProject } from '../graphql-mock';
import { imagePath, shoot } from './manual-shots';

const SECTION = 'projects';
const now = '2026-01-01T00:00:00.000Z';

type CatalogMode = { publicId: string; name: string; channels: string[] };
type CatalogFixture = { publicId: string; vendor: string; name: string; modes: CatalogMode[] };

const PAR: CatalogFixture = {
  publicId: 'fixture-par',
  vendor: 'Generic',
  name: 'LED Par',
  modes: [
    { publicId: 'par-3ch', name: '3ch', channels: ['Red', 'Green', 'Blue'] },
    { publicId: 'par-4ch', name: '4ch', channels: ['Dimmer', 'Red', 'Green', 'Blue'] },
  ],
};

const SPOT: CatalogFixture = {
  publicId: 'fixture-spot',
  vendor: 'Acme Lights',
  name: 'Spot 250',
  modes: [
    {
      publicId: 'spot-8ch',
      name: '8ch',
      channels: ['Pan', 'Tilt', 'Dimmer', 'Shutter', 'Color', 'Gobo', 'Zoom', 'Speed'],
    },
  ],
};

const catalog = [PAR, SPOT];

const catalogMode = (mode: CatalogMode) => ({
  __typename: 'FixtureChannelModeDto',
  publicId: mode.publicId,
  name: mode.name,
  order: 0,
  createdAt: now,
  updatedAt: now,
  fixtureChannelAssignments: mode.channels.map((name, index) => ({
    __typename: 'FixtureChannelAssignmentDto',
    publicId: `${mode.publicId}-assignment-${index + 1}`,
    channelNumber: index + 1,
    createdAt: now,
    updatedAt: now,
    fixtureChannelDefinition: {
      __typename: 'FixtureChannelDefinitionDto',
      publicId: `${mode.publicId}-definition-${index + 1}`,
      name,
      order: index,
      preset: 'Other',
      createdAt: now,
      updatedAt: now,
      fixtureChannelRanges: [],
    },
  })),
});

const catalogFixture = (fixture: CatalogFixture) => ({
  ...mockedFixture,
  publicId: fixture.publicId,
  name: fixture.name,
  fixtureVendor: { ...mockedFixture.fixtureVendor, publicId: `vendor-${fixture.vendor}`, name: fixture.vendor },
  fixtureChannelModes: fixture.modes.map(catalogMode),
});

const patched = (index: number, fixture: CatalogFixture, mode: CatalogMode, startAddress: number) => ({
  __typename: 'ProjectFixtureDto',
  publicId: `patched-${index}`,
  startAddress,
  transform: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
  createdAt: now,
  updatedAt: now,
  fixture: {
    __typename: 'ProjectFixtureFixtureDto',
    publicId: fixture.publicId,
    name: fixture.name,
    model3dPath: null,
    beamAngle: 25,
    fixtureVendor: { __typename: 'FixtureVendorDto', publicId: `vendor-${fixture.vendor}`, name: fixture.vendor },
  },
  channelMode: {
    __typename: 'ProjectFixtureChannelModeDto',
    publicId: mode.publicId,
    name: mode.name,
    fixtureChannelAssignments: mode.channels.map((name, channelIndex) => ({
      __typename: 'FixtureChannelAssignmentDto',
      publicId: `patched-${index}-assignment-${channelIndex + 1}`,
      channelNumber: channelIndex + 1,
      fixtureChannelDefinition: {
        __typename: 'FixtureChannelDefinitionDto',
        name,
        preset: 'Other',
        fixtureChannelRanges: [],
      },
    })),
  },
});

const [, par4] = PAR.modes;
const [spot8] = SPOT.modes;
if (!par4 || !spot8) {
  throw new Error('Demo catalog is incomplete');
}

const demoProject = {
  ...mockedProject,
  projectFixtures: [
    patched(1, PAR, par4, 1),
    patched(2, PAR, par4, 5),
    patched(3, PAR, par4, 9),
    patched(4, SPOT, spot8, 17),
    patched(5, SPOT, spot8, 25),
  ],
  project3dObjects: [],
  projectFunctions: [],
};

const LABELS = {
  en: {
    tab: 'Fixtures',
    add: 'Add fixture',
    fixture: 'Fixture',
    channelMode: 'Channel mode',
    startAddress: 'Start address',
    endAddress: 'End address',
    channels: 'Channels',
    overlap: 'This address range overlaps another fixture in the project',
    save: 'Save',
  },
  de: {
    tab: 'Geräte',
    add: 'Gerät hinzufügen',
    fixture: 'Gerät',
    channelMode: 'Kanalmodus',
    startAddress: 'Startadresse',
    endAddress: 'Endadresse',
    channels: 'Kanäle',
    overlap: 'Dieser Adressbereich überschneidet sich mit einem anderen Gerät im Projekt',
    save: 'Speichern',
  },
} as const;

type Locale = keyof typeof LABELS;

/** Opens the add dialog with LED Par in 3ch mode and the given start address. */
const fillAddDialog = async (page: Page, labels: (typeof LABELS)[Locale], startAddress: string) => {
  await page.getByRole('button', { name: labels.add, exact: true }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('combobox', { name: labels.fixture, exact: true }).click();
  await page.getByRole('option', { name: /LED Par/ }).click();
  await dialog.getByRole('combobox', { name: labels.channelMode, exact: true }).click();
  await page.getByRole('option', { name: '3ch', exact: true }).click();
  const address = dialog.getByLabel(labels.startAddress, { exact: true });
  await address.fill(startAddress);
  await expect(address).toHaveValue(startAddress);
  await expect(page.getByRole('option')).toHaveCount(0);
  // The modal and the select dropdown fade; shoot them at rest.
  await page.waitForFunction(() => document.getAnimations().length === 0);
  return dialog;
};

for (const locale of Object.keys(LABELS) as Locale[]) {
  const labels = LABELS[locale];

  test.describe(`project fixtures manual (${locale})`, () => {
    test.beforeEach(async ({ page }) => {
      await mockGraphql(page);
      await page.route('**/graphql', async route => {
        const body = route.request().postDataJSON() as { operationName?: string } | null;
        if (body?.operationName === 'GetProject') {
          await route.fulfill({ json: { data: { project: demoProject } } });
        } else if (body?.operationName === 'GetFixtures') {
          await route.fulfill({ json: { data: { fixtures: catalog.map(catalogFixture) } } });
        } else {
          await route.fallback();
        }
      });
      await page.goto(`/${locale}/project/${demoProject.publicId}/fixtures`);
      await expect(page.getByRole('row')).toHaveCount(demoProject.projectFixtures.length + 1);
    });

    test('table', async ({ page }) => {
      await shoot(page, imagePath(locale, 'fixtures-table.png', SECTION), [
        page.getByRole('tab', { name: labels.tab, exact: true }),
        page.getByRole('button', { name: labels.add, exact: true }),
        page.getByRole('table'),
      ]);
    });

    test('add dialog', async ({ page }) => {
      const dialog = await fillAddDialog(page, labels, '13');
      await expect(dialog.getByText(`${labels.channels}: 3 · ${labels.endAddress}: 15`)).toBeVisible();
      await expect(dialog.getByRole('button', { name: labels.save, exact: true })).toBeEnabled();

      await shoot(page, imagePath(locale, 'fixtures-add.png', SECTION), [dialog]);
    });

    test('address overlap', async ({ page }) => {
      const dialog = await fillAddDialog(page, labels, '10');
      await expect(dialog.getByText(labels.overlap)).toBeVisible();
      await expect(dialog.getByRole('button', { name: labels.save, exact: true })).toBeDisabled();

      await shoot(page, imagePath(locale, 'fixtures-overlap.png', SECTION), [dialog]);
    });
  });
}
