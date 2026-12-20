import { expect, test } from '@playwright/test';
import { mockGraphql, mockedProject } from './graphql-mock';

test.describe('project functions', () => {
  test.beforeEach(async ({ page }) => {
    await mockGraphql(page);
  });

  test('creates a sequence in the full-page editor', async ({ page }) => {
    await page.goto(`/de/project/${mockedProject.publicId}/functions`);
    await page.getByRole('button', { name: 'Funktion hinzufügen' }).click();
    await page.getByRole('menuitem', { name: 'Sequenz' }).click();
    await expect(page).toHaveURL(new RegExp(`/de/project/${mockedProject.publicId}/functions/new$`));

    await page.getByRole('textbox', { name: 'Name' }).fill('Chase');
    await page.getByRole('gridcell', { name: 'Einblenden (ms), Schritt 1' }).click();
    await page.keyboard.type('500', { delay: 20 });
    await page.keyboard.press('Enter');
    await expect(page.getByRole('gridcell', { name: 'Einblenden (ms), Schritt 1' })).toHaveText('500');

    await page.getByRole('button', { name: 'Schritt hinzufügen' }).click();
    await expect(page.getByRole('columnheader', { name: /Schritt 2/ })).toBeVisible();

    await page.getByRole('button', { name: 'Speichern', exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`/de/project/${mockedProject.publicId}/functions/fn-1$`));

    await page.getByRole('button', { name: 'Zurück' }).click();
    await expect(page).toHaveURL(new RegExp(`/de/project/${mockedProject.publicId}/functions$`));
    await expect(page.getByRole('cell', { name: 'Chase' })).toBeVisible();
  });

  test('creates an RGB matrix with a preview and reopens it in the matrix editor', async ({ page }) => {
    await page.goto(`/de/project/${mockedProject.publicId}/functions`);
    await page.getByRole('button', { name: 'Funktion hinzufügen' }).click();
    await page.getByRole('menuitem', { name: 'RGB-Matrix' }).click();
    await expect(page).toHaveURL(new RegExp(`/de/project/${mockedProject.publicId}/functions/new\\?type=rgbMatrix$`));

    await page.getByRole('textbox', { name: 'Name' }).fill('Wall');
    await page.getByRole('textbox', { name: 'Spalten' }).fill('2');
    await expect(page.getByRole('img', { name: /^Zelle \d: #/ })).toHaveCount(2);
    await expect(page.getByRole('img', { name: 'Zelle 1: #ff0000' })).toBeVisible();

    await page.getByText('Verlauf', { exact: true }).click();
    await expect(page.getByRole('combobox', { name: 'Vorlage' })).toBeVisible();

    await page.getByRole('button', { name: 'Speichern', exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`/de/project/${mockedProject.publicId}/functions/fn-1$`));
    await expect(page.getByRole('combobox', { name: 'Vorlage' })).toBeVisible();

    await page.getByRole('button', { name: 'Zurück' }).click();
    await expect(page.getByRole('cell', { name: 'Wall' })).toBeVisible();
    await expect(page.getByRole('cell', { name: 'RGB-Matrix' })).toBeVisible();
  });

  test('shows the empty state when the filter matches nothing', async ({ page }) => {
    await page.goto(`/de/project/${mockedProject.publicId}/functions`);
    await page.getByRole('textbox', { name: 'Funktionen filtern' }).fill('zzz');
    // toBeVisible ignores clipping: without a minimum height the empty table cuts the text off.
    await expect(page.getByText('Keine Funktionen gefunden')).toBeInViewport({ ratio: 0.95 });
  });
});
