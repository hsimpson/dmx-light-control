import { expect, type Page, type Route, test } from '@playwright/test';
import { mockGraphql, mockedProject } from '../graphql-mock';
import { imagePath, shoot } from './manual-shots';

const now = '2026-01-01T00:00:00.000Z';

const PAGE_STAGE_ID = mockedProject.virtualConsole.pages[0]?.id ?? '11111111-1111-4111-8111-111111111111';
const PAGE_EFFECTS_ID = '22222222-2222-4222-8222-222222222222';
const FRAME_ID = 'c0000000-0000-4000-8000-000000000001';
const DIMMER_ID = 'c0000000-0000-4000-8000-000000000002';
const RED_ID = 'c0000000-0000-4000-8000-000000000003';
const FULL_ID = 'c0000000-0000-4000-8000-000000000004';
const FLASH_ID = 'c0000000-0000-4000-8000-000000000005';
const CHASE_ID = 'c0000000-0000-4000-8000-000000000006';
const STROBE_ID = 'c0000000-0000-4000-8000-000000000007';
const CHASE_FUNCTION_ID = 'd0000000-0000-4000-8000-000000000001';
const STROBE_FUNCTION_ID = 'd0000000-0000-4000-8000-000000000002';
const WASH_FUNCTION_ID = 'f0000000-0000-4000-8000-0000000000aa';
const PAR_ONE_ID = 'e0000000-0000-4000-8000-000000000001';
const PAR_TWO_ID = 'e0000000-0000-4000-8000-000000000002';
const MAPPING_ID = 'f0000000-0000-4000-8000-000000000001';
const ENTRY_ID = 'f0000000-0000-4000-8000-000000000002';
const OTHER_ENTRY_ID = 'f0000000-0000-4000-8000-000000000003';
const MAIN_PAD_SERIAL = 'Ver00.10';
const SIDE_PAD_SERIAL = 'Ver00.11';

const channel = (publicId: string, channelNumber: number, name: string, preset: string) => ({
  __typename: 'FixtureChannelAssignmentDto',
  publicId,
  channelNumber,
  fixtureChannelDefinition: { __typename: 'FixtureChannelDefinitionDto', name, preset, fixtureChannelRanges: [] },
});

const par = (publicId: string, startAddress: number) => ({
  __typename: 'ProjectFixtureDto',
  publicId,
  startAddress,
  transform: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
  createdAt: now,
  updatedAt: now,
  fixture: {
    __typename: 'ProjectFixtureFixtureDto',
    publicId: 'fixture-par',
    name: 'LED Par',
    model3dPath: null,
    beamAngle: 25,
    fixtureVendor: { __typename: 'FixtureVendorDto', publicId: 'vendor-generic', name: 'Generic' },
  },
  channelMode: {
    __typename: 'ProjectFixtureChannelModeDto',
    publicId: 'mode-4',
    name: '4ch',
    fixtureChannelAssignments: [
      channel(`${publicId}-dimmer`, 1, 'Dimmer', 'IntensityDimmer'),
      channel(`${publicId}-red`, 2, 'Red', 'IntensityRed'),
      channel(`${publicId}-green`, 3, 'Green', 'IntensityGreen'),
      channel(`${publicId}-blue`, 4, 'Blue', 'IntensityBlue'),
    ],
  },
});

const binding = (fixturePublicId: string, channelName: string) => ({
  __typename: 'VirtualConsoleChannelBindingDto',
  projectFixturePublicId: fixturePublicId,
  channelAssignmentPublicId: `${fixturePublicId}-${channelName}`,
  channelNumber: null,
  channelDefinitionPublicId: null,
});

const bindBoth = (channelName: string) => [binding(PAR_ONE_ID, channelName), binding(PAR_TWO_ID, channelName)];

/** Every field of the GraphQL control fragment, so Apollo finds a complete result. */
const control = (fields: Record<string, unknown>) => ({
  __typename: 'VirtualConsoleControlDto',
  borderWidth: null,
  borderColor: null,
  solo: null,
  showHeader: null,
  stopRunningFunctions: null,
  orientation: null,
  foregroundColor: null,
  fontFamily: 'system-ui, sans-serif',
  fontSize: 16,
  fontWeight: 600,
  valueType: null,
  lowerLimit: null,
  upperLimit: null,
  channelBindings: null,
  buttonMode: null,
  functionPublicIds: null,
  midiEntryPublicId: null,
  midiDeviceSerials: null,
  feedback: null,
  bandCount: null,
  audioBars: null,
  beatBar: null,
  tapTiming: null,
  fadeMaxMs: null,
  showPublicId: null,
  children: [],
  ...fields,
});

const slider = (fields: Record<string, unknown>) =>
  control({
    type: 'slider',
    y: 16,
    width: 56,
    height: 160,
    backgroundColor: '#25262b',
    orientation: 'vertical',
    lowerLimit: 0,
    upperLimit: 255,
    ...fields,
  });

const button = (fields: Record<string, unknown>) =>
  control({ type: 'button', foregroundColor: '#ffffff', upperLimit: 255, ...fields });

const dimmerSlider = slider({
  id: DIMMER_ID,
  x: 16,
  label: 'Dimmer',
  foregroundColor: '#4dabf7',
  valueType: 'dmx',
  channelBindings: bindBoth('dimmer'),
});

const redSlider = slider({
  id: RED_ID,
  x: 88,
  label: 'Red',
  foregroundColor: '#fa5252',
  valueType: 'percentage',
  channelBindings: bindBoth('red'),
});

const fullButton = button({
  id: FULL_ID,
  x: 160,
  y: 16,
  width: 112,
  height: 48,
  label: 'Full on',
  backgroundColor: '#228be6',
  buttonMode: 'toggle',
  channelBindings: bindBoth('dimmer'),
});

const flashButton = button({
  id: FLASH_ID,
  x: 160,
  y: 80,
  width: 112,
  height: 48,
  label: 'Flash',
  backgroundColor: '#2f9e44',
  buttonMode: 'flash',
  channelBindings: bindBoth('dimmer'),
});

const frame = control({
  id: FRAME_ID,
  type: 'frame',
  x: 20,
  y: 20,
  width: 300,
  height: 230,
  label: 'Front wash',
  backgroundColor: '#1a1b1e',
  borderWidth: 2,
  borderColor: '#868e96',
  children: [dimmerSlider, redSlider, fullButton, flashButton],
});

const chaseButton = button({
  id: CHASE_ID,
  x: 340,
  y: 20,
  width: 120,
  height: 56,
  label: 'Chase',
  backgroundColor: '#7048e8',
  buttonMode: 'toggle',
  functionPublicIds: [CHASE_FUNCTION_ID, WASH_FUNCTION_ID],
  midiEntryPublicId: ENTRY_ID,
  midiDeviceSerials: [MAIN_PAD_SERIAL],
  feedback: { off: { behavior: 6, color: 0 }, on: { behavior: 6, color: 21 }, monitor: { behavior: 10, color: 9 } },
});

const strobeButton = button({
  id: STROBE_ID,
  x: 340,
  y: 96,
  width: 120,
  height: 56,
  label: 'Strobe',
  backgroundColor: '#e8590c',
  buttonMode: 'flash',
  functionPublicIds: [STROBE_FUNCTION_ID],
});

const sequence = (publicId: string, name: string) => ({
  __typename: 'ProjectFunctionDto',
  publicId,
  name,
  type: 'Sequence',
  sequence: {
    __typename: 'SequencePropertiesDto',
    direction: 'Forward',
    runOrder: 'Loop',
    fixturePublicIds: [PAR_ONE_ID, PAR_TWO_ID],
    steps: [],
  },
  rgbMatrix: null,
});

const demoProject = {
  ...mockedProject,
  virtualConsole: {
    ...mockedProject.virtualConsole,
    width: 520,
    height: 280,
    pages: [
      {
        ...mockedProject.virtualConsole.pages[0],
        id: PAGE_STAGE_ID,
        name: 'Stage',
        controls: [frame, chaseButton, strobeButton],
      },
      { __typename: 'VirtualConsolePageDto', id: PAGE_EFFECTS_ID, name: 'Effects', controls: [] },
    ],
  },
  projectFixtures: [par(PAR_ONE_ID, 1), par(PAR_TWO_ID, 5)],
  project3dObjects: [],
  projectFunctions: [
    sequence(CHASE_FUNCTION_ID, 'Rainbow chase'),
    sequence(WASH_FUNCTION_ID, 'Warm wash'),
    sequence(STROBE_FUNCTION_ID, 'Strobe'),
  ],
};

const led = (name: string, value: number, hex: string | null = null) => ({
  __typename: 'MidiLedOptionDto',
  name,
  value,
  hex,
});

const entry = (publicId: string, name: string, number: number) => ({
  __typename: 'MidiMappingEntryDto',
  publicId,
  name,
  controlType: 'Button',
  messageType: 'Note',
  channel: 0,
  number,
  feedback: { off: { behavior: 6, color: 0 }, on: { behavior: 6, color: 21 }, monitor: null },
  ledType: 'Rgb',
});

const midiMapping = {
  __typename: 'MidiMappingDto',
  publicId: MAPPING_ID,
  name: 'APC mini mk2',
  createdAt: now,
  updatedAt: now,
  ledPalettes: {
    __typename: 'MidiLedPalettesDto',
    rgb: {
      __typename: 'MidiLedPaletteDto',
      behaviors: [led('10%', 0), led('100%', 6), led('Pulsing 1/4', 10), led('Blinking 1/4', 14)],
      colors: [led('Black', 0, '#000000'), led('Orange', 9, '#ff8800'), led('Green', 21, '#00ff00')],
    },
    single: null,
  },
  entries: [entry(ENTRY_ID, 'Pad 1', 56), entry(OTHER_ENTRY_ID, 'Pad 2', 57)],
};

const midiDevice = (serial: string, customName: string, usbLocation: string) => ({
  __typename: 'IoDeviceDto',
  kind: 'Midi',
  name: 'APC mini mk2',
  manufacturer: 'AKAI professional',
  serial,
  vendorId: '09e8',
  productId: '004f',
  usbLocation,
  customName,
  midiMappingPublicId: MAPPING_ID,
  audioChannels: null,
  maxInputChannels: null,
});

const midiDevices = [midiDevice(MAIN_PAD_SERIAL, 'Main pad', '3-9'), midiDevice(SIDE_PAD_SERIAL, 'Side pad', '3-6')];

const LABELS = {
  en: {
    addPage: 'Add page',
    label: 'Label',
    binding: 'Binding',
    functions: 'Functions',
    clearAssignments: 'Clear assignments',
    buttonMode: 'Button mode',
    toggle: 'Toggle',
    stopAll: 'Stop all',
    blackout: 'Blackout',
    stopAllFunctions: 'Start after stopping',
    upperLimit: 'Upper limit',
    borderWidth: 'Border width',
    borderColor: 'Border color',
    soloDescription: 'Only one button in this frame can be on; its border is red',
    midiInput: 'MIDI input',
    learn: 'Learn',
    monitorColor: 'Monitor: Color (velocity 0-127)',
  },
  de: {
    addPage: 'Seite hinzufügen',
    label: 'Beschriftung',
    binding: 'Bindung',
    functions: 'Funktionen',
    clearAssignments: 'Zuweisungen löschen',
    buttonMode: 'Tastenmodus',
    toggle: 'Umschalten',
    stopAll: 'Alles stoppen',
    blackout: 'Blackout',
    stopAllFunctions: 'Nach dem Stopp starten',
    upperLimit: 'Obergrenze',
    borderWidth: 'Rahmenbreite',
    borderColor: 'Rahmenfarbe',
    soloDescription: 'Nur ein Taster im Rahmen kann an sein; der Rand ist rot',
    midiInput: 'MIDI-Eingang',
    learn: 'Anlernen',
    monitorColor: 'Monitor: Farbe (Velocity 0-127)',
  },
} as const;

type Locale = keyof typeof LABELS;

const operationName = (route: Route): string | undefined => {
  const body: unknown = route.request().postDataJSON();
  return typeof body === 'object' && body !== null && 'operationName' in body && typeof body.operationName === 'string'
    ? body.operationName
    : undefined;
};

const stage = async (page: Page) => {
  await mockGraphql(page);
  await page.route('**/graphql', async route => {
    const operation = operationName(route);
    if (operation === 'GetProject') {
      await route.fulfill({ json: { data: { project: demoProject } } });
    } else if (operation === 'GetProjectVirtualConsole') {
      await route.fulfill({ json: { data: { projectVirtualConsole: demoProject.virtualConsole } } });
    } else if (operation === 'GetMidiMappings') {
      await route.fulfill({ json: { data: { midiMappings: [midiMapping] } } });
    } else if (operation === 'GetProjectIoDevices') {
      await route.fulfill({
        json: {
          data: {
            project: { __typename: 'ProjectDto', publicId: demoProject.publicId, ioDevices: midiDevices },
          },
        },
      });
    } else {
      await route.fallback();
    }
  });
  await page.routeWebSocket(/\/dmx$/, ws => {
    ws.send(
      JSON.stringify({
        type: 'controlState',
        values: { [DIMMER_ID]: 180, [RED_ID]: 60, [FULL_ID]: 255, [CHASE_ID]: 255 },
      }),
    );
    ws.send(JSON.stringify({ type: 'functionState', running: [CHASE_FUNCTION_ID, WASH_FUNCTION_ID] }));
  });
};

const settle = async (page: Page) => {
  await page.waitForFunction(() => document.getAnimations().length === 0);
};

for (const locale of Object.keys(LABELS) as Locale[]) {
  const labels = LABELS[locale];

  test.describe(`virtual console manual (${locale})`, () => {
    test.beforeEach(async ({ page }) => {
      await stage(page);
    });

    test('play mode', async ({ page }) => {
      await page.goto(`/${locale}/project/${demoProject.publicId}/console/popout`);
      const wrapper = (id: string) => page.getByTestId(`virtual-console-control-${id}`);
      await expect(wrapper(CHASE_ID).getByTestId('virtual-console-button')).toHaveAttribute('data-pressed', 'true');
      await expect(wrapper(FULL_ID).getByTestId('virtual-console-button')).toHaveAttribute('data-pressed', 'true');
      await expect(wrapper(DIMMER_ID).getByTestId('virtual-console-slider-value')).toHaveText('180');
      await expect(wrapper(RED_ID).getByTestId('virtual-console-slider-value')).toHaveText('60%');

      await shoot(page, imagePath(locale, 'console-play.png'), [
        page.getByRole('tab', { name: 'Stage' }),
        page.getByRole('tab', { name: 'Effects' }),
        wrapper(FRAME_ID),
        wrapper(CHASE_ID),
        wrapper(STROBE_ID),
      ]);
    });

    test('edit mode', async ({ page }) => {
      await page.setViewportSize({ width: 1500, height: 1200 });
      await page.goto(`/${locale}/project/${demoProject.publicId}/console`);
      await page.getByTestId('virtual-console-frame-header').click();
      const properties = page.getByTestId('virtual-console-split').locator(':scope > :last-child');
      await expect(properties.getByRole('textbox', { name: labels.label, exact: true })).toHaveValue('Front wash');
      await settle(page);

      await shoot(page, imagePath(locale, 'console-editor.png'), [
        page.getByRole('tab', { name: 'Stage' }),
        page.getByRole('button', { name: labels.addPage }),
        page.getByTestId(`virtual-console-control-${FRAME_ID}`),
        properties,
      ]);

      const solo = properties.getByRole('switch', { name: /^Solo/ });
      await solo.click();
      await expect(solo).toBeChecked();
      await properties.getByText(labels.soloDescription, { exact: true }).scrollIntoViewIfNeeded();
      await settle(page);
      await shoot(page, imagePath(locale, 'console-frame-settings.png'), [
        properties.getByText(labels.borderWidth, { exact: true }),
        properties.getByRole('textbox', { name: labels.borderColor, exact: true }),
        properties.getByText(labels.soloDescription, { exact: true }),
      ]);

      const soloFrame = page.getByTestId(`virtual-console-control-${FRAME_ID}`);
      await expect(soloFrame.getByTestId('virtual-console-frame')).toHaveCSS('border-color', 'rgb(255, 0, 0)');
      await shoot(page, imagePath(locale, 'console-solo-frame.png'), [soloFrame]);
    });

    test('channel button', async ({ page }) => {
      await page.setViewportSize({ width: 1500, height: 1200 });
      await page.goto(`/${locale}/project/${demoProject.publicId}/console`);
      await page.getByTestId(`virtual-console-control-${FULL_ID}`).click();
      const sidebar = page.getByTestId('virtual-console-channel-sidebar');
      const properties = page.getByTestId('virtual-console-split').locator(':scope > :last-child');
      await sidebar.getByText('LED Par [1]').click();
      await expect(sidebar.getByRole('checkbox').first()).toBeChecked();
      await settle(page);

      await shoot(page, imagePath(locale, 'console-channel-binding.png'), [
        sidebar.getByText(labels.binding, { exact: true }),
        sidebar.getByRole('button', { name: labels.clearAssignments }),
        sidebar.getByRole('checkbox').last(),
        sidebar.getByText('LED Par [2]'),
      ]);

      const mode = properties.getByRole('combobox', { name: labels.buttonMode, exact: true });
      await expect(mode).toHaveValue(labels.toggle);
      // The fields sit below the fold of the properties panel; bring them on screen before cropping.
      await properties.getByRole('textbox', { name: labels.upperLimit, exact: true }).scrollIntoViewIfNeeded();
      await mode.scrollIntoViewIfNeeded();
      await settle(page);
      await shoot(page, imagePath(locale, 'console-button-settings.png'), [
        properties.getByText(labels.buttonMode, { exact: true }),
        mode,
        properties.getByRole('textbox', { name: labels.upperLimit, exact: true }),
      ]);
    });

    test('function button', async ({ page }) => {
      await page.setViewportSize({ width: 1500, height: 1200 });
      await page.goto(`/${locale}/project/${demoProject.publicId}/console`);
      await page.getByTestId(`virtual-console-control-${CHASE_ID}`).click();
      const sidebar = page.getByTestId('virtual-console-channel-sidebar');
      await expect(sidebar.getByText('Rainbow chase')).toBeVisible();
      await expect(sidebar.getByText('Warm wash')).toBeVisible();
      await settle(page);

      await shoot(page, imagePath(locale, 'console-function-binding.png'), [
        sidebar.getByText(labels.binding, { exact: true }),
        sidebar.getByRole('combobox', { name: labels.binding, exact: true }),
        sidebar.getByRole('combobox', { name: labels.functions, exact: true }),
      ]);
    });

    test('stop-all button', async ({ page }) => {
      await page.setViewportSize({ width: 1500, height: 1200 });
      await page.goto(`/${locale}/project/${demoProject.publicId}/console`);
      await page.getByTestId(`virtual-console-control-${CHASE_ID}`).click();
      const sidebar = page.getByTestId('virtual-console-channel-sidebar');
      const properties = page.getByTestId('virtual-console-split').locator(':scope > :last-child');
      const mode = properties.getByRole('combobox', { name: labels.buttonMode, exact: true });
      await mode.click();
      await page.getByRole('option', { name: labels.stopAll, exact: true }).click();
      await expect(mode).toHaveValue(labels.stopAll);
      await expect(sidebar.getByText('Warm wash')).toBeVisible();
      await settle(page);

      await shoot(page, imagePath(locale, 'console-stop-all.png'), [
        sidebar.getByText(labels.stopAllFunctions, { exact: true }),
        sidebar.getByText('Rainbow chase'),
        sidebar.getByRole('combobox', { name: labels.stopAllFunctions, exact: true }),
      ]);
    });

    test('blackout button', async ({ page }) => {
      await page.setViewportSize({ width: 1500, height: 1200 });
      await page.goto(`/${locale}/project/${demoProject.publicId}/console`);
      await page.getByTestId(`virtual-console-control-${CHASE_ID}`).click();
      const properties = page.getByTestId('virtual-console-split').locator(':scope > :last-child');
      const mode = properties.getByRole('combobox', { name: labels.buttonMode, exact: true });
      await mode.click();
      await page.getByRole('option', { name: labels.blackout, exact: true }).click();
      await expect(mode).toHaveValue(labels.blackout);
      await expect(page.getByTestId('virtual-console-channel-sidebar')).toHaveCount(0);
      await settle(page);

      await shoot(page, imagePath(locale, 'console-blackout.png'), [
        properties.getByText(labels.buttonMode, { exact: true }),
        mode,
      ]);
    });

    test('midi binding', async ({ page }) => {
      await page.setViewportSize({ width: 1500, height: 2000 });
      await page.goto(`/${locale}/project/${demoProject.publicId}/console`);
      await page.getByTestId(`virtual-console-control-${CHASE_ID}`).click();
      const properties = page.getByTestId('virtual-console-split').locator(':scope > :last-child');
      const input = properties.getByRole('combobox', { name: labels.midiInput, exact: true });
      await expect(input).toHaveValue('Pad 1 (Note 0 / 56)');
      const monitorColor = properties.getByRole('combobox', { name: labels.monitorColor, exact: true });
      await expect(monitorColor).toHaveValue('Orange');
      await settle(page);

      await shoot(page, imagePath(locale, 'console-midi-binding.png'), [
        properties.getByText(labels.midiInput, { exact: true }),
        properties.getByRole('button', { name: labels.learn }),
        monitorColor,
      ]);
    });
  });
}
