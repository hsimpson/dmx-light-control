import { expect, type Page, test } from '@playwright/test';
import { mockGraphql, mockedProject } from './graphql-mock';

const LIST_LENGTH = 60;

/** Fills the mocked project through the intercepted GraphQL route; needs a loaded page. */
const seedLongLists = async (page: Page) =>
  page.evaluate(
    async ({ projectPublicId, length }) => {
      const send = async (operationName: string, input: Record<string, unknown>) =>
        fetch('/graphql', { method: 'POST', body: JSON.stringify({ operationName, variables: { input } }) });
      for (let index = 1; index <= length; index++) {
        await send('AddProjectFunction', { projectPublicId, name: `Function ${index}` });
        await send('AddProjectFixture', { projectPublicId, startAddress: index });
      }
    },
    { projectPublicId: mockedProject.publicId, length: LIST_LENGTH },
  );

const scrollToEnd = async (page: Page) => {
  await page.getByRole('tabpanel').hover();
  await page.mouse.wheel(0, 10_000);
};

/** Elements in the open tab, the panel included, that the user can scroll vertically. */
const verticalScrollers = async (page: Page) =>
  page
    .getByRole('tabpanel')
    .evaluate(
      panel =>
        [panel, ...panel.querySelectorAll('*')].filter(
          element =>
            element.scrollHeight > element.clientHeight + 1 &&
            ['auto', 'scroll'].includes(getComputedStyle(element).overflowY),
        ).length,
    );

test.describe('project detail', () => {
  test.beforeEach(async ({ page }) => {
    await mockGraphql(page);
  });

  test('navigates from list and adds a project fixture', async ({ page }) => {
    await page.goto('/de/project/list');
    await page.getByRole('cell', { name: mockedProject.name }).click();

    await expect(page).toHaveURL(new RegExp(`/de/project/${mockedProject.publicId}/fixtures$`));
    await expect(page.getByRole('heading', { name: mockedProject.name })).toBeVisible();
    await expect(page.getByRole('tab', { name: 'Geräte' })).toBeVisible();

    const addFixtureDialog = page.getByRole('dialog', { name: 'Gerät hinzufügen' });
    await page.getByRole('button', { name: 'Gerät hinzufügen' }).click();
    await addFixtureDialog.getByRole('combobox', { name: 'Gerät' }).click();
    await page.getByRole('option', { name: 'Acme Lights – Spot 250' }).click();
    await addFixtureDialog.getByRole('combobox', { name: 'Kanalmodus' }).click();
    await page.getByRole('option', { name: '8ch' }).click();
    await addFixtureDialog.getByLabel('Startadresse').fill('10');
    await addFixtureDialog.getByRole('button', { name: 'Speichern' }).click();

    const fixturesPanel = page.getByRole('tabpanel', { name: 'Geräte' });
    const fixtureRow = fixturesPanel.getByRole('row').filter({ hasText: 'Spot 250' });
    await expect(fixtureRow).toContainText('10');
    await expect(fixtureRow.getByRole('cell', { name: 'Spot 250' })).toBeVisible();
  });

  test('redirects bare project detail URL to the fixtures tab', async ({ page }) => {
    await page.goto(`/de/project/${mockedProject.publicId}`);

    await expect(page).toHaveURL(new RegExp(`/de/project/${mockedProject.publicId}/fixtures$`));
    await expect(page.getByRole('tab', { name: 'Geräte' })).toHaveAttribute('aria-selected', 'true');
  });

  test('preserves the active tab on reload', async ({ page }) => {
    await page.goto(`/de/project/${mockedProject.publicId}/3d`);

    await expect(page.getByRole('tab', { name: '3D-Ansicht' })).toHaveAttribute('aria-selected', 'true');

    await page.reload();

    await expect(page).toHaveURL(new RegExp(`/de/project/${mockedProject.publicId}/3d$`));
    await expect(page.getByRole('tab', { name: '3D-Ansicht' })).toHaveAttribute('aria-selected', 'true');
  });

  test('switches tabs via URL when clicking a tab', async ({ page }) => {
    await page.goto(`/de/project/${mockedProject.publicId}/fixtures`);

    await page.getByRole('tab', { name: 'Universumsansicht' }).click();

    await expect(page).toHaveURL(new RegExp(`/de/project/${mockedProject.publicId}/universe$`));
    await expect(page.getByRole('tab', { name: 'Universumsansicht' })).toHaveAttribute('aria-selected', 'true');
  });

  test('opens the virtual console tab', async ({ page }) => {
    await page.goto(`/de/project/${mockedProject.publicId}/console`);

    await expect(page.getByRole('tab', { name: 'Virtuelle Konsole' })).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByRole('tab', { name: 'Page 1' })).toBeVisible();
    await expect(page.getByTestId('virtual-console-canvas')).toBeVisible();
  });

  for (const tab of ['functions', 'fixtures']) {
    test(`scrolls a long ${tab} list to its last row with a single scrollbar`, async ({ page }) => {
      await page.goto(`/de/project/${mockedProject.publicId}/${tab}`);
      await seedLongLists(page);
      await page.reload();
      const rows = page.getByRole('tabpanel').locator('tbody').getByRole('row');
      await expect(rows).toHaveCount(LIST_LENGTH);

      await scrollToEnd(page);

      await expect(rows.last()).toBeInViewport({ ratio: 1 });
      expect(await verticalScrollers(page)).toBe(1);
    });
  }

  test('scrolls the universe to its last channel', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 600 });
    await page.goto(`/de/project/${mockedProject.publicId}/universe`);
    const lastChannel = page.getByTestId('universe-channel-512');
    await expect(lastChannel).toBeAttached();

    await scrollToEnd(page);

    await expect(lastChannel).toBeInViewport({ ratio: 1 });
  });

  for (const [tab, content] of [
    ['3d', 'canvas'],
    ['console', '[data-testid=virtual-console-canvas]'],
  ] as const) {
    test(`keeps the ${tab} tab at full height without a scrollbar on the panel`, async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 600 });
      await page.goto(`/de/project/${mockedProject.publicId}/${tab}`);
      const panel = page.locator('[role=tabpanel]:visible').first();
      await expect(panel.locator(content).first()).toBeVisible();

      await expect(panel).toHaveCSS('overflow-y', 'hidden');
      await expect(panel).toBeInViewport({ ratio: 1 });
    });
  }
});
