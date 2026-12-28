import { AppEventEmitter } from '@/events/app-event-emitter';
import type { DmxValue } from '@/io/dmx/types/dmx.types';
import { globalFadeMs, type VirtualConsoleControl } from '@/projects/virtual-console';
import { ProjectRepository } from '@/projects/repositories/project.repository';
import { EventEmitter2 } from 'eventemitter2';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { VirtualConsoleFeedback } from './virtual-console-events';
import { VirtualConsolePlaybackService } from './virtual-console-playback.service';

const PROJECT_ID = '11111111-1111-4111-8111-111111111111';
const OTHER_PROJECT_ID = '22222222-2222-4222-8222-222222222222';
const FIXTURE_ID = '55555555-5555-4555-8555-555555555555';
const RED_ID = '66666666-6666-4666-8666-666666666666';
const FUNCTION_ID = '99999999-9999-4999-8999-999999999999';

const red = [{ projectFixturePublicId: FIXTURE_ID, channelAssignmentPublicId: RED_ID }];

const control = (id: string, type: VirtualConsoleControl['type'], overrides: Partial<VirtualConsoleControl> = {}) => ({
  id,
  type,
  x: 0,
  y: 0,
  width: 80,
  height: 80,
  label: id,
  backgroundColor: '#000000',
  ...overrides,
});

const slider = control('slider', 'slider', { channelBindings: red, valueType: 'percentage' });
const flash = control('flash', 'button', { channelBindings: red, buttonMode: 'flash', upperLimit: 200 });
const toggle = control('toggle', 'button', { channelBindings: red, buttonMode: 'toggle' });
const functionFlash = control('fn-flash', 'button', { functionPublicIds: [FUNCTION_ID], buttonMode: 'flash' });
const functionToggle = control('fn-toggle', 'button', { functionPublicIds: [FUNCTION_ID], buttonMode: 'toggle' });
const frame = control('frame', 'frame', { children: [slider, flash, toggle, functionFlash, functionToggle] });

const loadedProject = (controls: VirtualConsoleControl[]) => ({
  publicId: PROJECT_ID,
  virtualConsole: { schemaVersion: 1, width: 1280, height: 720, pages: [{ id: 'page', name: 'Page 1', controls }] },
  projectFixtures: [
    {
      publicId: FIXTURE_ID,
      startAddress: 10,
      fixtureChannelMode: {
        fixtureChannelAssignments: [
          { publicId: RED_ID, channelNumber: 1, fixtureChannelDefinition: { preset: 'IntensityRed' } },
        ],
      },
    },
  ],
});

async function build(controls: VirtualConsoleControl[] = [frame]) {
  const projects = { findOneByPublicIdWithFixtures: vi.fn().mockResolvedValue(loadedProject(controls)) };
  const eventEmitter = new AppEventEmitter(new EventEmitter2());
  const dmx: DmxValue[][] = [];
  const states: Record<string, number>[] = [];
  const functions: string[] = [];
  const feedback: VirtualConsoleFeedback[][] = [];
  eventEmitter.on('virtualConsole.feedback', ({ entries }) => {
    feedback.push(entries);
  });
  eventEmitter.on('dmx.manualValues', values => {
    dmx.push(values);
  });
  eventEmitter.on('virtualConsole.state', ({ values }) => {
    states.push(values);
  });
  eventEmitter.on('function.start', ({ functionPublicId }) => {
    functions.push(`start ${functionPublicId}`);
  });
  eventEmitter.on('function.stop', ({ functionPublicId }) => {
    functions.push(`stop ${functionPublicId}`);
  });
  eventEmitter.on('show.abort', () => {
    functions.push('abort');
  });
  eventEmitter.on('function.stopAll', () => {
    functions.push('stopAll');
  });
  const service = new VirtualConsolePlaybackService(projects as unknown as ProjectRepository, eventEmitter);
  service.onModuleInit();
  await service.reload(PROJECT_ID);
  const input = (controlId: string, value: number) => {
    eventEmitter.emit('virtualConsole.input', { controlId, value });
  };
  const midiInput = (entryPublicId: string, value: number, deviceSerial: string | null = null) => {
    eventEmitter.emit('virtualConsole.midiInput', { entryPublicId, value, deviceSerial });
  };
  return { service, projects, eventEmitter, dmx, states, functions, feedback, input, midiInput };
}

describe('VirtualConsolePlaybackService', () => {
  it('GIVEN a slider inside a frame WHEN moved THEN writes its scaled level and publishes its value', async () => {
    const { dmx, states, input } = await build();

    input('slider', 50);

    expect(dmx).toEqual([[{ channel: 10, value: 128 }]]);
    expect(states.at(-1)).toEqual({ slider: 50 });
  });

  it('GIVEN a slider WHEN the value is out of range THEN it is clamped to the control limits', async () => {
    const { dmx, states, input } = await build();

    input('slider', 250);

    expect(dmx).toEqual([[{ channel: 10, value: 255 }]]);
    expect(states.at(-1)).toEqual({ slider: 100 });
  });

  it('GIVEN a flash button WHEN pressed and released THEN it is on only while held', async () => {
    const { dmx, states, input } = await build();

    input('flash', 1);
    const whilePressed = states.at(-1);
    input('flash', 0);

    expect(dmx).toEqual([[{ channel: 10, value: 200 }], [{ channel: 10, value: 0 }]]);
    expect(whilePressed).toEqual({ flash: 200 });
    expect(states.at(-1)).toEqual({ flash: 0 });
  });

  it('GIVEN a toggle button WHEN pressed twice THEN it latches on and off and ignores releases', async () => {
    const { dmx, input } = await build();

    input('toggle', 1);
    input('toggle', 0);
    input('toggle', 1);

    expect(dmx).toEqual([[{ channel: 10, value: 255 }], [{ channel: 10, value: 0 }]]);
  });

  it('GIVEN a function flash button WHEN pressed and released THEN starts and stops the function', async () => {
    const { functions, input } = await build();

    input('fn-flash', 1);
    input('fn-flash', 0);

    expect(functions).toEqual([`start ${FUNCTION_ID}`, `stop ${FUNCTION_ID}`]);
  });

  it('GIVEN a function toggle button WHEN pressed THEN starts it, or stops it while it runs', async () => {
    const { eventEmitter, functions, input } = await build();

    input('fn-toggle', 1);
    eventEmitter.emit('function.state', { running: [FUNCTION_ID] });
    input('fn-toggle', 0);
    input('fn-toggle', 1);

    expect(functions).toEqual([`start ${FUNCTION_ID}`, `stop ${FUNCTION_ID}`]);
  });

  it('GIVEN two held flash buttons with one function WHEN the first is released THEN it runs until the second is', async () => {
    const second = control('second', 'button', { functionPublicIds: [FUNCTION_ID], buttonMode: 'flash' });
    const { functions, input } = await build([functionFlash, second]);
    input('fn-flash', 1);
    input('second', 1);

    input('fn-flash', 0);
    const afterFirst = functions.filter(entry => entry.startsWith('stop'));
    input('second', 0);

    expect(afterFirst).toEqual([]);
    expect(functions.at(-1)).toBe(`stop ${FUNCTION_ID}`);
  });

  describe('button with several functions', () => {
    const SECOND_ID = '88888888-8888-4888-8888-888888888888';
    const PAD = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
    const both = [FUNCTION_ID, SECOND_ID];
    const flashBoth = control('both', 'button', { functionPublicIds: both, buttonMode: 'flash' });
    const toggleBoth = control('both', 'button', {
      functionPublicIds: both,
      buttonMode: 'toggle',
      midiEntryPublicId: PAD,
    });

    async function buildBoth(button: VirtualConsoleControl = toggleBoth) {
      const built = await build([button]);
      return {
        ...built,
        press: () => {
          built.input('both', 1);
          built.input('both', 0);
        },
        running: (...ids: string[]) => {
          built.eventEmitter.emit('function.state', { running: ids });
        },
        shown: () => ({ value: built.states.at(-1)?.both ?? 0, led: built.feedback.at(-1)?.[0]?.state }),
      };
    }

    it('GIVEN a flash button WHEN pressed and released THEN all functions start and stop', async () => {
      const { functions, press } = await buildBoth(flashBoth);

      press();

      expect(functions).toEqual([...both.map(id => `start ${id}`), ...both.map(id => `stop ${id}`)]);
    });

    it('GIVEN a toggle button WHEN pressed twice THEN all functions start, then stop', async () => {
      const { functions, press, running } = await buildBoth();

      press();
      running(...both);
      press();

      expect(functions).toEqual([...both.map(id => `start ${id}`), ...both.map(id => `stop ${id}`)]);
    });

    it('GIVEN one function running elsewhere WHEN toggled on and off THEN only the missing one starts and stops', async () => {
      const { functions, press, running, shown } = await buildBoth();
      running(FUNCTION_ID);
      const partly = shown();

      press();
      running(...both);
      const on = shown();
      press();

      expect(partly).toEqual({ value: 0, led: 'off' });
      expect(on).toEqual({ value: 255, led: 'on' });
      expect(functions).toEqual([`start ${SECOND_ID}`, `stop ${SECOND_ID}`]);
    });

    it('GIVEN all functions running elsewhere WHEN pressed THEN it shows monitor and stops them all', async () => {
      const { functions, press, running, shown } = await buildBoth();
      running(...both);

      expect(shown()).toEqual({ value: 255, led: 'monitor' });
      press();

      expect(functions).toEqual(both.map(id => `stop ${id}`));
    });

    it('GIVEN a function that ends by itself WHEN pressed again THEN the button is still on and nothing restarts', async () => {
      const { functions, press, running, shown } = await buildBoth();
      press();
      running(...both);
      running(SECOND_ID);
      const oneLeft = shown();

      press();
      running();

      expect(oneLeft).toEqual({ value: 255, led: 'on' });
      expect(functions.slice(2)).toEqual([`stop ${SECOND_ID}`]);
      expect(shown()).toEqual({ value: 0, led: 'off' });
    });

    it('GIVEN a second function still loading WHEN pressed off THEN its start is cancelled too', async () => {
      const { functions, press, running } = await buildBoth();
      press();
      running(FUNCTION_ID);

      press();

      expect(functions.slice(2)).toEqual(both.map(id => `stop ${id}`));
    });

    it('GIVEN a start cancelled while loading WHEN something else starts that function THEN the button does not own it', async () => {
      const { functions, press, running, shown } = await buildBoth();
      press();
      running(FUNCTION_ID);
      press();
      running();

      running(SECOND_ID);
      const startedElsewhere = shown();
      press();

      expect(startedElsewhere).toEqual({ value: 0, led: 'off' });
      expect(functions.slice(4)).toEqual([`start ${FUNCTION_ID}`]);
    });

    it('GIVEN a button that runs its functions WHEN one is taken off its list THEN only that one stops', async () => {
      const { service, projects, functions, press, running } = await buildBoth();
      press();
      running(...both);
      projects.findOneByPublicIdWithFixtures.mockResolvedValue(
        loadedProject([{ ...toggleBoth, functionPublicIds: [FUNCTION_ID] }]),
      );

      await service.reload(PROJECT_ID);

      expect(functions.slice(2)).toEqual([`stop ${SECOND_ID}`]);
    });

    it('GIVEN a channel toggle that is on WHEN it is bound to functions THEN its light goes off and it shows off', async () => {
      const channelToggle = control('both', 'button', { channelBindings: red, buttonMode: 'toggle' });
      const { service, projects, dmx, press, shown } = await buildBoth(channelToggle);
      press();
      projects.findOneByPublicIdWithFixtures.mockResolvedValue(loadedProject([toggleBoth]));

      await service.reload(PROJECT_ID);

      expect(dmx.at(-1)).toEqual([{ channel: 10, value: 0 }]);
      expect(shown()).toEqual({ value: 0, led: 'off' });
    });

    it.each([
      { case: 'toggle becomes a stop-all button without functions', next: { buttonMode: 'stopAll' } },
      { case: 'toggle loses its channels', next: { buttonMode: 'toggle' } },
    ] as const)(
      'GIVEN a lit channel button WHEN the $case THEN its light goes off and it shows off',
      async ({ next }) => {
        const channelToggle = control('both', 'button', { channelBindings: red, buttonMode: 'toggle' });
        const { service, projects, dmx, press, shown } = await buildBoth(channelToggle);
        press();
        projects.findOneByPublicIdWithFixtures.mockResolvedValue(
          loadedProject([control('both', 'button', { ...next, midiEntryPublicId: PAD })]),
        );

        await service.reload(PROJECT_ID);

        expect(dmx.at(-1)).toEqual([{ channel: 10, value: 0 }]);
        expect(shown()).toEqual({ value: 0, led: 'off' });
      },
    );

    it('GIVEN one function started elsewhere WHEN the button is removed THEN only its own function stops', async () => {
      const { service, projects, functions, press, running } = await buildBoth();
      running(FUNCTION_ID);
      press();
      running(...both);
      projects.findOneByPublicIdWithFixtures.mockResolvedValue(loadedProject([]));

      await service.reload(PROJECT_ID);

      expect(functions).toEqual([`start ${SECOND_ID}`, `stop ${SECOND_ID}`]);
    });
  });

  describe('solo frame', () => {
    const [A, B] = ['aaaaaaaa-0000-4000-8000-00000000000a', 'bbbbbbbb-0000-4000-8000-00000000000b'];
    const PAD = 'cccccccc-0000-4000-8000-00000000000c';
    const functionButton = (id: string, functionPublicIds: string[], overrides: Partial<VirtualConsoleControl> = {}) =>
      control(id, 'button', { functionPublicIds, buttonMode: 'toggle', ...overrides });
    const a = functionButton('a', [A]);
    const b = functionButton('b', [B], { midiEntryPublicId: PAD });
    const soloFrame = (children: VirtualConsoleControl[], id = 'solo') =>
      control(id, 'frame', { solo: true, children });

    async function buildSolo(controls: VirtualConsoleControl[] = [soloFrame([a, b])]) {
      const built = await build(controls);
      return {
        ...built,
        running: (...ids: string[]) => {
          built.eventEmitter.emit('function.state', { running: ids });
        },
      };
    }

    /** With `a` switched on and its function running. */
    async function buildWithAOn(controls?: VirtualConsoleControl[]) {
      const built = await buildSolo(controls);
      built.input('a', 1);
      built.input('a', 0);
      built.running(A);
      return built;
    }

    it('GIVEN a button is on WHEN another is pressed THEN the new function starts before the old one stops', async () => {
      const { functions, input } = await buildWithAOn();

      input('b', 1);
      input('b', 0);

      expect(functions).toEqual([`start ${A}`, `start ${B}`, `stop ${A}`]);
    });

    it('GIVEN a button is on WHEN another is pressed by MIDI THEN the first goes off too', async () => {
      const { functions, midiInput } = await buildWithAOn();

      midiInput(PAD, 127);

      expect(functions).toEqual([`start ${A}`, `start ${B}`, `stop ${A}`]);
    });

    it('GIVEN a function still loading WHEN another button is pressed THEN its start is cancelled', async () => {
      const { functions, input } = await buildSolo();

      input('a', 1);
      input('b', 1);

      expect(functions).toEqual([`start ${A}`, `start ${B}`, `stop ${A}`]);
    });

    it('GIVEN two buttons on since before the frame was solo WHEN one is switched off THEN the other stays on', async () => {
      const plain = control('solo', 'frame', { children: [a, b] });
      const { functions, input, projects, running, service } = await buildWithAOn([plain]);
      input('b', 1);
      running(A, B);
      projects.findOneByPublicIdWithFixtures.mockResolvedValue(loadedProject([soloFrame([a, b])]));
      await service.reload(PROJECT_ID);

      input('a', 1);

      expect(functions).toEqual([`start ${A}`, `start ${B}`, `stop ${A}`]);
    });

    it('GIVEN a function both buttons use WHEN the other is pressed THEN it keeps running and changes hands', async () => {
      const { functions, input, running } = await buildWithAOn([soloFrame([a, functionButton('b', [A, B])])]);

      input('b', 1);
      const afterPress = [...functions];
      running(A, B);
      input('b', 1);

      expect(afterPress).toEqual([`start ${A}`, `start ${B}`]);
      expect(functions.slice(2)).toEqual([`stop ${A}`, `stop ${B}`]);
    });

    it('GIVEN a held flash button WHEN another is pressed THEN it stops at once and its release changes nothing', async () => {
      const flashA = functionButton('a', [A], { buttonMode: 'flash' });
      const { functions, input, running } = await buildSolo([soloFrame([flashA, b])]);
      input('a', 1);
      running(A);

      input('b', 1);
      const atPress = [...functions];
      running(B);
      input('a', 0);

      expect(atPress).toEqual([`start ${A}`, `start ${B}`, `stop ${A}`]);
      expect(functions).not.toContain(`stop ${B}`);
    });

    it.each<[string, VirtualConsoleControl]>([
      ['toggle', functionButton('b', [A, B])],
      ['flash', functionButton('b', [A], { buttonMode: 'flash' })],
    ])(
      'GIVEN a held flash button WHEN a %s button takes its function over THEN its release does not stop it',
      async (_, taker) => {
        const flashA = functionButton('a', [A], { buttonMode: 'flash' });
        const { functions, input, running } = await buildSolo([soloFrame([flashA, taker])]);
        input('a', 1);
        running(A);
        input('b', 1);

        input('a', 0);

        expect(functions).not.toContain(`stop ${A}`);
      },
    );

    it('GIVEN a button is on WHEN a flash button is pressed and released THEN the first stays off', async () => {
      const flashB = functionButton('b', [B], { buttonMode: 'flash' });
      const { functions, input } = await buildWithAOn([soloFrame([a, flashB])]);

      input('b', 1);
      input('b', 0);

      expect(functions).toEqual([`start ${A}`, `start ${B}`, `stop ${A}`, `stop ${B}`]);
    });

    it('GIVEN a button that is on because its function was started elsewhere WHEN another is pressed THEN it stops', async () => {
      const { functions, input, running } = await buildSolo();
      running(A);

      input('b', 1);

      expect(functions).toEqual([`start ${B}`, `stop ${A}`]);
    });

    it('GIVEN a button that is off while one of its functions runs WHEN another is pressed THEN that one keeps running', async () => {
      const partly = functionButton('a', [A, FUNCTION_ID]);
      const { functions, input, running } = await buildSolo([soloFrame([partly, b])]);
      running(A);

      input('b', 1);

      expect(functions).toEqual([`start ${B}`]);
    });

    it('GIVEN a channel toggle is on WHEN a function button is pressed THEN its channel goes to 0', async () => {
      const { dmx, input, states } = await buildSolo([soloFrame([toggle, b])]);
      input('toggle', 1);

      input('b', 1);

      expect(dmx.at(-1)).toEqual([{ channel: 10, value: 0 }]);
      expect(states.at(-1)?.toggle).toBe(0);
    });

    it('GIVEN a held channel flash and a fade time WHEN another is pressed THEN its light fades out', async () => {
      vi.useFakeTimers();
      const fade = control('fade', 'globalFade', { orientation: 'vertical', fadeMaxMs: 1_000 });
      const { dmx, input, service } = await buildSolo([fade, soloFrame([flash, b])]);
      input('fade', 100);
      input('flash', 1);
      vi.advanceTimersByTime(1_000);

      input('b', 1);
      vi.advanceTimersByTime(500);
      const halfway = dmx.at(-1)?.[0]?.value;
      vi.advanceTimersByTime(500);

      expect(halfway).toBe(100);
      expect(dmx.at(-1)).toEqual([{ channel: 10, value: 0 }]);
      service.onModuleDestroy();
      vi.useRealTimers();
    });

    it('GIVEN a button in a plain frame inside the solo frame WHEN pressed THEN the outer button goes off', async () => {
      const inner = control('inner', 'frame', { children: [b] });
      const { functions, input } = await buildWithAOn([soloFrame([a, inner])]);

      input('b', 1);

      expect(functions).toContain(`stop ${A}`);
    });

    it.each<[string, VirtualConsoleControl[], string]>([
      ['a button of a nested solo frame', [soloFrame([a, soloFrame([b], 'inner')])], 'b'],
      ['a slider in the solo frame', [soloFrame([a, slider])], 'slider'],
      ['a button of a plain frame', [control('plain', 'frame', { children: [a, b] })], 'b'],
      ['a button of another solo frame', [soloFrame([a]), soloFrame([b], 'other')], 'b'],
    ])('GIVEN a button is on WHEN %s is used THEN it stays on', async (_, controls, used) => {
      const { functions, input } = await buildWithAOn(controls);

      input(used, 1);

      expect(functions).not.toContain(`stop ${A}`);
    });
  });

  it('GIVEN unknown or frame ids WHEN input arrives THEN it is ignored', async () => {
    const { dmx, states, input } = await build();

    input('frame', 1);
    input('nope', 1);

    expect(dmx).toEqual([]);
    expect(states).toEqual([{}]);
  });

  it('GIVEN held controls WHEN the same project reloads without one THEN only the removed control is released', async () => {
    const { projects, eventEmitter, dmx, states, input } = await build([slider, flash]);
    input('slider', 20);
    input('flash', 1);
    projects.findOneByPublicIdWithFixtures.mockResolvedValue(loadedProject([slider]));
    dmx.length = 0;

    eventEmitter.emit('project.virtualConsoleUpdated', { projectPublicId: PROJECT_ID });

    await vi.waitFor(() => {
      expect(states.at(-1)).toEqual({ slider: 20 });
    });
    expect(dmx).toEqual([[{ channel: 10, value: 51 }]]);
  });

  it('GIVEN held controls WHEN another project or none becomes active THEN everything is released', async () => {
    const { service, projects, dmx, states, input } = await build([slider]);
    input('slider', 100);
    projects.findOneByPublicIdWithFixtures.mockResolvedValue({ ...loadedProject([]), publicId: OTHER_PROJECT_ID });
    dmx.length = 0;

    await service.reload(OTHER_PROJECT_ID);
    input('slider', 50);
    await service.reload(null);

    expect(dmx).toEqual([[{ channel: 10, value: 0 }]]);
    expect(states.at(-1)).toEqual({});
  });

  it('GIVEN sliders with a lower limit WHEN the project loads THEN they output and publish their lowest level', async () => {
    const dmxSlider = control('strobe', 'slider', { channelBindings: red, valueType: 'dmx', lowerLimit: 63 });
    const percentSlider = control('dimmer', 'slider', {
      channelBindings: red,
      valueType: 'percentage',
      lowerLimit: 40,
    });

    const { dmx, states } = await build([dmxSlider, percentSlider, slider]);

    expect(dmx).toEqual([[{ channel: 10, value: 63, resting: true }], [{ channel: 10, value: 40, resting: true }]]);
    expect(states.at(-1)).toEqual({ strobe: 63, dimmer: 0 });
  });

  it('GIVEN a percentage slider at its lower limit WHEN another project loads THEN its channel is released', async () => {
    const percentSlider = control('dimmer', 'slider', {
      channelBindings: red,
      valueType: 'percentage',
      lowerLimit: 40,
    });
    const { service, projects, dmx } = await build([percentSlider]);
    projects.findOneByPublicIdWithFixtures.mockResolvedValue({ ...loadedProject([]), publicId: OTHER_PROJECT_ID });
    dmx.length = 0;

    await service.reload(OTHER_PROJECT_ID);

    expect(dmx).toEqual([[{ channel: 10, value: 0 }]]);
  });

  it('GIVEN a project without a saved console WHEN loaded THEN no control reacts', async () => {
    const { service, projects, dmx, input } = await build();
    projects.findOneByPublicIdWithFixtures.mockResolvedValue({ ...loadedProject([]), virtualConsole: null });

    await service.reload(PROJECT_ID);
    input('slider', 50);

    expect(dmx).toEqual([]);
  });

  it('GIVEN a disconnected client WHEN its held controls are released THEN flash buttons go off and sliders keep their level', async () => {
    const { eventEmitter, dmx, functions, states, input } = await build();
    input('slider', 50);
    input('flash', 1);
    input('toggle', 1);
    input('fn-flash', 1);

    eventEmitter.emit('virtualConsole.inputsReleased', { controlIds: ['slider', 'flash', 'toggle', 'fn-flash'] });

    expect(states.at(-1)).toEqual({ slider: 50, flash: 0, toggle: 255 });
    expect(dmx.at(-1)).toEqual([{ channel: 10, value: 255 }]);
    expect(functions).toEqual([`start ${FUNCTION_ID}`, `stop ${FUNCTION_ID}`]);
  });

  it('GIVEN a new client WHEN it asks for the state THEN the current values are published', async () => {
    const { eventEmitter, states, input } = await build();
    input('slider', 30);

    eventEmitter.emit('virtualConsole.state.request');

    expect(states.slice(-2)).toEqual([{ slider: 30 }, { slider: 30 }]);
  });

  describe('MIDI input and LED feedback', () => {
    const PAD = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
    const FADER = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
    const override = { off: { behavior: 0, color: 0 }, on: { behavior: 6, color: 21 } };
    const midiSlider = {
      ...slider,
      midiEntryPublicId: FADER,
      valueType: 'dmx' as const,
      lowerLimit: 10,
      upperLimit: 137,
    };
    const midiFlash = { ...flash, midiEntryPublicId: PAD, feedback: override };
    const midiFunction = { ...functionToggle, midiEntryPublicId: PAD };

    it('GIVEN a fader bound to a slider WHEN CC values arrive THEN they are scaled onto the slider range', async () => {
      const { states, midiInput } = await build([midiSlider]);

      midiInput(FADER, 127);
      const top = states.at(-1);
      midiInput(FADER, 0);

      expect(top).toEqual({ slider: 137 });
      expect(states.at(-1)).toEqual({ slider: 10 });
    });

    it('GIVEN a pad bound to a flash button WHEN Note-On and Note-Off arrive THEN it reports on, then off, with its override', async () => {
      const { states, feedback, midiInput } = await build([midiFlash]);

      midiInput(PAD, 127);
      const pressed = feedback.at(-1);
      midiInput(PAD, 0);

      expect(pressed).toEqual([{ entryPublicId: PAD, state: 'on', feedback: override }]);
      expect(feedback.at(-1)).toEqual([{ entryPublicId: PAD, state: 'off', feedback: override }]);
      expect(states.at(-1)).toEqual({ flash: 0 });
    });

    it('GIVEN an entry nothing is bound to WHEN it is played THEN nothing happens', async () => {
      const { states, midiInput } = await build([midiSlider]);
      const before = states.length;

      midiInput('cccccccc-cccc-4ccc-8ccc-cccccccccccc', 127);

      expect(states).toHaveLength(before);
    });

    describe('show control', () => {
      const SHOW_ID = 'dddddddd-dddd-4ddd-8ddd-dddddddddddd';
      const OTHER_SHOW_ID = 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee';
      const midiShow = control('show', 'show', { showPublicId: SHOW_ID, midiEntryPublicId: PAD });

      const buildShow = async () => {
        const built = await build([midiShow]);
        const commands: string[] = [];
        built.eventEmitter.on('show.play', ({ showPublicId, fromMs }) => {
          commands.push(`play ${showPublicId} ${fromMs}`);
        });
        built.eventEmitter.on('show.stop', () => {
          commands.push('stop');
        });
        const showState = (showPublicId: string, status: 'playing' | 'paused' | 'stopped') => {
          built.eventEmitter.emit('show.state', { showPublicId, status, positionMs: 0, durationMs: 60_000 });
        };
        const press = () => {
          built.midiInput(PAD, 127);
          built.midiInput(PAD, 0);
        };
        return { ...built, commands, showState, press };
      };

      it('GIVEN a stopped show WHEN its pad is pressed THEN the show plays', async () => {
        const { commands, press } = await buildShow();

        press();

        expect(commands).toEqual([`play ${SHOW_ID} undefined`]);
      });

      it('GIVEN the show plays WHEN its pad is pressed THEN it stops, and the next press plays it again', async () => {
        const { commands, showState, press } = await buildShow();
        showState(SHOW_ID, 'playing');

        press();
        showState(SHOW_ID, 'stopped');
        press();

        expect(commands).toEqual(['stop', `play ${SHOW_ID} undefined`]);
      });

      it('GIVEN the show is paused WHEN its pad is pressed THEN it stops', async () => {
        const { commands, feedback, showState, press } = await buildShow();
        showState(SHOW_ID, 'paused');

        expect(feedback.at(-1)).toEqual([{ entryPublicId: PAD, state: 'on', feedback: null }]);
        press();

        expect(commands).toEqual(['stop']);
      });

      it('GIVEN a client disconnects while it holds the button WHEN it is pressed again THEN the press counts', async () => {
        const { commands, eventEmitter, showState } = await buildShow();
        eventEmitter.emit('virtualConsole.input', { controlId: 'show', value: 1 });
        showState(SHOW_ID, 'playing');

        eventEmitter.emit('virtualConsole.inputsReleased', { controlIds: ['show'] });
        eventEmitter.emit('virtualConsole.input', { controlId: 'show', value: 1 });

        expect(commands).toEqual([`play ${SHOW_ID} undefined`, 'stop']);
      });

      it('GIVEN another show plays WHEN the pad is pressed THEN its own show plays', async () => {
        const { commands, showState, press } = await buildShow();
        showState(OTHER_SHOW_ID, 'playing');

        press();

        expect(commands).toEqual([`play ${SHOW_ID} undefined`]);
      });

      it('GIVEN a show control WHEN its show plays and stops THEN the LED reports on, then off', async () => {
        const { feedback, showState } = await buildShow();

        showState(SHOW_ID, 'playing');
        const playing = feedback.at(-1);
        showState(SHOW_ID, 'stopped');

        expect(playing).toEqual([{ entryPublicId: PAD, state: 'on', feedback: null }]);
        expect(feedback.at(-1)).toEqual([{ entryPublicId: PAD, state: 'off', feedback: null }]);
      });
    });

    describe('device scope', () => {
      const UPLIGHTS = '25082560709810';
      const T_BARS = '26062560878750';
      const onUplights = { ...midiFlash, midiDeviceSerials: [UPLIGHTS] };

      it('GIVEN a control scoped to one unit WHEN the other unit plays the entry THEN nothing happens', async () => {
        const { states, midiInput } = await build([onUplights]);
        const before = states.length;

        midiInput(PAD, 127, T_BARS);

        expect(states).toHaveLength(before);
      });

      it('GIVEN a control scoped to one unit WHEN that unit plays the entry THEN it reacts', async () => {
        const { states, midiInput } = await build([onUplights]);

        midiInput(PAD, 127, UPLIGHTS);

        expect(states.at(-1)?.flash).toBeGreaterThan(0);
      });

      it('GIVEN a control without a scope WHEN either unit plays the entry THEN it reacts', async () => {
        const { states, midiInput } = await build([midiFlash]);

        midiInput(PAD, 127, T_BARS);
        const fromTBars = states.at(-1)?.flash;
        midiInput(PAD, 0, T_BARS);
        midiInput(PAD, 127, UPLIGHTS);

        expect(fromTBars).toBeGreaterThan(0);
        expect(states.at(-1)?.flash).toBeGreaterThan(0);
      });

      it('GIVEN two controls on one entry scoped to different units WHEN one unit plays THEN only its control reacts', async () => {
        const onTBars = { ...midiFlash, id: 'flash-t-bars', midiDeviceSerials: [T_BARS] };
        const { states, midiInput } = await build([onUplights, onTBars]);

        midiInput(PAD, 127, T_BARS);

        expect(states.at(-1)?.['flash-t-bars']).toBeGreaterThan(0);
        expect(states.at(-1)?.flash ?? 0).toBe(0);
      });

      it('GIVEN a scoped control WHEN feedback is emitted THEN it carries the scope', async () => {
        const { feedback } = await build([onUplights]);

        expect(feedback.at(-1)).toEqual([
          { entryPublicId: PAD, state: 'off', feedback: override, deviceSerials: [UPLIGHTS] },
        ]);
      });
    });

    it('GIVEN a function button WHEN its function runs from it or from elsewhere THEN the LED shows on or monitor', async () => {
      const { eventEmitter, feedback, midiInput } = await build([midiFunction]);

      eventEmitter.emit('function.state', { running: [FUNCTION_ID] });
      const startedElsewhere = feedback.at(-1);
      eventEmitter.emit('function.state', { running: [] });
      midiInput(PAD, 127);
      eventEmitter.emit('function.state', { running: [FUNCTION_ID] });

      expect(startedElsewhere).toEqual([{ entryPublicId: PAD, state: 'monitor', feedback: null }]);
      expect(feedback.at(-1)).toEqual([{ entryPublicId: PAD, state: 'on', feedback: null }]);
    });

    it('GIVEN a button that started a function WHEN it is removed from the console THEN the function stops', async () => {
      const { service, eventEmitter, functions, projects, input } = await build([midiFunction]);
      input('fn-toggle', 1);
      eventEmitter.emit('function.state', { running: [FUNCTION_ID] });
      projects.findOneByPublicIdWithFixtures.mockResolvedValue(loadedProject([]));

      await service.reload(PROJECT_ID);

      expect(functions).toEqual([`start ${FUNCTION_ID}`, `stop ${FUNCTION_ID}`]);
    });
  });
});

describe('VirtualConsolePlaybackService audio triggers', () => {
  const OTHER_FUNCTION_ID = '88888888-8888-4888-8888-888888888888';
  const audio = control('audio', 'audioTriggers', {
    bandCount: 1,
    audioBars: [
      { mode: 'channels', minThreshold: 20, maxThreshold: 80, channelBindings: red },
      { mode: 'none', minThreshold: 20, maxThreshold: 80 },
    ],
  });
  const audioFunction = control('audio-fn', 'audioTriggers', {
    bandCount: 1,
    audioBars: [
      { mode: 'function', minThreshold: 20, maxThreshold: 80, functionPublicId: OTHER_FUNCTION_ID },
      { mode: 'none', minThreshold: 20, maxThreshold: 80 },
    ],
  });

  // Mean square whose volume level reads `level` (0..1 over -60..0 dB).
  const frameAt = (level: number) => ({
    power: [],
    sampleRate: 48000,
    meanSquare: level === 0 ? 0 : 10 ** ((level * 60 - 60) / 10) / 2,
  });

  /** Plays `count` frames 50 ms apart, long enough for the smoothing to settle. */
  const play = (eventEmitter: AppEventEmitter, level: number, count = 20) => {
    for (let step = 0; step < count; step++) {
      vi.setSystemTime(Date.now() + 50);
      eventEmitter.emit('soundInput.spectrum', frameAt(level));
    }
  };

  afterEach(() => {
    vi.useRealTimers();
  });

  async function buildAudio(controls: VirtualConsoleControl[]) {
    vi.useFakeTimers();
    const built = await build(controls);
    const levels: Record<string, number[]>[] = [];
    built.eventEmitter.on('virtualConsole.audioLevels', payload => {
      levels.push(payload.levels);
    });
    return { ...built, levels };
  }

  it('GIVEN a loaded audio control WHEN sound plays THEN nothing happens until it is enabled', async () => {
    const { eventEmitter, dmx, levels } = await buildAudio([audio]);

    play(eventEmitter, 1);

    expect(dmx).toEqual([]);
    expect(levels).toEqual([]);
  });

  it('GIVEN an enabled channels bar WHEN loud sound plays THEN its channel goes full and levels are published', async () => {
    const { eventEmitter, dmx, states, levels, input } = await buildAudio([audio]);

    input('audio', 1);
    play(eventEmitter, 1);

    expect(states.at(-1)).toEqual({ audio: 255 });
    expect(dmx.at(-1)).toEqual([{ channel: 10, value: 255 }]);
    expect(levels.at(-1)?.audio?.[0]).toBeCloseTo(1, 2);
  });

  it('GIVEN an enabled channels bar WHEN it is disabled THEN its channel goes dark and levels stop', async () => {
    const { eventEmitter, dmx, states, levels, input } = await buildAudio([audio]);
    input('audio', 1);
    play(eventEmitter, 1);

    input('audio', 0);
    input('audio', 1);
    const published = levels.length;
    play(eventEmitter, 1, 3);

    expect(states.at(-1)).toEqual({ audio: 0 });
    expect(dmx.at(-1)).toEqual([{ channel: 10, value: 0 }]);
    expect(levels).toHaveLength(published);
  });

  it('GIVEN a slider holding a channel WHEN an audio bar on it falls silent THEN the slider level stays (HTP)', async () => {
    const { eventEmitter, dmx, input } = await buildAudio([slider, audio]);
    input('slider', 50);
    input('audio', 1);
    play(eventEmitter, 1);

    play(eventEmitter, 0, 40);

    expect(dmx.at(-1)).toEqual([{ channel: 10, value: 128 }]);
  });

  it('GIVEN a function bar WHEN the level crosses max, wobbles and drops below min THEN it starts and stops once', async () => {
    const { eventEmitter, functions, input } = await buildAudio([audioFunction]);
    input('audio-fn', 1);

    play(eventEmitter, 1);
    play(eventEmitter, 0.5);
    play(eventEmitter, 0, 40);

    expect(functions).toEqual([`start ${OTHER_FUNCTION_ID}`, `stop ${OTHER_FUNCTION_ID}`]);
  });

  it('GIVEN a running bar function WHEN the control is removed from the console THEN the function stops', async () => {
    const { eventEmitter, functions, input, projects, service } = await buildAudio([audioFunction]);
    input('audio-fn', 1);
    play(eventEmitter, 1);

    projects.findOneByPublicIdWithFixtures.mockResolvedValue(loadedProject([]));
    await service.reload(PROJECT_ID);

    expect(functions).toEqual([`start ${OTHER_FUNCTION_ID}`, `stop ${OTHER_FUNCTION_ID}`]);
  });

  it('GIVEN a function already running elsewhere WHEN a bar crosses max THEN it neither restarts nor stops it', async () => {
    const { eventEmitter, functions, input } = await buildAudio([audioFunction]);
    eventEmitter.emit('function.state', { running: [OTHER_FUNCTION_ID] });
    input('audio-fn', 1);

    play(eventEmitter, 1);
    play(eventEmitter, 0, 40);

    expect(functions).toEqual([]);
  });

  it('GIVEN a bar start still pending WHEN a stale function state arrives THEN the bar can still stop it', async () => {
    const { eventEmitter, functions, input } = await buildAudio([audioFunction]);
    input('audio-fn', 1);
    play(eventEmitter, 1);

    eventEmitter.emit('function.state', { running: [] });
    play(eventEmitter, 0, 40);

    expect(functions).toEqual([`start ${OTHER_FUNCTION_ID}`, `stop ${OTHER_FUNCTION_ID}`]);
  });

  it('GIVEN two audio controls on one function WHEN one is disabled THEN it runs until the other lets go', async () => {
    const twin = { ...audioFunction, id: 'audio-fn-2' };
    const { eventEmitter, functions, input } = await buildAudio([audioFunction, twin]);
    input('audio-fn', 1);
    input('audio-fn-2', 1);
    play(eventEmitter, 1);
    eventEmitter.emit('function.state', { running: [OTHER_FUNCTION_ID] });

    input('audio-fn', 0);
    input('audio-fn', 1);
    const afterFirstDisabled = [...functions];
    input('audio-fn-2', 0);
    input('audio-fn-2', 1);

    expect(afterFirstDisabled).toEqual([`start ${OTHER_FUNCTION_ID}`]);
    expect(functions).toEqual([`start ${OTHER_FUNCTION_ID}`, `stop ${OTHER_FUNCTION_ID}`]);
  });

  it('GIVEN an enabled control WHEN the console is saved with the same bars THEN its output does not blink', async () => {
    const { eventEmitter, dmx, input, service } = await buildAudio([audio]);
    input('audio', 1);
    play(eventEmitter, 1);
    const written = dmx.length;

    await service.reload(PROJECT_ID);

    expect(dmx).toHaveLength(written);
  });

  it('GIVEN an enabled control WHEN its bars change on save THEN the old channels are released', async () => {
    const { eventEmitter, dmx, input, projects, service } = await buildAudio([audio]);
    input('audio', 1);
    play(eventEmitter, 1);

    projects.findOneByPublicIdWithFixtures.mockResolvedValue(
      loadedProject([
        {
          ...audio,
          audioBars: [
            { mode: 'none', minThreshold: 20, maxThreshold: 80 },
            { mode: 'none', minThreshold: 20, maxThreshold: 80 },
          ],
        },
      ]),
    );
    await service.reload(PROJECT_ID);

    expect(dmx.at(-1)).toEqual([{ channel: 10, value: 0 }]);
  });

  describe('beat bar', () => {
    const idleBars = [
      { mode: 'none', minThreshold: 20, maxThreshold: 80 },
      { mode: 'none', minThreshold: 20, maxThreshold: 80 },
    ] as const;
    const beatControl = (id = 'beat', minThreshold = 20) =>
      control(id, 'audioTriggers', {
        bandCount: 1,
        audioBars: [...idleBars],
        beatBar: { minThreshold, functionPublicId: OTHER_FUNCTION_ID },
      });

    async function buildBeat(controls: VirtualConsoleControl[]) {
      const built = await buildAudio(controls);
      const starts: { functionPublicId: string; stepped?: boolean }[] = [];
      const steps: string[] = [];
      built.eventEmitter.on('function.start', payload => {
        starts.push(payload);
      });
      built.eventEmitter.on('function.step', ({ functionPublicId }) => {
        steps.push(functionPublicId);
      });
      const beat = (level = 0.8) => {
        built.eventEmitter.emit('soundInput.beat', { level });
      };
      return { ...built, starts, steps, beat };
    }

    it('GIVEN a disabled control WHEN a beat arrives THEN nothing starts or steps', async () => {
      const { starts, steps, beat } = await buildBeat([beatControl()]);

      beat();

      expect(starts).toEqual([]);
      expect(steps).toEqual([]);
    });

    it('GIVEN an enabled control WHEN beats arrive THEN the function is armed stepped and steps once per beat', async () => {
      const { starts, steps, beat, input } = await buildBeat([beatControl()]);

      input('beat', 1);
      expect(starts).toEqual([{ functionPublicId: OTHER_FUNCTION_ID, sourceId: 'beat', stepped: true }]);
      expect(steps).toEqual([]);

      beat();
      beat();

      expect(steps).toEqual([OTHER_FUNCTION_ID, OTHER_FUNCTION_ID]);
      expect(starts).toHaveLength(1);
    });

    it.each([
      ['below', 0.39, 0],
      ['exactly at', 0.4, 1],
      ['above', 0.41, 1],
    ])('GIVEN a 40 %% threshold WHEN a beat is %s it THEN it counts accordingly', async (_case, level, count) => {
      const { steps, beat, input } = await buildBeat([beatControl('beat', 40)]);
      input('beat', 1);

      beat(level);

      expect(steps).toHaveLength(count);
    });

    it('GIVEN two controls on one function WHEN a beat arrives THEN it starts once and steps once', async () => {
      const { starts, steps, beat, input } = await buildBeat([beatControl('a'), beatControl('b')]);
      input('a', 1);
      input('b', 1);

      beat();

      expect(starts).toHaveLength(1);
      expect(steps).toEqual([OTHER_FUNCTION_ID]);
    });

    it('GIVEN two controls with different timing on one function WHEN beats arrive THEN the first enabled one decides', async () => {
      const timed = (id: string, hold: number) =>
        control(id, 'audioTriggers', {
          bandCount: 1,
          audioBars: [...idleBars],
          beatBar: { minThreshold: 20, functionPublicId: OTHER_FUNCTION_ID, timing: { fadeIn: 0, hold, fadeOut: 0 } },
        });
      const { eventEmitter, beat, input } = await buildBeat([timed('a', 40), timed('b', 80)]);
      const timings: unknown[] = [];
      eventEmitter.on('function.step', ({ timing }) => {
        timings.push(timing);
      });
      input('b', 1);
      input('a', 1);

      beat();
      vi.advanceTimersByTime(500);
      beat();

      expect(timings).toEqual([undefined, { fadeIn: 0, hold: 400, fadeOut: 0 }]);
    });

    describe('tempo', () => {
      async function buildTempo() {
        const built = await buildBeat([beatControl()]);
        const bpm: Record<string, number>[] = [];
        built.eventEmitter.on('virtualConsole.audioLevels', payload => {
          bpm.push(payload.bpm);
        });
        built.input('beat', 1);
        return { ...built, bpm };
      }

      it('GIVEN beats every 500 ms WHEN levels are published THEN the control reports 120 BPM', async () => {
        const { eventEmitter, beat, bpm } = await buildTempo();

        beat();
        play(eventEmitter, 0.5, 10);
        beat();
        play(eventEmitter, 0.5, 1);

        expect(bpm.at(-1)).toEqual({ beat: 120 });
      });

      it('GIVEN only a first beat WHEN levels are published THEN no tempo is reported', async () => {
        const { eventEmitter, beat, bpm } = await buildTempo();

        beat();
        play(eventEmitter, 0.5, 2);

        expect(bpm.at(-1)).toEqual({});
      });

      it('GIVEN a known tempo WHEN no beat comes for more than 2 s THEN the tempo is no longer reported', async () => {
        const { eventEmitter, beat, bpm } = await buildTempo();
        beat();
        play(eventEmitter, 0.5, 10);
        beat();

        play(eventEmitter, 0.5, 41);

        expect(bpm.at(-1)).toEqual({});
      });

      it('GIVEN a known tempo WHEN the next beat comes after a break THEN the tempo is dropped at once', async () => {
        const { eventEmitter, beat, bpm } = await buildTempo();
        beat();
        play(eventEmitter, 0.5, 10);
        beat();
        vi.setSystemTime(Date.now() + 2500);

        beat();
        play(eventEmitter, 0.5, 1);

        expect(bpm.at(-1)).toEqual({});
      });

      it('GIVEN a known tempo WHEN the control is turned off and on THEN the tempo is measured again', async () => {
        const { eventEmitter, beat, bpm, input } = await buildTempo();
        beat();
        play(eventEmitter, 0.5, 10);
        beat();
        input('beat', 0);
        input('beat', 1);
        input('beat', 0);
        input('beat', 1);

        beat();
        play(eventEmitter, 0.5, 1);

        expect(bpm.at(-1)).toEqual({});
      });
    });

    it('GIVEN two controls on one function WHEN only one is turned off THEN the function keeps running', async () => {
      const { functions, input } = await buildBeat([beatControl('a'), beatControl('b')]);
      input('a', 1);
      input('b', 1);

      input('a', 0);
      input('a', 1);
      expect(functions).toEqual([`start ${OTHER_FUNCTION_ID}`]);

      input('b', 0);
      input('b', 1);
      expect(functions).toEqual([`start ${OTHER_FUNCTION_ID}`, `stop ${OTHER_FUNCTION_ID}`]);
    });

    it('GIVEN a function already running elsewhere WHEN the control is toggled on and off THEN it is left alone', async () => {
      const { eventEmitter, functions, input } = await buildBeat([beatControl()]);
      eventEmitter.emit('function.state', { running: [OTHER_FUNCTION_ID] });

      input('beat', 1);
      input('beat', 0);
      input('beat', 1);

      expect(functions).toEqual([]);
    });

    it('GIVEN an armed function WHEN the control is turned off THEN it stops and beats stop stepping', async () => {
      const { functions, steps, beat, input } = await buildBeat([beatControl()]);
      input('beat', 1);

      input('beat', 0);
      input('beat', 1);
      beat();

      expect(functions).toEqual([`start ${OTHER_FUNCTION_ID}`, `stop ${OTHER_FUNCTION_ID}`]);
      expect(steps).toEqual([]);
    });

    it('GIVEN a function the control started WHEN it is turned on again THEN it is armed again', async () => {
      const { functions, input } = await buildBeat([beatControl()]);
      input('beat', 1);
      input('beat', 0);
      input('beat', 1);
      input('beat', 0);

      input('beat', 1);

      expect(functions.filter(entry => entry.startsWith('start'))).toHaveLength(2);
    });

    it('GIVEN an armed function WHEN the control is removed from the console THEN the function stops', async () => {
      const { functions, input, projects, service } = await buildBeat([beatControl()]);
      input('beat', 1);

      projects.findOneByPublicIdWithFixtures.mockResolvedValue(loadedProject([]));
      await service.reload(PROJECT_ID);

      expect(functions).toEqual([`start ${OTHER_FUNCTION_ID}`, `stop ${OTHER_FUNCTION_ID}`]);
    });

    it('GIVEN an armed function WHEN the project changes THEN the function stops', async () => {
      const { functions, input, projects, service } = await buildBeat([beatControl()]);
      input('beat', 1);

      projects.findOneByPublicIdWithFixtures.mockResolvedValue(undefined);
      await service.reload(OTHER_PROJECT_ID);

      expect(functions).toEqual([`start ${OTHER_FUNCTION_ID}`, `stop ${OTHER_FUNCTION_ID}`]);
    });

    it('GIVEN an enabled control WHEN saved unchanged THEN the function is not restarted', async () => {
      const { functions, input, service } = await buildBeat([beatControl()]);
      input('beat', 1);

      await service.reload(PROJECT_ID);

      expect(functions).toEqual([`start ${OTHER_FUNCTION_ID}`]);
    });

    it('GIVEN an enabled control WHEN its beat function changes THEN the old stops and the new is armed', async () => {
      const { functions, starts, states, input, projects, service } = await buildBeat([beatControl()]);
      input('beat', 1);
      const changed = {
        ...beatControl(),
        beatBar: { minThreshold: 20, functionPublicId: FUNCTION_ID },
      };

      projects.findOneByPublicIdWithFixtures.mockResolvedValue(loadedProject([changed]));
      await service.reload(PROJECT_ID);

      expect(functions).toEqual([`start ${OTHER_FUNCTION_ID}`, `stop ${OTHER_FUNCTION_ID}`, `start ${FUNCTION_ID}`]);
      expect(starts.at(-1)).toEqual({ functionPublicId: FUNCTION_ID, sourceId: 'beat', stepped: true });
      expect(states.at(-1)).toEqual({ beat: 255 });
    });

    it('GIVEN an enabled control WHEN its beat function is removed THEN it stops and nothing else is armed', async () => {
      const { functions, steps, beat, input, projects, service } = await buildBeat([beatControl()]);
      input('beat', 1);
      const changed = { ...beatControl(), beatBar: { minThreshold: 20 } };

      projects.findOneByPublicIdWithFixtures.mockResolvedValue(loadedProject([changed]));
      await service.reload(PROJECT_ID);
      beat();

      expect(functions).toEqual([`start ${OTHER_FUNCTION_ID}`, `stop ${OTHER_FUNCTION_ID}`]);
      expect(steps).toEqual([]);
    });

    it('GIVEN a level bar on the same function WHEN it falls silent THEN the beat bar keeps it armed', async () => {
      const shared = control('shared', 'audioTriggers', {
        bandCount: 1,
        audioBars: [
          { mode: 'function', minThreshold: 20, maxThreshold: 80, functionPublicId: OTHER_FUNCTION_ID },
          { mode: 'none', minThreshold: 20, maxThreshold: 80 },
        ],
        beatBar: { minThreshold: 20, functionPublicId: OTHER_FUNCTION_ID },
      });
      const { eventEmitter, functions, input } = await buildBeat([shared]);
      input('shared', 1);

      play(eventEmitter, 1);
      play(eventEmitter, 0, 40);
      expect(functions).toEqual([`start ${OTHER_FUNCTION_ID}`]);

      input('shared', 0);
      input('shared', 1);
      expect(functions).toEqual([`start ${OTHER_FUNCTION_ID}`, `stop ${OTHER_FUNCTION_ID}`]);
    });

    it('GIVEN an armed function stopped elsewhere WHEN the control turns off THEN it is not stopped twice', async () => {
      const { eventEmitter, functions, input } = await buildBeat([beatControl()]);
      input('beat', 1);
      eventEmitter.emit('function.state', { running: [OTHER_FUNCTION_ID] });
      eventEmitter.emit('function.state', { running: [] });

      input('beat', 0);
      input('beat', 1);

      expect(functions).toEqual([`start ${OTHER_FUNCTION_ID}`]);
    });

    it('GIVEN an enabled control WHEN a beat arrives THEN a pulse follows the bars and decays', async () => {
      const { eventEmitter, levels, beat, input } = await buildBeat([beatControl()]);
      input('beat', 1);
      play(eventEmitter, 0.5, 1);
      expect(levels.at(-1)?.beat).toHaveLength(3);
      expect(levels.at(-1)?.beat?.[2]).toBe(0);

      beat();
      play(eventEmitter, 0.5, 1);
      const pulse = levels.at(-1)?.beat?.[2] ?? 0;
      expect(pulse).toBeGreaterThan(0.7);
      expect(pulse).toBeLessThanOrEqual(1);

      play(eventEmitter, 0.5, 40);
      expect(levels.at(-1)?.beat?.[2]).toBe(0);
    });

    it('GIVEN a beat below the threshold WHEN it arrives THEN there is no pulse', async () => {
      const { eventEmitter, levels, beat, input } = await buildBeat([beatControl('beat', 50)]);
      input('beat', 1);

      beat(0.2);
      play(eventEmitter, 0.5, 1);

      expect(levels.at(-1)?.beat?.[2]).toBe(0);
    });

    it('GIVEN a control saved before beat bars existed WHEN a beat arrives THEN it pulses but steps nothing', async () => {
      const { eventEmitter, starts, steps, levels, beat, input } = await buildBeat([audio]);
      input('audio', 1);
      play(eventEmitter, 0.5, 1);

      beat();
      play(eventEmitter, 0.5, 1);

      expect(starts).toEqual([]);
      expect(steps).toEqual([]);
      expect(levels.at(-1)?.audio?.[2]).toBeGreaterThan(0.7);
    });
  });

  it('GIVEN an audio control on a MIDI knob WHEN the knob turns THEN it toggles once, on the rising edge', async () => {
    const { states, midiInput } = await buildAudio([{ ...audio, midiEntryPublicId: 'entry' }]);

    midiInput('entry', 10);
    midiInput('entry', 40);
    midiInput('entry', 90);

    expect(states.at(-1)).toEqual({ audio: 255 });
  });
});

describe('VirtualConsolePlaybackService stop all button', () => {
  const [GOLD, FULL] = ['aaaaaaaa-0000-4000-8000-00000000000a', 'bbbbbbbb-0000-4000-8000-00000000000b'];
  const PAD = 'cccccccc-0000-4000-8000-00000000000c';
  const stop = control('stop', 'button', {
    functionPublicIds: [GOLD, FULL],
    buttonMode: 'stopAll',
    midiEntryPublicId: PAD,
  });
  const goldFlash = control('gold', 'button', { functionPublicIds: [GOLD], buttonMode: 'flash' });
  const pressed = [`start ${GOLD}`, `start ${FULL}`, 'abort', 'stopAll'];

  afterEach(() => {
    vi.useRealTimers();
  });

  async function buildStop(controls: VirtualConsoleControl[] = [stop]) {
    vi.useFakeTimers();
    const built = await build(controls);
    const sent: [string, unknown][] = [];
    for (const event of [
      'show.abort',
      'function.stopAll',
      'function.source',
      'function.fadeTime',
      'function.tapCleared',
    ] as const) {
      built.eventEmitter.on(event, (payload: unknown) => {
        sent.push([event, payload]);
      });
    }
    const running = (...ids: string[]) => {
      built.eventEmitter.emit('function.state', { running: ids });
    };
    return { ...built, sent, running };
  }

  it('WHEN pressed THEN its functions start before the show and the rest stop, and a release does nothing', async () => {
    const { functions, sent, input } = await buildStop();

    input('stop', 1);
    input('stop', 0);

    expect(functions).toEqual(pressed);
    expect(sent).toEqual([
      ['show.abort', { takeOver: [GOLD, FULL], sourceId: 'stop' }],
      ['function.stopAll', { except: [GOLD, FULL] }],
    ]);
  });

  it('GIVEN one function runs from another button WHEN pressed THEN it is not restarted and changes hands', async () => {
    const { functions, sent, states, input, running } = await buildStop([stop, goldFlash]);
    input('gold', 1);
    running(GOLD);

    input('stop', 1);
    running(GOLD, FULL);

    expect(functions).toEqual([`start ${GOLD}`, `start ${FULL}`, 'abort', 'stopAll']);
    expect(sent).toContainEqual(['function.source', { functionPublicId: GOLD, sourceId: 'stop' }]);
    expect(states.at(-1)).toEqual({ stop: 255, gold: 255 });

    input('gold', 0);

    expect(functions).toHaveLength(4);
  });

  it('GIVEN its functions run WHEN pressed again THEN none of them starts or stops', async () => {
    const { functions, input, running } = await buildStop();
    input('stop', 1);
    input('stop', 0);
    running(GOLD, FULL);

    input('stop', 1);

    expect(functions).toEqual([...pressed, 'abort', 'stopAll']);
  });

  it('GIVEN its functions still load WHEN pressed again THEN they start and are never stopped', async () => {
    const { functions, input } = await buildStop();

    input('stop', 1);
    input('stop', 1);

    expect(functions).toEqual([...pressed, ...pressed]);
  });

  it('GIVEN a function of another button still loading WHEN pressed and it starts elsewhere later THEN that button is not its owner', async () => {
    const { functions, input, running } = await buildStop([stop, functionFlash]);
    input('fn-flash', 1);

    input('stop', 1);
    running(GOLD, FULL, FUNCTION_ID);
    input('fn-flash', 0);

    expect(functions).toEqual([`start ${FUNCTION_ID}`, ...pressed]);
  });

  it('GIVEN a channel toggle and a held channel flash WHEN pressed THEN both go dark and letting go changes nothing', async () => {
    const { dmx, states, input } = await buildStop([stop, flash, toggle]);
    input('toggle', 1);
    input('toggle', 0);
    input('flash', 1);

    input('stop', 1);
    const afterPress = dmx.flat().at(-1);
    input('flash', 0);

    expect(afterPress).toEqual({ channel: 10, value: 0 });
    expect(dmx.flat().at(-1)).toEqual({ channel: 10, value: 0 });
    expect(states.at(-1)).toEqual({ toggle: 0, flash: 0 });
  });

  describe('with an audio control', () => {
    const loud = { power: [], sampleRate: 48000, meanSquare: 0.5 };
    const audioControl = (functionPublicId: string) =>
      control('audio', 'audioTriggers', {
        bandCount: 1,
        audioBars: [
          { mode: 'function', minThreshold: 20, maxThreshold: 80, functionPublicId },
          { mode: 'none', minThreshold: 20, maxThreshold: 80 },
        ],
        beatBar: { minThreshold: 20, functionPublicId: GOLD },
      });
    const playLoud = (eventEmitter: AppEventEmitter) => {
      for (let step = 0; step < 20; step++) {
        vi.advanceTimersByTime(50);
        eventEmitter.emit('soundInput.spectrum', loud);
      }
    };

    it('GIVEN it is enabled WHEN pressed THEN it is off, its function stops and sound starts nothing', async () => {
      const { eventEmitter, functions, states, input } = await buildStop([stop, audioControl(FUNCTION_ID)]);
      input('audio', 1);
      playLoud(eventEmitter);
      functions.length = 0;

      input('stop', 1);
      playLoud(eventEmitter);

      expect(functions).toEqual([`start ${GOLD}`, `start ${FULL}`, 'abort', `stop ${FUNCTION_ID}`, 'stopAll']);
      expect(states.at(-1)).toMatchObject({ audio: 0 });
    });

    it('GIVEN its beat bar runs an own function WHEN pressed THEN that one restarts without stepped and is not stopped', async () => {
      const { eventEmitter, functions, input, running } = await buildStop([stop, audioControl(FUNCTION_ID)]);
      const starts: unknown[] = [];
      input('audio', 1);
      running(GOLD);
      functions.length = 0;
      eventEmitter.on('function.start', payload => {
        starts.push(payload);
      });

      input('stop', 1);

      expect(starts).toContainEqual({ functionPublicId: GOLD, sourceId: 'stop' });
      expect(functions).toEqual(pressed);
    });
  });

  it('GIVEN a slider, a master, a fade time and a tempo WHEN pressed THEN they stay', async () => {
    const others = [
      slider,
      control('master', 'masterDimmer', { masterMode: 'grandmaster' }),
      control('fade', 'globalFade'),
      control('tap', 'globalTap'),
    ];
    const { dmx, sent, states, input } = await buildStop([stop, ...others]);
    input('slider', 50);
    input('master', 70);
    input('fade', 40);
    input('tap', 1);
    input('tap', 0);
    const before = states.at(-1);
    sent.length = 0;
    dmx.length = 0;

    input('stop', 1);

    expect(states.at(-1)).toEqual(before);
    expect(dmx).toEqual([]);
    expect(sent.map(([event]) => event)).toEqual(['show.abort', 'function.stopAll']);
  });

  it('GIVEN it is held WHEN its client disconnects THEN nothing stops', async () => {
    const { eventEmitter, functions, input, running } = await buildStop();
    input('stop', 1);
    running(GOLD, FULL);

    eventEmitter.emit('virtualConsole.inputsReleased', { controlIds: ['stop'] });

    expect(functions).toEqual(pressed);
  });

  it('GIVEN a pad WHEN its functions run from it, end, or run from elsewhere THEN the LED is on, off, then monitor', async () => {
    const { feedback, functions, midiInput, running } = await buildStop();
    const led = () => feedback.at(-1)?.[0]?.state;

    midiInput(PAD, 127);
    midiInput(PAD, 0);
    running(GOLD, FULL);
    const own = led();
    running();
    const ended = led();
    running(GOLD, FULL);

    expect(functions).toEqual(pressed);
    expect([own, ended, led()]).toEqual(['on', 'off', 'monitor']);
  });

  it('GIVEN no functions WHEN pressed THEN it only stops, and shows on until released', async () => {
    const { functions, states, input } = await buildStop([{ ...stop, functionPublicIds: undefined }]);

    input('stop', 1);
    const whilePressed = states.at(-1);
    input('stop', 0);

    expect(functions).toEqual(['abort', 'stopAll']);
    expect(whilePressed).toEqual({ stop: 255 });
    expect(states.at(-1)).toEqual({ stop: 0 });
  });
});

describe('VirtualConsolePlaybackService global tap', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  const tap = control('tap', 'globalTap', {
    tapTiming: { fadeIn: 0, hold: 50, fadeOut: 50 },
    midiEntryPublicId: 'tap-pad',
  });

  async function buildTap(controls: VirtualConsoleControl[] = [tap]) {
    vi.useFakeTimers();
    const built = await build(controls);
    const taps: unknown[] = [];
    built.eventEmitter.on('function.tap', payload => {
      taps.push(payload);
    });
    const tempos: (number | null)[] = [];
    built.eventEmitter.on('virtualConsole.tapTempo', ({ bpm }) => {
      tempos.push(bpm);
    });
    let cleared = 0;
    built.eventEmitter.on('function.tapCleared', () => {
      cleared += 1;
    });
    const press = (controlId = 'tap') => {
      built.input(controlId, 1);
      built.input(controlId, 0);
    };
    /** Two short presses 500 ms apart: 120 BPM. */
    const tapTempo = () => {
      press();
      vi.advanceTimersByTime(500);
      press();
    };
    return { ...built, taps, tempos, cleared: () => cleared, press, tapTempo };
  }

  it('GIVEN a first tap WHEN pressed THEN it taps without tempo and shows pressed until released', async () => {
    const { taps, states, input } = await buildTap();

    input('tap', 1);
    const whilePressed = states.at(-1);
    input('tap', 0);

    expect(taps).toEqual([{}]);
    expect(whilePressed).toEqual({ tap: 255 });
    expect(states.at(-1)).toEqual({ tap: 0 });
  });

  it('GIVEN a held tap WHEN the press repeats THEN only the rising edge taps', async () => {
    const { taps, input } = await buildTap();

    input('tap', 1);
    input('tap', 1);

    expect(taps).toHaveLength(1);
  });

  it('GIVEN steady taps WHEN the gap is known THEN the tap carries the tempo and timing in ms', async () => {
    const { taps, input } = await buildTap();

    input('tap', 1);
    input('tap', 0);
    vi.advanceTimersByTime(500);
    input('tap', 1);

    expect(taps.at(-1)).toEqual({ gapMs: 500, timing: { fadeIn: 0, hold: 250, fadeOut: 250 } });
  });

  it('GIVEN a tap without timing WHEN the gap is known THEN only the tempo is sent', async () => {
    const { taps, input } = await buildTap([control('tap', 'globalTap')]);

    input('tap', 1);
    input('tap', 0);
    vi.advanceTimersByTime(400);
    input('tap', 1);

    expect(taps.at(-1)).toEqual({ gapMs: 400 });
  });

  it('GIVEN two tap controls WHEN tapped in turn THEN they share one tempo', async () => {
    const { taps, input } = await buildTap([tap, control('tap-2', 'globalTap')]);

    input('tap', 1);
    vi.advanceTimersByTime(300);
    input('tap-2', 1);

    expect(taps.at(-1)).toEqual({ gapMs: 300 });
  });

  it('GIVEN a pad bound to the tap WHEN Note-On and Note-Off arrive THEN it taps once', async () => {
    const { taps, midiInput } = await buildTap();

    midiInput('tap-pad', 127);
    midiInput('tap-pad', 0);

    expect(taps).toHaveLength(1);
  });

  it('GIVEN a tap held while another project loads WHEN the project comes back THEN the next press taps', async () => {
    const { taps, input, service, projects } = await buildTap();
    input('tap', 1);
    projects.findOneByPublicIdWithFixtures.mockResolvedValueOnce(undefined);
    await service.reload(OTHER_PROJECT_ID);
    await service.reload(PROJECT_ID);

    input('tap', 1);

    expect(taps).toHaveLength(2);
  });

  it('GIVEN a held tap WHEN its client disconnects THEN it is released', async () => {
    const { states, input, eventEmitter } = await buildTap();
    input('tap', 1);

    eventEmitter.emit('virtualConsole.inputsReleased', { controlIds: ['tap'] });

    expect(states.at(-1)).toEqual({ tap: 0 });
  });

  it('GIVEN a second tap WHEN the gap is known THEN the BPM is published', async () => {
    const { tempos, tapTempo } = await buildTap();

    tapTempo();

    expect(tempos).toEqual([120]);
  });

  it('GIVEN a held tempo WHEN tapped again after a long pause THEN the tempo stays until the second tap', async () => {
    const { taps, tempos, press, tapTempo } = await buildTap();
    tapTempo();

    vi.advanceTimersByTime(5000);
    press();
    expect(taps.at(-1)).toEqual({ gapMs: 500, held: true, timing: { fadeIn: 0, hold: 250, fadeOut: 250 } });
    expect(tempos).toEqual([120]);

    vi.advanceTimersByTime(400);
    press();
    expect(tempos).toEqual([120, 150]);
  });

  it.each([
    ['on screen', 'input', 'tap'],
    ['on a pad', 'midiInput', 'tap-pad'],
  ] as const)('GIVEN a held tempo WHEN the tap is held %s for 1 s THEN it is cleared', async (_, source, id) => {
    const built = await buildTap();
    built.tapTempo();
    vi.advanceTimersByTime(500);

    built[source](id, 100);
    vi.advanceTimersByTime(999);
    expect(built.cleared()).toBe(0);
    vi.advanceTimersByTime(1);

    expect(built.cleared()).toBe(1);
    expect(built.tempos.at(-1)).toBeNull();
    built[source](id, 0);
    vi.advanceTimersByTime(300);
    built.press();
    expect(built.taps.at(-1)).toEqual({});
  });

  it('GIVEN a bouncing pad WHEN presses come under 200 ms apart THEN they never set a tempo', async () => {
    const { tempos, press } = await buildTap();

    press();
    vi.advanceTimersByTime(10);
    press();
    expect(tempos).toEqual([]);

    vi.advanceTimersByTime(490);
    press();
    vi.advanceTimersByTime(199);
    press();
    expect(tempos).toEqual([120]);
  });

  it('GIVEN a press WHEN released before 1 s THEN the tempo stays', async () => {
    const { cleared, input, tapTempo } = await buildTap();
    tapTempo();

    input('tap', 1);
    vi.advanceTimersByTime(500);
    input('tap', 0);
    vi.advanceTimersByTime(1000);

    expect(cleared()).toBe(0);
  });

  it('GIVEN a press WHEN its client disconnects THEN the tempo stays', async () => {
    const { cleared, input, eventEmitter, tapTempo } = await buildTap();
    tapTempo();
    input('tap', 1);

    eventEmitter.emit('virtualConsole.inputsReleased', { controlIds: ['tap'] });
    vi.advanceTimersByTime(1000);

    expect(cleared()).toBe(0);
  });

  it('GIVEN a press WHEN its control is deleted but another tap remains THEN the tempo stays', async () => {
    const other = control('tap-2', 'globalTap');
    const { cleared, input, service, projects, tapTempo } = await buildTap([tap, other]);
    tapTempo();
    input('tap', 1);

    projects.findOneByPublicIdWithFixtures.mockResolvedValueOnce(loadedProject([other]));
    await service.reload(PROJECT_ID);
    vi.advanceTimersByTime(1000);

    expect(cleared()).toBe(0);
  });

  it('GIVEN a held tempo WHEN the last tap control is deleted THEN it is cleared', async () => {
    const { tempos, service, projects, tapTempo } = await buildTap();
    tapTempo();

    projects.findOneByPublicIdWithFixtures.mockResolvedValueOnce(loadedProject([flash]));
    await service.reload(PROJECT_ID);

    expect(tempos).toEqual([120, null]);
  });

  it('GIVEN a held tempo WHEN the project is saved THEN it stays, and switching the project clears it', async () => {
    const { tempos, cleared, service, projects, tapTempo } = await buildTap();
    tapTempo();

    await service.reload(PROJECT_ID);
    expect(cleared()).toBe(0);

    projects.findOneByPublicIdWithFixtures.mockResolvedValueOnce({
      ...loadedProject([tap]),
      publicId: OTHER_PROJECT_ID,
    });
    await service.reload(OTHER_PROJECT_ID);
    expect(cleared()).toBe(1);
    expect(tempos).toEqual([120, null]);
  });

  it('GIVEN a held tempo WHEN a client asks for the state THEN the BPM is sent again', async () => {
    const { tempos, eventEmitter, tapTempo } = await buildTap();
    tapTempo();

    eventEmitter.emit('virtualConsole.state.request');

    expect(tempos).toEqual([120, 120]);
  });
});

describe('VirtualConsolePlaybackService global fade', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  const fade = control('fade', 'globalFade', { orientation: 'vertical', midiEntryPublicId: 'fade-knob' });

  async function buildFade(controls: VirtualConsoleControl[] = [fade, flash, toggle]) {
    vi.useFakeTimers();
    const built = await build(controls);
    const fadeTimes: number[] = [];
    built.eventEmitter.on('function.fadeTime', ({ ms }) => {
      fadeTimes.push(ms);
    });
    return { ...built, fadeTimes };
  }

  const oneSecondFade = [{ ...fade, fadeMaxMs: 1_000 }, flash, toggle];

  it('GIVEN a fade control without a maximum WHEN moved THEN it sends fade times up to 5 s and publishes its position', async () => {
    const { fadeTimes, states, input } = await buildFade();

    input('fade', 1);
    input('fade', 100);
    input('fade', 0);

    expect(fadeTimes).toEqual([25, 5_000, 0]);
    expect(states.at(-1)).toEqual({ fade: 0 });
  });

  it('GIVEN a 30 s fade control WHEN moved fully up THEN the fade time is 30 s', async () => {
    const { fadeTimes, input } = await buildFade([{ ...fade, fadeMaxMs: 30_000 }]);

    input('fade', 100);

    expect(fadeTimes).toEqual([30_000]);
  });

  it('GIVEN a 2 s fade control on a MIDI knob WHEN turned fully up THEN the fade time is 2 s', async () => {
    const { fadeTimes, midiInput } = await buildFade([{ ...fade, fadeMaxMs: 2_000 }]);

    midiInput('fade-knob', 127);

    expect(fadeTimes).toEqual([2_000]);
  });

  it('GIVEN a fade time WHEN a flash button is pressed and released THEN its level fades up and down', async () => {
    const { dmx, states, input } = await buildFade(oneSecondFade);
    input('fade', 100);

    input('flash', 1);
    expect(states.at(-1)).toEqual({ fade: 100, flash: 200 });
    vi.advanceTimersByTime(500);
    expect(dmx.at(-1)).toEqual([{ channel: 10, value: 100 }]);
    vi.advanceTimersByTime(1000);
    expect(dmx.at(-1)).toEqual([{ channel: 10, value: 200 }]);

    input('flash', 0);
    vi.advanceTimersByTime(500);
    expect(dmx.at(-1)).toEqual([{ channel: 10, value: 100 }]);
    vi.advanceTimersByTime(1000);
    expect(dmx.at(-1)).toEqual([{ channel: 10, value: 0 }]);
  });

  it('GIVEN a flash button fading up WHEN released THEN it fades down from the level it reached', async () => {
    const { dmx, input } = await buildFade(oneSecondFade);
    input('fade', 100);
    input('flash', 1);
    vi.advanceTimersByTime(500);

    input('flash', 0);
    vi.advanceTimersByTime(500);

    expect(dmx.at(-1)).toEqual([{ channel: 10, value: 50 }]);
  });

  it('GIVEN a flash button fading up WHEN the fade goes Off and it is released THEN it goes dark and stays dark', async () => {
    const { dmx, input } = await buildFade();
    input('fade', 100);
    input('flash', 1);
    vi.advanceTimersByTime(1000);

    input('fade', 0);
    input('flash', 0);
    vi.advanceTimersByTime(1000);

    expect(dmx.at(-1)).toEqual([{ channel: 10, value: 0 }]);
  });

  it('GIVEN a flash button fading up WHEN the same press arrives again THEN the fade carries on', async () => {
    const { dmx, input } = await buildFade(oneSecondFade);
    input('fade', 100);
    input('flash', 1);
    vi.advanceTimersByTime(500);

    input('flash', 1);
    vi.advanceTimersByTime(500);

    expect(dmx.at(-1)).toEqual([{ channel: 10, value: 200 }]);
  });

  it('GIVEN a fade time WHEN a toggle button is pressed THEN it still switches at once', async () => {
    const { dmx, input } = await buildFade(oneSecondFade);
    input('fade', 100);

    input('toggle', 1);

    expect(dmx).toEqual([[{ channel: 10, value: 255 }]]);
  });

  it('GIVEN a fading flash button WHEN it is removed from the console THEN its level goes dark at once', async () => {
    const { dmx, projects, service, input } = await buildFade(oneSecondFade);
    input('fade', 100);
    input('flash', 1);
    vi.advanceTimersByTime(500);
    projects.findOneByPublicIdWithFixtures.mockResolvedValue(loadedProject([fade]));

    await service.reload(PROJECT_ID);
    vi.advanceTimersByTime(1000);

    expect(dmx.at(-1)).toEqual([{ channel: 10, value: 0 }]);
  });

  it('GIVEN a fade time WHEN the fade control is removed THEN the fade time goes back to 0', async () => {
    const { fadeTimes, projects, service, input } = await buildFade();
    input('fade', 50);
    projects.findOneByPublicIdWithFixtures.mockResolvedValue(loadedProject([flash]));

    await service.reload(PROJECT_ID);

    expect(fadeTimes).toEqual([globalFadeMs(50), 0]);
  });

  it('GIVEN a fade time WHEN the project is unloaded THEN the fade time goes back to 0', async () => {
    const { fadeTimes, service, input } = await buildFade();
    input('fade', 50);

    await service.reload(null);

    expect(fadeTimes.at(-1)).toBe(0);
  });
});

describe('VirtualConsolePlaybackService master dimmer', () => {
  const [A, B] = ['aaaaaaaa-0000-4000-8000-00000000000a', 'bbbbbbbb-0000-4000-8000-00000000000b'];
  const grand = control('grand', 'masterDimmer', { orientation: 'vertical', midiEntryPublicId: 'master-fader' });
  const sub = control('sub', 'masterDimmer', { orientation: 'vertical', masterMode: 'submaster' });
  const outside = control('outside', 'slider', { channelBindings: red, valueType: 'percentage' });
  const board = (...children: VirtualConsoleControl[]) => control('board', 'frame', { children });

  async function buildMaster(controls: VirtualConsoleControl[]) {
    const built = await build(controls);
    const grandLevels: number[] = [];
    const starts: { functionPublicId: string; sourceId?: string }[] = [];
    const sources: { functionPublicId: string; sourceId: string }[] = [];
    const sourceLevels: Record<string, number>[] = [];
    built.eventEmitter.on('dmx.grandMaster', ({ level }) => {
      grandLevels.push(level);
    });
    built.eventEmitter.on('function.start', payload => {
      starts.push(payload);
    });
    built.eventEmitter.on('function.source', payload => {
      sources.push(payload);
    });
    built.eventEmitter.on('function.sourceLevels', ({ levels }) => {
      sourceLevels.push(levels);
    });
    const reload = async (next: VirtualConsoleControl[], publicId = PROJECT_ID) => {
      built.projects.findOneByPublicIdWithFixtures.mockResolvedValue({ ...loadedProject(next), publicId });
      await built.service.reload(publicId);
    };
    return { ...built, grandLevels, starts, sources, sourceLevels, reload };
  }

  it('GIVEN a master WHEN loaded and moved THEN it starts fully open and keeps within 0 to 100', async () => {
    const { states, input } = await buildMaster([grand]);
    expect(states.at(-1)).toEqual({ grand: 100 });

    input('grand', 50);
    expect(states.at(-1)).toEqual({ grand: 50 });

    input('grand', 250);
    expect(states.at(-1)).toEqual({ grand: 100 });
  });

  it('GIVEN a master bound to a MIDI fader WHEN it moves THEN the full travel maps onto 0 to 100', async () => {
    const { states, midiInput } = await buildMaster([grand]);

    midiInput('master-fader', 0);
    expect(states.at(-1)).toEqual({ grand: 0 });

    midiInput('master-fader', 127);
    expect(states.at(-1)).toEqual({ grand: 100 });
  });

  it('GIVEN a grandmaster WHEN moved THEN it dims the output once and leaves the control levels alone', async () => {
    const { dmx, grandLevels, input } = await buildMaster([grand, outside]);
    input('outside', 100);

    input('grand', 50);
    input('grand', 50);

    expect(grandLevels).toEqual([0.5]);
    expect(dmx).toEqual([[{ channel: 10, value: 255 }]]);
  });

  it('GIVEN a submaster in a frame WHEN lowered THEN it dims the sliders of the frame, not one outside', async () => {
    const { dmx, states, input } = await buildMaster([board(sub, slider), outside]);
    input('slider', 100);

    input('sub', 50);
    expect(dmx.at(-1)).toEqual([{ channel: 10, value: 128 }]);
    expect(states.at(-1)).toMatchObject({ slider: 100, sub: 50 });

    input('outside', 100);
    expect(dmx.at(-1)).toEqual([{ channel: 10, value: 255 }]);
  });

  it('GIVEN a function button under a submaster WHEN used THEN function playback learns its source and level', async () => {
    const { starts, sourceLevels, input } = await buildMaster([board(sub, functionFlash)]);

    input('sub', 50);
    input('fn-flash', 1);

    expect(sourceLevels).toEqual([{ 'fn-flash': 0.5 }]);
    expect(starts).toEqual([{ functionPublicId: FUNCTION_ID, sourceId: 'fn-flash' }]);
  });

  it('GIVEN an audio bar WHEN it starts a function THEN the audio control is the source', async () => {
    const audio = control('audio', 'audioTriggers', {
      bandCount: 1,
      audioBars: [
        { mode: 'none', minThreshold: 20, maxThreshold: 80 },
        { mode: 'none', minThreshold: 20, maxThreshold: 80 },
      ],
      beatBar: { minThreshold: 20, functionPublicId: A },
    });
    const { starts, input } = await buildMaster([board(sub, audio)]);

    input('audio', 1);

    expect(starts).toEqual([{ functionPublicId: A, sourceId: 'audio', stepped: true }]);
  });

  it('GIVEN a solo frame WHEN another button takes over a running function THEN it becomes the source', async () => {
    const first = control('a', 'button', { functionPublicIds: [A], buttonMode: 'toggle' });
    const second = control('b', 'button', { functionPublicIds: [A, B], buttonMode: 'toggle' });
    const solo = control('solo', 'frame', { solo: true, children: [first, second] });
    const { eventEmitter, sources, input } = await buildMaster([solo]);
    input('a', 1);
    input('a', 0);
    eventEmitter.emit('function.state', { running: [A] });

    input('b', 1);

    expect(sources).toEqual([{ functionPublicId: A, sourceId: 'b' }]);
  });

  it('GIVEN lowered masters WHEN the console is saved THEN positions and light stay', async () => {
    const controls = [grand, board(sub, slider)];
    const { dmx, states, grandLevels, sourceLevels, input, reload } = await buildMaster(controls);
    input('slider', 100);
    input('sub', 50);
    input('grand', 50);
    const before = [dmx.length, grandLevels.length, sourceLevels.length];

    await reload(controls);

    expect([dmx.length, grandLevels.length, sourceLevels.length]).toEqual(before);
    expect(states.at(-1)).toEqual({ grand: 50, sub: 50, slider: 100 });
  });

  it('GIVEN a lowered submaster WHEN it is deleted THEN its frame is back at full level at once', async () => {
    const { dmx, sourceLevels, input, reload } = await buildMaster([board(sub, slider)]);
    input('slider', 100);
    input('sub', 50);

    await reload([board(slider)]);

    expect(dmx.at(-1)).toEqual([{ channel: 10, value: 255 }]);
    expect(sourceLevels.at(-1)).toEqual({ slider: 1 });
  });

  it('GIVEN a lowered grandmaster WHEN it becomes a submaster THEN only its frame stays dimmed', async () => {
    const { dmx, grandLevels, input, reload } = await buildMaster([grand, slider]);
    input('slider', 100);
    input('grand', 50);

    await reload([{ ...grand, masterMode: 'submaster' }, slider]);

    expect(grandLevels).toEqual([0.5, 1]);
    expect(dmx.at(-1)).toEqual([{ channel: 10, value: 128 }]);
  });

  it('GIVEN a lowered grandmaster WHEN the project changes THEN the output is fully open again', async () => {
    const { grandLevels, states, input, reload } = await buildMaster([grand]);
    input('grand', 50);

    await reload([grand], OTHER_PROJECT_ID);

    expect(grandLevels).toEqual([0.5, 1]);
    expect(states.at(-1)).toEqual({ grand: 100 });
  });
});

describe('VirtualConsolePlaybackService blackout button', () => {
  const blackout = control('blackout', 'button', { buttonMode: 'blackout', midiEntryPublicId: 'pad-1' });
  const second = control('second', 'button', { buttonMode: 'blackout', midiEntryPublicId: 'pad-2' });
  const grand = control('grand', 'masterDimmer', { orientation: 'vertical' });

  async function buildBlackout(controls: VirtualConsoleControl[]) {
    const built = await build(controls);
    const grandLevels: number[] = [];
    built.eventEmitter.on('dmx.grandMaster', ({ level }) => {
      grandLevels.push(level);
    });
    const press = (controlId: string) => {
      built.input(controlId, 1);
      built.input(controlId, 0);
    };
    const leds = () => built.feedback.at(-1)?.map(({ state }) => state);
    const reload = async (next: VirtualConsoleControl[], publicId = PROJECT_ID) => {
      built.projects.findOneByPublicIdWithFixtures.mockResolvedValue({ ...loadedProject(next), publicId });
      await built.service.reload(publicId);
    };
    return { ...built, grandLevels, press, leds, reload };
  }

  it('WHEN pressed twice THEN the rig goes dark and comes back, and releases do nothing', async () => {
    const { grandLevels, press } = await buildBlackout([blackout]);

    press('blackout');
    expect(grandLevels).toEqual([0]);

    press('blackout');
    expect(grandLevels).toEqual([0, 1]);
  });

  it('GIVEN two blackout buttons WHEN either is pressed THEN both show the same state', async () => {
    const { states, press, leds } = await buildBlackout([blackout, second]);

    press('blackout');
    expect(states.at(-1)).toEqual({ blackout: 255, second: 255 });
    expect(leds()).toEqual(['on', 'on']);

    press('second');
    expect(states.at(-1)).toEqual({});
    expect(leds()).toEqual(['off', 'off']);
  });

  it('GIVEN a blackout pad WHEN pressed over MIDI THEN it switches the blackout', async () => {
    const { grandLevels, midiInput } = await buildBlackout([blackout]);

    midiInput('pad-1', 127);
    midiInput('pad-1', 0);

    expect(grandLevels).toEqual([0]);
  });

  it('GIVEN two blackout buttons on one pad WHEN it is pressed THEN the blackout switches only once', async () => {
    const samePad = { ...second, midiEntryPublicId: 'pad-1' };
    const { grandLevels, midiInput } = await buildBlackout([blackout, samePad]);

    midiInput('pad-1', 127);
    midiInput('pad-1', 0);
    expect(grandLevels).toEqual([0]);

    midiInput('pad-1', 127);
    expect(grandLevels).toEqual([0, 1]);
  });

  it('GIVEN a held flash button WHEN saved as blackout THEN its light goes off and the late release does nothing', async () => {
    const { dmx, grandLevels, input, reload } = await buildBlackout([flash]);
    input('flash', 1);

    await reload([control('flash', 'button', { buttonMode: 'blackout' })]);
    input('flash', 0);

    expect(dmx.at(-1)).toEqual([{ channel: 10, value: 0 }]);
    expect(grandLevels).toEqual([]);
  });

  it('GIVEN a blackout WHEN the grandmaster moves THEN it stays dark and the new level applies afterwards', async () => {
    const { grandLevels, input, press } = await buildBlackout([blackout, grand]);
    press('blackout');

    input('grand', 50);
    expect(grandLevels).toEqual([0]);

    press('blackout');
    expect(grandLevels).toEqual([0, 0.5]);
  });

  it('GIVEN a blackout WHEN stop all is pressed or a client disconnects THEN it stays dark', async () => {
    const stop = control('stop', 'button', { buttonMode: 'stopAll' });
    const { eventEmitter, grandLevels, states, press } = await buildBlackout([blackout, stop]);
    press('blackout');

    press('stop');
    eventEmitter.emit('virtualConsole.inputsReleased', { controlIds: ['blackout'] });

    expect(grandLevels).toEqual([0]);
    expect(states.at(-1)).toMatchObject({ blackout: 255 });
  });

  it('GIVEN a solo frame WHEN blackout and another button are pressed THEN neither switches the other off', async () => {
    const solo = control('solo', 'frame', { solo: true, children: [blackout, toggle] });
    const { grandLevels, states, press } = await buildBlackout([solo]);
    press('toggle');

    press('blackout');
    expect(states.at(-1)).toEqual({ toggle: 255, blackout: 255 });

    press('toggle');
    press('toggle');
    expect(states.at(-1)).toEqual({ toggle: 255, blackout: 255 });
    expect(grandLevels).toEqual([0]);
  });

  it.each([
    { case: 'the same controls', next: [blackout, second], levels: [0] },
    { case: 'one blackout button less', next: [second], levels: [0] },
    { case: 'no blackout button', next: [], levels: [0, 1] },
    { case: 'only a toggle button left', next: [{ ...blackout, buttonMode: 'toggle' as const }], levels: [0, 1] },
  ])('GIVEN a blackout WHEN the console is saved with $case THEN the levels are $levels', async ({ next, levels }) => {
    const { grandLevels, press, reload } = await buildBlackout([blackout, second]);
    press('blackout');

    await reload(next);

    expect(grandLevels).toEqual(levels);
  });

  it('GIVEN a blackout WHEN a second blackout button is saved THEN it shows on at once', async () => {
    const { states, press, reload } = await buildBlackout([blackout]);
    press('blackout');

    await reload([blackout, second]);

    expect(states.at(-1)).toEqual({ blackout: 255, second: 255 });
  });

  it('GIVEN a blackout WHEN the project changes THEN it ends', async () => {
    const { grandLevels, states, press, reload } = await buildBlackout([blackout]);
    press('blackout');

    await reload([blackout], OTHER_PROJECT_ID);

    expect(grandLevels).toEqual([0, 1]);
    expect(states.at(-1)).toEqual({});
  });

  it.each([
    { case: 'with channels', button: toggle, dmx: [{ channel: 10, value: 0 }] },
    { case: 'without bindings', button: control('toggle', 'button', { buttonMode: 'toggle' }), dmx: undefined },
  ])('GIVEN a lit toggle button $case WHEN saved as blackout THEN it goes off, without a blackout', async test => {
    const { dmx, grandLevels, states, press, reload } = await buildBlackout([test.button]);
    press('toggle');

    await reload([control('toggle', 'button', { buttonMode: 'blackout' })]);

    expect(dmx.at(-1)).toEqual(test.dmx);
    expect(grandLevels).toEqual([]);
    expect(states.at(-1)).toEqual({});
  });
});
