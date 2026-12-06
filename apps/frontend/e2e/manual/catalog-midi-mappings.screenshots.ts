import { expect, type Page, type Route, test } from '@playwright/test';
import { mockGraphql } from '../graphql-mock';
import { imagePath, shoot } from './manual-shots';

const SECTION = 'catalog';
const now = '2026-01-01T00:00:00.000Z';

// The entry dialog is taller than the default 720 px viewport.
test.use({ viewport: { width: 1280, height: 1200 } });

const id = (number: number) => `f0000000-0000-4000-8000-${String(number).padStart(12, '0')}`;

type LedState = { behavior: number; color: number };
type Feedback = { off: LedState; on: LedState; monitor: LedState | null };

type Entry = {
  __typename: 'MidiMappingEntryDto';
  publicId: string;
  name: string;
  controlType: 'Button' | 'Knob' | 'Slider';
  messageType: 'Note' | 'ControlChange';
  channel: number;
  number: number;
  feedback: Feedback | null;
  ledType: 'Rgb' | null;
};

const BRIGHT = 6;
const BLINKING = 14;
const GREEN = 21;

const pad = (
  publicId: number,
  name: string,
  number: number,
  onColor: number,
  monitor: LedState | null = null,
): Entry => ({
  __typename: 'MidiMappingEntryDto',
  publicId: id(publicId),
  name,
  controlType: 'Button',
  messageType: 'Note',
  channel: 0,
  number,
  feedback: { off: { behavior: BRIGHT, color: 0 }, on: { behavior: BRIGHT, color: onColor }, monitor },
  ledType: 'Rgb',
});

const fader = (publicId: number, name: string, number: number): Entry => ({
  __typename: 'MidiMappingEntryDto',
  publicId: id(publicId),
  name,
  controlType: 'Slider',
  messageType: 'ControlChange',
  channel: 0,
  number,
  feedback: null,
  ledType: null,
});

const option = (name: string, value: number, hex: string | null = null) => ({
  __typename: 'MidiLedOptionDto',
  name,
  value,
  hex,
});

const mapping = (publicId: number, name: string, entries: Entry[], ledPalettes: unknown) => ({
  __typename: 'MidiMappingDto',
  publicId: id(publicId),
  name,
  createdAt: now,
  updatedAt: now,
  ledPalettes,
  entries,
});

const noPalettes = { __typename: 'MidiLedPalettesDto', rgb: null, single: null };

const apcPalettes = {
  __typename: 'MidiLedPalettesDto',
  rgb: {
    __typename: 'MidiLedPaletteDto',
    behaviors: [
      option('10%', 0),
      option('50%', 2),
      option('100%', BRIGHT),
      option('Pulsing 1/4', 10),
      option('Blinking 1/4', BLINKING),
    ],
    colors: [
      option('Black', 0, '#000000'),
      option('Red', 5, '#ff0000'),
      option('Orange', 9, '#ff8800'),
      option('Yellow', 13, '#ffff00'),
      option('Green', GREEN, '#00ff00'),
      option('Blue', 45, '#0000ff'),
    ],
  },
  single: null,
};

const APC_ID = id(1);

const apc = mapping(
  1,
  'APC mini mk2',
  [
    pad(11, 'Pad 1', 56, GREEN, { behavior: BLINKING, color: GREEN }),
    pad(12, 'Pad 2', 57, 9),
    pad(13, 'Pad 3', 58, 5),
    pad(14, 'Pad 4', 59, 45),
    fader(15, 'Fader 1', 48),
    fader(16, 'Fader 2', 49),
  ],
  apcPalettes,
);

const lpd8 = mapping(
  2,
  'LPD8 mk2',
  Array.from({ length: 8 }, (_, index) => pad(30 + index, `Pad ${index + 1}`, 36 + index, GREEN)),
  noPalettes,
);

const faderBox = mapping(
  3,
  'Fader box',
  Array.from({ length: 4 }, (_, index) => fader(50 + index, `Fader ${index + 1}`, 20 + index)),
  noPalettes,
);

const LABELS = {
  en: {
    title: 'MIDI mappings',
    editControl: 'Edit control',
    monitorColor: 'Monitor: Color (velocity 0-127)',
    paletteTitle: 'LED colors and behaviors',
    savePalette: 'Save LED colors',
  },
  de: {
    title: 'MIDI-Mappings',
    editControl: 'Bedienelement bearbeiten',
    monitorColor: 'Monitor: Farbe (Velocity 0-127)',
    paletteTitle: 'LED-Farben und -Verhalten',
    savePalette: 'LED-Farben speichern',
  },
} as const;

type Locale = keyof typeof LABELS;

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;

const operation = (route: Route) => {
  const body: unknown = route.request().postDataJSON();
  const request = isRecord(body) ? body : {};
  const variables = isRecord(request.variables) ? request.variables : {};
  return { name: request.operationName, publicId: variables.publicId };
};

const stage = async (page: Page) => {
  await mockGraphql(page);
  await page.route('**/graphql', async route => {
    const { name, publicId } = operation(route);
    if (name === 'GetMidiMappings') {
      await route.fulfill({ json: { data: { midiMappings: [apc, lpd8, faderBox] } } });
    } else if (name === 'GetMidiMapping' && publicId === APC_ID) {
      await route.fulfill({ json: { data: { midiMapping: apc } } });
    } else {
      await route.fallback();
    }
  });
  await page.routeWebSocket(/\/dmx$/, ws => {
    ws.send(JSON.stringify({ type: 'functionState', running: [] }));
  });
};

const settle = async (page: Page) => {
  await page.waitForFunction(() => document.getAnimations().length === 0);
};

for (const locale of Object.keys(LABELS) as Locale[]) {
  const labels = LABELS[locale];

  test.describe(`midi mappings manual (${locale})`, () => {
    test.beforeEach(async ({ page }) => {
      await stage(page);
    });

    test('list', async ({ page }) => {
      await page.goto(`/${locale}/midiMapping/list`);
      const heading = page.getByRole('heading', { name: labels.title, level: 1, exact: true });
      const table = page.locator('table').first();
      await expect(table).toContainText(faderBox.name);

      await shoot(page, imagePath(locale, 'midi-mappings-list.png', SECTION), [heading, table]);
    });

    test('editor', async ({ page }) => {
      await page.goto(`/${locale}/midiMapping/${APC_ID}`);
      const heading = page.getByRole('heading', { name: apc.name, level: 1, exact: true });
      const table = page.locator('table').first();
      await expect(table).toContainText('Fader 2');

      await shoot(page, imagePath(locale, 'midi-mapping-editor.png', SECTION), [heading, table]);
    });

    test('entry dialog', async ({ page }) => {
      await page.goto(`/${locale}/midiMapping/${APC_ID}`);
      await page.getByRole('button', { name: labels.editControl }).first().click();
      const dialog = page.getByRole('dialog');
      await expect(dialog.getByRole('combobox', { name: labels.monitorColor, exact: true })).toBeVisible();
      await settle(page);

      await shoot(page, imagePath(locale, 'midi-entry-dialog.png', SECTION), [dialog]);
    });

    test('led palettes', async ({ page }) => {
      await page.goto(`/${locale}/midiMapping/${APC_ID}`);
      const heading = page.getByRole('heading', { name: labels.paletteTitle });
      await heading.scrollIntoViewIfNeeded();
      const save = page.getByRole('button', { name: labels.savePalette });
      const tabs = page.getByRole('tablist');
      const panel = page.getByRole('tabpanel');
      await expect(panel.locator('input').first()).toHaveValue('10%');

      await shoot(page, imagePath(locale, 'midi-led-palettes.png', SECTION), [heading, save, tabs, panel]);
    });
  });
}
