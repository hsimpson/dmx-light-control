import { expect, test } from '@playwright/test';
import { mockGraphql, mockedProject } from '../graphql-mock';
import { imagePath, shoot } from './manual-shots';

const MASTER_ID = '77777777-7777-4777-8777-777777777777';
const MASTER_POSITION = 60;

const masterControl = {
  __typename: 'VirtualConsoleControlDto',
  id: MASTER_ID,
  type: 'masterDimmer',
  x: 40,
  y: 40,
  width: 64,
  height: 200,
  label: 'Master',
  backgroundColor: '#25262b',
  borderWidth: null,
  borderColor: null,
  solo: null,
  showHeader: null,
  stopRunningFunctions: null,
  orientation: 'vertical',
  foregroundColor: '#ffd43b',
  fontFamily: null,
  fontSize: null,
  fontWeight: null,
  valueType: null,
  lowerLimit: null,
  upperLimit: null,
  channelBindings: null,
  buttonMode: null,
  functionPublicIds: null,
  midiEntryPublicId: null,
  feedback: null,
  bandCount: null,
  audioBars: null,
  beatBar: null,
  tapTiming: null,
  fadeMaxMs: null,
  masterMode: 'submaster',
  children: [],
};

const demoProject = {
  ...mockedProject,
  virtualConsole: {
    ...mockedProject.virtualConsole,
    pages: [{ ...mockedProject.virtualConsole.pages[0], controls: [masterControl] }],
  },
};

const LABELS = {
  en: { orientation: 'Orientation', mode: 'Mode' },
  de: { orientation: 'Ausrichtung', mode: 'Modus' },
} as const;

type Locale = keyof typeof LABELS;

for (const locale of Object.keys(LABELS) as Locale[]) {
  const labels = LABELS[locale];

  test.describe(`master dimmer manual (${locale})`, () => {
    test.beforeEach(async ({ page }) => {
      await mockGraphql(page);
      await page.route('**/graphql', async route => {
        const body = route.request().postDataJSON() as { operationName?: string } | null;
        if (body?.operationName === 'GetProjectVirtualConsole') {
          await route.fulfill({ json: { data: { projectVirtualConsole: demoProject.virtualConsole } } });
          return;
        }
        if (body?.operationName !== 'GetProject') {
          await route.fallback();
          return;
        }
        await route.fulfill({ json: { data: { project: demoProject } } });
      });
      await page.routeWebSocket(/\/dmx$/, ws => {
        ws.send(JSON.stringify({ type: 'controlState', values: { [MASTER_ID]: MASTER_POSITION } }));
      });
    });

    test('control', async ({ page }) => {
      await page.goto(`/${locale}/project/${demoProject.publicId}/console/popout`);
      const slider = page.getByTestId('virtual-console-slider');
      await expect(page.getByTestId('virtual-console-slider-value')).toHaveText('60%');

      await shoot(page, imagePath(locale, 'master-dimmer-control.png'), [slider]);
    });

    test('settings', async ({ page }) => {
      await page.goto(`/${locale}/project/${demoProject.publicId}/console`);
      await page.getByTestId(`virtual-console-control-${MASTER_ID}`).click();
      const properties = page.getByTestId('virtual-console-split').locator(':scope > :last-child');
      const orientation = properties.getByRole('combobox', { name: labels.orientation, exact: true });
      const mode = properties.getByRole('combobox', { name: labels.mode, exact: true });
      await expect(mode).toHaveValue('Submaster');
      await mode.evaluate(element => {
        element.scrollIntoView({ block: 'center' });
      });

      await shoot(page, imagePath(locale, 'master-dimmer-settings.png'), [
        properties.getByText(labels.orientation, { exact: true }),
        orientation,
        properties.getByText(labels.mode, { exact: true }),
        mode,
      ]);
    });
  });
}
