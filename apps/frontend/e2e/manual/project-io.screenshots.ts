import { expect, type Page, test } from '@playwright/test';
import { mockGraphql, mockedProject } from '../graphql-mock';
import { imagePath, shoot } from './manual-shots';

const SECTION = 'projects';
const MIDI_MAPPING_ID = 'midi-1';
const SOUND_LEVELS = [0.2, 0.12];

type Kind = 'DmxSerial' | 'Midi' | 'SoundInput' | 'AudioOutput';
type Status = 'Connected' | 'Missing' | 'Ambiguous';

type Device = {
  kind: Kind;
  name: string;
  manufacturer: string | null;
  serial: string | null;
  vendorId: string | null;
  productId: string | null;
  usbLocation: string | null;
  customName: string | null;
  midiMappingPublicId: string | null;
  audioChannels: number | null;
  maxInputChannels: number | null;
};

type ConfiguredDevice = { device: Device; status: Status };
type Scenario = { configured: ConfiguredDevice[]; available: Device[]; midiAnimations?: unknown[] };

const device = (overrides: Partial<Device> & Pick<Device, 'kind' | 'name'>): Device => ({
  manufacturer: null,
  serial: null,
  vendorId: null,
  productId: null,
  usbLocation: null,
  customName: null,
  midiMappingPublicId: null,
  audioChannels: null,
  maxInputChannels: null,
  ...overrides,
});

const ftdi = (serial: string, usbLocation: string) =>
  device({
    kind: 'DmxSerial',
    name: 'FT232R USB UART',
    manufacturer: 'FTDI',
    serial,
    vendorId: '0403',
    productId: '6001',
    usbLocation,
  });

const apcMini = device({
  kind: 'Midi',
  name: 'APC mini mk2',
  manufacturer: 'AKAI professional',
  serial: 'Ver00.10',
  vendorId: '09e8',
  productId: '004f',
  usbLocation: '3-9',
});

const lpd8 = device({
  kind: 'Midi',
  name: 'LPD8 mk2',
  manufacturer: 'AKAI professional',
  serial: 'Ver01.00',
  vendorId: '09e8',
  productId: '0075',
  usbLocation: '3-6',
});

const interfaceInput = device({ kind: 'SoundInput', name: 'USB Audio Interface', maxInputChannels: 2 });
const microphone = device({ kind: 'SoundInput', name: 'Desk Microphone', maxInputChannels: 1 });
const interfaceOutput = device({ kind: 'AudioOutput', name: 'USB Audio Interface' });
const speakers = device({ kind: 'AudioOutput', name: 'Built-in Speakers' });

const connected = (entry: Device): ConfiguredDevice => ({ device: entry, status: 'Connected' });

const ROW = [56, 57, 58, 59, 60, 61, 62, 63];

const marquee = {
  __typename: 'MidiAnimationDto',
  name: 'Marquee HELLO',
  frameMs: 120,
  colors: [
    { __typename: 'MidiAnimationColorDto', key: 'r', color: 5, behavior: 6 },
    { __typename: 'MidiAnimationColorDto', key: 'w', color: 3, behavior: 6 },
  ],
  controllers: [
    { __typename: 'MidiAnimationControllerDto', name: 'Main pad', x: 0, y: 0, pads: [ROW] },
    { __typename: 'MidiAnimationControllerDto', name: 'Side pad', x: 8, y: 0, pads: [ROW] },
  ],
  frames: [['r...r.wwww......'], ['...r...r.wwww...']],
};

const overview: Scenario = {
  midiAnimations: [marquee, { ...marquee, name: 'Sparkle' }],
  configured: [
    connected(ftdi('A50285BI', '3-10')),
    { device: ftdi('A9ZZ1K2L', '3-7'), status: 'Missing' },
    connected({ ...apcMini, customName: 'Main pad', midiMappingPublicId: MIDI_MAPPING_ID }),
    connected({ ...interfaceInput, audioChannels: 2 }),
    connected(interfaceOutput),
  ],
  available: [ftdi('A50285BI', '3-10'), apcMini, lpd8, interfaceInput, microphone, interfaceOutput, speakers],
};

// Two adapters of the same make share their serial number, so the saved one cannot be told apart.
const ambiguous: Scenario = {
  configured: [{ device: ftdi('AB0K1234', '3-4'), status: 'Ambiguous' }],
  available: [ftdi('AB0K1234', '3-5'), ftdi('AB0K1234', '3-6')],
};

const LABELS = {
  en: {
    dmx: 'DMX outputs',
    customName: 'Custom name of APC mini mk2',
    sound: 'Sound input',
    leftLevel: 'Left input level of USB Audio Interface',
    rightLevel: 'Right input level of USB Audio Interface',
    ambiguous: 'Ambiguous: identical devices on other USB ports',
    editAnimations: 'Edit animations',
    animationsDialog: 'LED animations',
  },
  de: {
    dmx: 'DMX-Ausgänge',
    customName: 'Eigener Name von APC mini mk2',
    sound: 'Audioeingang',
    leftLevel: 'Eingangspegel Links von USB Audio Interface',
    rightLevel: 'Eingangspegel Rechts von USB Audio Interface',
    ambiguous: 'Mehrdeutig: identische Geräte an anderen USB-Ports',
    editAnimations: 'Animationen bearbeiten',
    animationsDialog: 'LED-Animationen',
  },
} as const;

type Locale = keyof typeof LABELS;

const withTypename = (entry: Device) => ({ __typename: 'IoDeviceDto', ...entry });

const withState = ({ device: entry, status }: ConfiguredDevice) => ({
  __typename: 'IoDeviceStateDto',
  ...entry,
  status,
  handle: null,
});

for (const locale of Object.keys(LABELS) as Locale[]) {
  const labels = LABELS[locale];

  const open = async (page: Page, scenario: Scenario) => {
    await mockGraphql(page);
    await page.route('**/graphql', async route => {
      const body = route.request().postDataJSON() as { operationName?: string } | null;
      if (body?.operationName === 'GetProjectIoDevices') {
        await route.fulfill({
          json: {
            data: {
              project: {
                __typename: 'ProjectDto',
                publicId: mockedProject.publicId,
                ioDevices: scenario.configured.map(({ device: entry }) => withTypename(entry)),
                midiAnimations: scenario.midiAnimations ?? [],
              },
            },
          },
        });
      } else if (body?.operationName === 'AvailableIoDevices') {
        await route.fulfill({ json: { data: { availableIoDevices: scenario.available.map(withTypename) } } });
      } else if (body?.operationName === 'ActiveIoDeviceStates') {
        await route.fulfill({ json: { data: { ioDevices: scenario.configured.map(withState) } } });
      } else {
        await route.fallback();
      }
    });
    await page.routeWebSocket(/\/dmx$/, ws => {
      ws.send(JSON.stringify({ type: 'soundLevel', levels: SOUND_LEVELS }));
    });
    await page.goto(`/${locale}/project/${mockedProject.publicId}/io`);
  };

  test.describe(`input/output manual (${locale})`, () => {
    test('overview', async ({ page }) => {
      await open(page, overview);
      const panel = page.getByRole('tabpanel');
      await expect(panel.getByRole('progressbar', { name: labels.leftLevel })).not.toHaveAttribute(
        'aria-valuenow',
        '0',
      );
      await expect(panel.getByRole('textbox', { name: labels.customName })).toHaveValue('Main pad');

      await shoot(page, imagePath(locale, 'io-overview.png', SECTION), [panel]);
    });

    test('sound input', async ({ page }) => {
      await open(page, overview);
      const heading = page.getByRole('heading', { name: labels.sound });
      const table = heading.locator('xpath=following::table[1]');
      await expect(table.getByRole('progressbar', { name: labels.rightLevel })).not.toHaveAttribute(
        'aria-valuenow',
        '0',
      );

      await shoot(page, imagePath(locale, 'io-sound-input.png', SECTION), [heading, table]);
    });

    test('LED animations', async ({ page }) => {
      await open(page, overview);
      const controls = page.getByRole('button', { name: labels.editAnimations }).locator('xpath=..');
      await expect(controls.getByRole('combobox')).toHaveValue('Marquee HELLO');

      await shoot(page, imagePath(locale, 'io-midi-animations.png', SECTION), [controls]);

      await page.getByRole('button', { name: labels.editAnimations }).click();
      const dialog = page.getByRole('dialog', { name: labels.animationsDialog });
      await expect(dialog.getByRole('textbox', { name: labels.animationsDialog })).toBeVisible();
      // The modal fades in; wait for it so the page behind does not show through.
      await page.waitForFunction(() => document.getAnimations().length === 0);

      await shoot(page, imagePath(locale, 'io-midi-animations-editor.png', SECTION), [dialog]);
    });

    test('ambiguous status', async ({ page }) => {
      await open(page, ambiguous);
      const heading = page.getByRole('heading', { name: labels.dmx });
      const table = heading.locator('xpath=following::table[1]');
      await expect(table.getByText(labels.ambiguous)).toBeVisible();

      await shoot(page, imagePath(locale, 'io-ambiguous.png', SECTION), [heading, table]);
    });
  });
}
