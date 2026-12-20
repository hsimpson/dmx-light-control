import { expect, type Page, test } from '@playwright/test';
import { mockGraphql, mockedFixture } from './graphql-mock';

const LIST_LENGTH = 40;

/** The mocked fixture with more channels and channel modes than fit on screen. */
const mockLongFixture = async (page: Page) => {
  const [mode] = mockedFixture.fixtureChannelModes;
  const [assignment] = mode?.fixtureChannelAssignments ?? [];
  const numbers = Array.from({ length: LIST_LENGTH }, (_, index) => index + 1);
  const fixture = {
    ...mockedFixture,
    fixtureChannelDefinitions: numbers.map(number => ({
      ...assignment?.fixtureChannelDefinition,
      publicId: `def-${number}`,
      name: `Channel ${number}`,
      order: number,
    })),
    fixtureChannelModes: numbers.map(number => ({
      ...mode,
      publicId: `mode-${number}`,
      name: `Mode ${number}`,
      order: number,
      fixtureChannelAssignments: [],
    })),
  };
  await page.route('**/graphql', async route => {
    if (route.request().postData()?.includes('"GetFixture"')) {
      await route.fulfill({ json: { data: { fixture } } });
    } else {
      await route.fallback();
    }
  });
};

test.describe('fixture detail', () => {
  test.beforeEach(async ({ page }) => {
    await mockGraphql(page);
  });

  test('navigates from list to the general tab', async ({ page }) => {
    await page.goto('/de/fixture/list');
    await page.getByRole('cell', { name: mockedFixture.name }).click();

    await expect(page).toHaveURL(new RegExp(`/de/fixture/${mockedFixture.publicId}/general$`));
    await expect(
      page.getByRole('heading', { name: `${mockedFixture.fixtureVendor.name} / ${mockedFixture.name}` }),
    ).toBeVisible();
    await expect(page.getByRole('tab', { name: 'Allgemein' })).toHaveAttribute('aria-selected', 'true');
  });

  test('redirects bare fixture detail URL to the general tab', async ({ page }) => {
    await page.goto(`/de/fixture/${mockedFixture.publicId}`);

    await expect(page).toHaveURL(new RegExp(`/de/fixture/${mockedFixture.publicId}/general$`));
    await expect(page.getByRole('tab', { name: 'Allgemein' })).toHaveAttribute('aria-selected', 'true');
  });

  test('preserves the active tab on reload', async ({ page }) => {
    await page.goto(`/de/fixture/${mockedFixture.publicId}/channels`);

    await expect(page.getByRole('tab', { name: 'Kanäle' })).toHaveAttribute('aria-selected', 'true');

    await page.reload();

    await expect(page).toHaveURL(new RegExp(`/de/fixture/${mockedFixture.publicId}/channels$`));
    await expect(page.getByRole('tab', { name: 'Kanäle' })).toHaveAttribute('aria-selected', 'true');
  });

  test('switches tabs via URL when clicking a tab', async ({ page }) => {
    await page.goto(`/de/fixture/${mockedFixture.publicId}/general`);

    await page.getByRole('tab', { name: 'Kanalmodi' }).click();

    await expect(page).toHaveURL(new RegExp(`/de/fixture/${mockedFixture.publicId}/channel-modes$`));
    await expect(page.getByRole('tab', { name: 'Kanalmodi' })).toHaveAttribute('aria-selected', 'true');
  });

  test('shows dimensions on the properties tab', async ({ page }) => {
    await page.goto(`/de/fixture/${mockedFixture.publicId}/properties`);

    await expect(page.getByRole('tab', { name: 'Eigenschaften' })).toHaveAttribute('aria-selected', 'true');
    await expect(
      page.getByRole('heading', { name: `${mockedFixture.fixtureVendor.name} / ${mockedFixture.name}` }),
    ).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Abmessungen' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Assets' })).toBeVisible();
  });

  test('shows the general tab when adding a fixture', async ({ page }) => {
    await page.goto('/de/fixture/new');

    await expect(page).toHaveURL(/\/de\/fixture\/new\/general$/);
    await expect(page.getByRole('heading', { name: 'Fixture hinzufügen' })).toBeVisible();
    await expect(page.getByRole('tab', { name: 'Allgemein' })).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByRole('tab', { name: 'Eigenschaften' })).toBeVisible();
  });

  for (const { tab, last } of [
    { tab: 'channels', last: `Channel ${LIST_LENGTH}` },
    { tab: 'channel-modes', last: `Mode ${LIST_LENGTH}` },
  ]) {
    test(`scrolls a long ${tab} list to its last entry`, async ({ page }) => {
      await mockLongFixture(page);
      await page.goto(`/de/fixture/${mockedFixture.publicId}/${tab}`);
      const entry = page.getByText(last, { exact: true });
      await expect(entry).toBeAttached();

      await page.getByRole('tabpanel').hover();
      await page.mouse.wheel(0, 10_000);

      await expect(entry).toBeInViewport({ ratio: 1 });
    });
  }

  test('scrolls the properties to the 3D model in a small window', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 600 });
    await page.goto(`/de/fixture/${mockedFixture.publicId}/properties`);
    const modelCanvas = page.getByRole('tabpanel').locator('canvas').first();
    await expect(modelCanvas).toBeAttached();

    // Over the tab's heading: the wheel over the 3D preview would zoom it.
    await page.getByRole('heading', { name: 'Abmessungen' }).hover();
    await page.mouse.wheel(0, 10_000);

    // Not 1: the canvas ends on a fraction of a pixel.
    await expect(modelCanvas).toBeInViewport({ ratio: 0.99 });
  });

  test('scrolls a long vendor dropdown to its last vendor', async ({ page }) => {
    const fixtureVendors = Array.from({ length: LIST_LENGTH }, (_, index) => ({
      ...mockedFixture.fixtureVendor,
      publicId: `vendor-${index + 1}`,
      name: `Vendor ${index + 1}`,
    }));
    await page.route('**/graphql', async route => {
      if (route.request().postData()?.includes('"GetFixtureVendors"')) {
        await route.fulfill({ json: { data: { fixtureVendors } } });
      } else {
        await route.fallback();
      }
    });
    await page.goto('/de/fixture/new/general');
    await page.getByRole('textbox', { name: 'Hersteller' }).click();

    await page.getByRole('option').first().hover();
    await page.mouse.wheel(0, 10_000);

    await expect(page.getByRole('option', { name: `Vendor ${LIST_LENGTH}` })).toBeInViewport({ ratio: 0.95 });
  });
});
