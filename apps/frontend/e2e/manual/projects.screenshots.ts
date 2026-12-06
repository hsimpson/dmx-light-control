import { expect, test } from '@playwright/test';
import { mockGraphql, mockedProject } from '../graphql-mock';
import { imagePath, shoot } from './manual-shots';

const SECTION = 'projects';

const project = (publicId: string, name: string, createdAt: string, updatedAt: string) => ({
  ...mockedProject,
  publicId,
  name,
  createdAt,
  updatedAt,
});

const demoProjects = [
  project(mockedProject.publicId, mockedProject.name, '2026-01-10T18:30:00.000Z', '2026-03-02T09:15:00.000Z'),
  project('proj-2', 'Club Night', '2026-02-14T20:00:00.000Z', '2026-02-20T11:45:00.000Z'),
  project('proj-3', 'Summer Festival', '2026-04-01T08:00:00.000Z', '2026-04-05T16:20:00.000Z'),
];

const LABELS = {
  en: { title: 'Project list', add: 'Add project', import: 'Import projects', export: 'Export projects', name: 'Name' },
  de: {
    title: 'Projektliste',
    add: 'Projekt hinzufügen',
    import: 'Projekte importieren',
    export: 'Projekte exportieren',
    name: 'Name',
  },
} as const;

type Locale = keyof typeof LABELS;

for (const locale of Object.keys(LABELS) as Locale[]) {
  const labels = LABELS[locale];

  test.describe(`projects manual (${locale})`, () => {
    test.beforeEach(async ({ page }) => {
      await mockGraphql(page);
      await page.route('**/graphql', async route => {
        const body = route.request().postDataJSON() as { operationName?: string } | null;
        if (body?.operationName === 'GetProjects') {
          await route.fulfill({ json: { data: { projects: demoProjects } } });
        } else {
          await route.fallback();
        }
      });
    });

    test('project list', async ({ page }) => {
      await page.goto(`/${locale}/project/list`);
      await expect(page.getByRole('cell', { name: 'Summer Festival' })).toBeVisible();

      await shoot(page, imagePath(locale, 'projects-list.png', SECTION), [
        page.getByRole('heading', { level: 1, name: labels.title }),
        page.getByRole('button', { name: labels.import }),
        page.getByRole('link', { name: labels.export }),
        page.getByRole('table'),
      ]);
    });

    test('create dialog', async ({ page }) => {
      await page.goto(`/${locale}/project/list`);
      await page.getByRole('button', { name: labels.add }).click();
      const dialog = page.getByRole('dialog');
      await dialog.getByLabel(labels.name).fill('Autumn Tour');
      // The dialog fades and scales in; shoot it at rest.
      await page.waitForFunction(() => document.getAnimations().length === 0);
      await expect(dialog.getByRole('button', { name: labels.add })).toBeEnabled();

      await shoot(page, imagePath(locale, 'projects-create.png', SECTION), [dialog]);
    });

    test('project tabs', async ({ page }) => {
      await page.goto(`/${locale}/project/${mockedProject.publicId}/fixtures`);
      const tabs = page.getByRole('tablist');
      await expect(tabs).toBeVisible();
      await page.waitForFunction(() => document.getAnimations().length === 0);

      await shoot(page, imagePath(locale, 'projects-tabs.png', SECTION), [
        page.getByRole('heading', { level: 1, name: mockedProject.name }),
        tabs,
      ]);
    });
  });
}
