import { expect, test } from '@playwright/test';
import { mockGraphql, mockedProject } from '../graphql-mock';
import { imagePath, shoot } from './manual-shots';

const FADE_ID = '77777777-7777-4777-8777-777777777777';
/** Fader position that reads 0.34 s with the default 5 s maximum. */
const FADE_POSITION = 50;

const fadeControl = {
  __typename: 'VirtualConsoleControlDto',
  id: FADE_ID,
  type: 'globalFade',
  x: 40,
  y: 40,
  width: 64,
  height: 200,
  label: 'Fade',
  backgroundColor: '#25262b',
  borderWidth: null,
  borderColor: null,
  solo: null,
  showHeader: null,
  stopRunningFunctions: null,
  orientation: 'vertical',
  foregroundColor: '#fab005',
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
  fadeMaxMs: 5000,
  children: [],
};

const demoProject = {
  ...mockedProject,
  virtualConsole: {
    ...mockedProject.virtualConsole,
    pages: [{ ...mockedProject.virtualConsole.pages[0], controls: [fadeControl] }],
  },
};

const LABELS = {
  en: { orientation: 'Orientation', fadeMax: 'Maximum fade time' },
  de: { orientation: 'Ausrichtung', fadeMax: 'Maximale Fade-Zeit' },
} as const;

type Locale = keyof typeof LABELS;

for (const locale of Object.keys(LABELS) as Locale[]) {
  const labels = LABELS[locale];

  test.describe(`global fade manual (${locale})`, () => {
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
        ws.send(JSON.stringify({ type: 'controlState', values: { [FADE_ID]: FADE_POSITION } }));
      });
    });

    test('control', async ({ page }) => {
      await page.goto(`/${locale}/project/${demoProject.publicId}/console/popout`);
      const slider = page.getByTestId('virtual-console-slider');
      await expect(page.getByTestId('virtual-console-slider-value')).toHaveText('0.34 s');

      await shoot(page, imagePath(locale, 'global-fade-control.png'), [slider]);
    });

    test('settings', async ({ page }) => {
      await page.goto(`/${locale}/project/${demoProject.publicId}/console`);
      await page.getByTestId(`virtual-console-control-${FADE_ID}`).click();
      const properties = page.getByTestId('virtual-console-split').locator(':scope > :last-child');
      const orientation = properties.getByRole('combobox', { name: labels.orientation, exact: true });
      const fadeMax = properties.getByRole('combobox', { name: labels.fadeMax, exact: true });
      await expect(fadeMax).toHaveValue('5 s');
      await fadeMax.evaluate(element => {
        element.scrollIntoView({ block: 'center' });
      });

      await shoot(page, imagePath(locale, 'global-fade-settings.png'), [
        properties.getByText(labels.orientation, { exact: true }),
        orientation,
        properties.getByText(labels.fadeMax, { exact: true }),
        fadeMax,
      ]);
    });
  });
}
