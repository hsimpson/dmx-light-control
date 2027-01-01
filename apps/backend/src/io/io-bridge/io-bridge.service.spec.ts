import { AppEventEmitter } from '@/events/app-event-emitter';
import { IoDeviceManagerService } from '@/io/devices/io-device-manager.service';
import { IoDeviceKind, IoDeviceStatus } from '@/io/devices/match-io-devices';
import { MidiControlType, MidiMessageType } from '@/midi-mappings/midi-mapping';
import { MidiMappingRepository } from '@/midi-mappings/repositories/midi-mapping.repository';
import type { MidiAnimation } from '@/projects/midi-animation';
import { ProjectRepository } from '@/projects/repositories/project.repository';
import { EventEmitter2 } from 'eventemitter2';
import type { MidiMessage } from 'midi';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { IoBridgeService } from './io-bridge.service';

const MAPPING_ID = '11111111-1111-4111-8111-111111111111';
const PAD = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const TRACK = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const FADER = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc';
const APC_PORT = 'APC mini mk2:APC mini mk2 Control 20:0';

const padDefault = { off: { behavior: 0, color: 0 }, on: { behavior: 6, color: 5 }, monitor: null };
const entry = (publicId: string, messageType: MidiMessageType, number: number, feedback: unknown = null) => ({
  publicId,
  name: publicId,
  controlType: messageType === MidiMessageType.Note ? MidiControlType.Button : MidiControlType.Slider,
  messageType,
  channel: 0,
  number,
  feedback,
});
const mapping = (entries: ReturnType<typeof entry>[]) => ({
  publicId: MAPPING_ID,
  name: 'APC',
  midiMappingEntries: entries,
});
const apcEntries = [
  entry(PAD, MidiMessageType.Note, 0, padDefault),
  entry(TRACK, MidiMessageType.Note, 0x64, { off: { behavior: 0, color: 0 }, on: { behavior: 0, color: 1 } }),
  entry(FADER, MidiMessageType.ControlChange, 48),
];

type Unit = { port: string; serial: string | null; customName?: string };
type FeedbackItem = {
  entryPublicId: string;
  state: 'off' | 'on' | 'monitor';
  feedback: unknown;
  deviceSerials?: string[];
};

const PROJECT_ID = 'dddddddd-dddd-4ddd-8ddd-dddddddddddd';

function build(
  midiMappingPublicId: string | null = MAPPING_ID,
  units: Unit[] = [{ port: APC_PORT, serial: null }],
  animations: MidiAnimation[] = [],
) {
  const eventEmitter = new AppEventEmitter(new EventEmitter2());
  const devices = {
    statuses: () =>
      units.map(({ port, serial, customName }) => ({
        device: {
          kind: IoDeviceKind.Midi,
          name: 'APC mini mk2',
          manufacturer: null,
          serial,
          vendorId: null,
          productId: null,
          usbLocation: null,
          customName,
          midiMappingPublicId,
        },
        status: IoDeviceStatus.Connected,
        handle: port,
      })),
  };
  const mappings = { findOneWithEntries: vi.fn().mockResolvedValue(mapping(apcEntries)) };
  const projects = {
    findOneByPublicId: vi.fn(async (publicId: string) =>
      Promise.resolve(publicId === PROJECT_ID ? { midiAnimations: animations } : undefined),
    ),
  };
  const states: (string | null)[] = [];
  eventEmitter.on('midiAnimation.state', ({ name }) => {
    states.push(name);
  });
  const inputs: { entryPublicId: string; value: number; deviceSerial: string | null }[] = [];
  const sent: number[][] = [];
  const sentByPort = new Map<string, number[][]>(units.map(({ port }) => [port, []]));
  eventEmitter.on('virtualConsole.midiInput', payload => {
    inputs.push(payload);
  });
  eventEmitter.on('midi.sendMessage', ({ portName, message }) => {
    sent.push(message);
    sentByPort.get(portName)?.push(message);
  });
  const service = new IoBridgeService(
    eventEmitter,
    devices as unknown as IoDeviceManagerService,
    mappings as unknown as MidiMappingRepository,
    projects as unknown as ProjectRepository,
  );
  service.onModuleInit();
  const receive = async (message: MidiMessage, portName = APC_PORT) => {
    eventEmitter.emit('midi.inputMessage', { portName, message });
    await vi.waitFor(() => {
      expect(mappings.findOneWithEntries).toHaveBeenCalled();
    });
    await new Promise(resolve => setImmediate(resolve));
  };
  const feedback = async (entries: FeedbackItem[]) => {
    eventEmitter.emit('virtualConsole.feedback', { entries } as never);
    await new Promise(resolve => setImmediate(resolve));
  };
  return { eventEmitter, mappings, inputs, sent, sentByPort, states, receive, feedback };
}

describe('IoBridgeService', () => {
  it('GIVEN a controller with a mapping WHEN notes and CCs arrive THEN the matching entries are played', async () => {
    const { inputs, receive } = build();

    await receive([0x90, 0, 127]);
    await receive([0x80, 0, 64]);
    await receive([0x90, 0, 0]);
    await receive([0xb0, 48, 100]);

    expect(inputs).toEqual([
      { entryPublicId: PAD, value: 127, deviceSerial: null },
      { entryPublicId: PAD, value: 0, deviceSerial: null },
      { entryPublicId: PAD, value: 0, deviceSerial: null },
      { entryPublicId: FADER, value: 100, deviceSerial: null },
    ]);
  });

  it('GIVEN an address that is not mapped, another channel or another message WHEN it arrives THEN nothing is played', async () => {
    const { inputs, receive } = build();

    await receive([0x90, 99, 127]);
    await receive([0x91, 0, 127]);
    await receive([0xe0, 0, 64]);

    expect(inputs).toEqual([]);
  });

  it('GIVEN a controller without a mapping WHEN a note arrives THEN nothing is played', async () => {
    const { inputs, mappings, eventEmitter } = build(null);

    eventEmitter.emit('midi.inputMessage', { portName: APC_PORT, message: [0x90, 0, 127] });
    await new Promise(resolve => setImmediate(resolve));

    expect(inputs).toEqual([]);
    expect(mappings.findOneWithEntries).not.toHaveBeenCalled();
  });

  it('GIVEN LED states WHEN feedback arrives THEN Note LEDs are sent with override, default, monitor fallback and off for unbound', async () => {
    const { sent, feedback } = build();
    const override = { off: { behavior: 0, color: 3 }, on: { behavior: 0xb, color: 9 } };

    await feedback([
      { entryPublicId: PAD, state: 'monitor', feedback: null },
      { entryPublicId: TRACK, state: 'on', feedback: override },
      { entryPublicId: FADER, state: 'on', feedback: null },
    ]);

    expect(sent).toEqual([
      [0x96, 0, 5],
      [0x9b, 0x64, 9],
    ]);
  });

  it('GIVEN LEDs already sent WHEN the same state arrives THEN nothing is resent, until the controller reconnects', async () => {
    const { eventEmitter, sent, feedback } = build();
    await feedback([{ entryPublicId: PAD, state: 'on', feedback: null }]);
    sent.length = 0;

    await feedback([{ entryPublicId: PAD, state: 'on', feedback: null }]);
    const unchanged = [...sent];
    eventEmitter.emit('midi.outputOpened', { portName: APC_PORT });
    await new Promise(resolve => setImmediate(resolve));

    expect(unchanged).toEqual([]);
    expect(sent).toEqual([
      [0x96, 0, 5],
      [0x90, 0x64, 0],
    ]);
  });

  it('GIVEN a mapping edit WHEN the next note arrives THEN the mapping is reloaded', async () => {
    const { eventEmitter, mappings, inputs, receive } = build();
    await receive([0x90, 0, 127]);
    mappings.findOneWithEntries.mockResolvedValue(mapping([entry(PAD, MidiMessageType.Note, 7)]));

    eventEmitter.emit('midiMapping.changed');
    await receive([0x90, 7, 127]);

    expect(inputs).toEqual([
      { entryPublicId: PAD, value: 127, deviceSerial: null },
      { entryPublicId: PAD, value: 127, deviceSerial: null },
    ]);
    expect(mappings.findOneWithEntries).toHaveBeenCalledTimes(2);
  });

  describe('two units sharing one mapping', () => {
    const UPLIGHTS = { port: 'APC mini mk2:APC mini mk2 Control 28:0', serial: '25082560709810' };
    const T_BARS = { port: 'APC mini mk2:APC mini mk2 Control 32:0', serial: '26062560878750' };
    const PAD_ON = [0x96, 0, 5];
    const PAD_OFF = [0x90, 0, 0];
    const padItem = (state: 'off' | 'on', deviceSerials?: string[]): FeedbackItem => ({
      entryPublicId: PAD,
      state,
      feedback: null,
      deviceSerials,
    });
    const buildUnits = () => build(MAPPING_ID, [UPLIGHTS, T_BARS]);

    it('GIVEN a note from one unit WHEN it is played THEN the input carries that unit', async () => {
      const { inputs, receive } = buildUnits();

      await receive([0x90, 0, 127], T_BARS.port);

      expect(inputs).toEqual([{ entryPublicId: PAD, value: 127, deviceSerial: T_BARS.serial }]);
    });

    it('GIVEN feedback scoped to one unit WHEN it arrives THEN only that unit lights up', async () => {
      const { sentByPort, feedback } = buildUnits();

      await feedback([padItem('on', [UPLIGHTS.serial])]);

      expect(sentByPort.get(UPLIGHTS.port)).toContainEqual(PAD_ON);
      expect(sentByPort.get(T_BARS.port)).toContainEqual(PAD_OFF);
      expect(sentByPort.get(T_BARS.port)).not.toContainEqual(PAD_ON);
    });

    it('GIVEN one entry scoped differently per unit WHEN feedback arrives THEN each unit shows its own state', async () => {
      const { sentByPort, feedback } = buildUnits();

      await feedback([padItem('on', [T_BARS.serial]), padItem('off', [UPLIGHTS.serial])]);

      expect(sentByPort.get(T_BARS.port)).toContainEqual(PAD_ON);
      expect(sentByPort.get(UPLIGHTS.port)).toContainEqual(PAD_OFF);
    });

    it('GIVEN feedback without a scope WHEN it arrives THEN both units light up', async () => {
      const { sentByPort, feedback } = buildUnits();

      await feedback([padItem('on')]);

      expect(sentByPort.get(UPLIGHTS.port)).toContainEqual(PAD_ON);
      expect(sentByPort.get(T_BARS.port)).toContainEqual(PAD_ON);
    });

    it('GIVEN several items for one unit and entry WHEN feedback arrives THEN the last one wins for that unit', async () => {
      const { sentByPort, feedback } = buildUnits();

      await feedback([padItem('off'), padItem('on', [T_BARS.serial])]);

      expect(sentByPort.get(T_BARS.port)).toContainEqual(PAD_ON);
      expect(sentByPort.get(UPLIGHTS.port)).not.toContainEqual(PAD_ON);
    });

    it('GIVEN one unit changes WHEN feedback arrives again THEN the other unit gets nothing', async () => {
      const { sentByPort, feedback } = buildUnits();
      await feedback([padItem('on', [UPLIGHTS.serial])]);
      sentByPort.get(UPLIGHTS.port)?.splice(0);
      sentByPort.get(T_BARS.port)?.splice(0);

      await feedback([padItem('off', [UPLIGHTS.serial])]);

      expect(sentByPort.get(UPLIGHTS.port)).toEqual([PAD_OFF]);
      expect(sentByPort.get(T_BARS.port)).toEqual([]);
    });
  });

  describe('LED animations', () => {
    const LEFT = { port: 'APC left port', serial: 'L', customName: 'left' };
    const RIGHT = { port: 'APC right port', serial: 'R', customName: 'right' };
    const DRUMS = { port: 'Drums port', serial: 'D', customName: 'drums' };
    const ON = (note: number) => [0x96, note, 5];
    const OFF = (note: number) => [0x90, note, 0];
    const marquee: MidiAnimation = {
      name: 'Marquee',
      frameMs: 100,
      colors: [{ key: 'r', color: 5, behavior: 6 }],
      controllers: [
        { name: 'left', x: 0, y: 0, pads: [[10, 11]] },
        { name: 'right', x: 2, y: 0, pads: [[12, 13]] },
      ],
      frames: [['r..r'], ['rr..']],
    };
    const rightOnly: MidiAnimation = {
      ...marquee,
      name: 'Right only',
      controllers: marquee.controllers.filter(controller => controller.name === 'right'),
    };

    const flush = async () => {
      for (let round = 0; round < 5; round++) await new Promise(resolve => setImmediate(resolve));
    };

    async function setup(animations: MidiAnimation[] = [marquee, rightOnly], activate = true) {
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
      const built = build(MAPPING_ID, [LEFT, RIGHT, DRUMS], animations);
      if (activate) built.eventEmitter.emit('project.virtualConsoleUpdated', { projectPublicId: PROJECT_ID });
      await built.feedback([]);
      for (const messages of built.sentByPort.values()) messages.length = 0;
      const start = async (name: string) => {
        built.eventEmitter.emit('midiAnimation.start', { name });
        await flush();
      };
      const advance = async (ms: number) => {
        await vi.advanceTimersByTimeAsync(ms);
        await flush();
      };
      const clear = () => {
        for (const messages of built.sentByPort.values()) messages.length = 0;
      };
      return { ...built, start, advance, clear };
    }

    afterEach(() => {
      vi.useRealTimers();
    });

    it('GIVEN an animation WHEN started THEN its ports go dark, play each frame once and get their feedback back', async () => {
      const { sentByPort, states, start, advance, clear } = await setup();

      await start('Marquee');

      expect(sentByPort.get(LEFT.port)).toEqual([OFF(10), OFF(11), OFF(0), OFF(0x64), ON(10)]);
      expect(sentByPort.get(RIGHT.port)).toEqual([OFF(12), OFF(13), OFF(0), OFF(0x64), ON(13)]);
      expect(states).toEqual(['Marquee']);
      clear();

      await advance(100);

      expect(sentByPort.get(LEFT.port)).toEqual([ON(11)]);
      expect(sentByPort.get(RIGHT.port)).toEqual([OFF(13)]);
      clear();

      await advance(100);

      expect(sentByPort.get(LEFT.port)).toEqual([OFF(10), OFF(11), OFF(0), OFF(0x64)]);
      expect(sentByPort.get(RIGHT.port)).toEqual([OFF(0), OFF(0x64)]);
      expect(sentByPort.get(DRUMS.port)).toEqual([]);
      expect(states).toEqual(['Marquee', null]);
    });

    it('GIVEN a running animation WHEN the feedback changes THEN only ports outside it show it, the others after the end', async () => {
      const { sentByPort, start, advance, feedback, clear } = await setup();
      await start('Marquee');
      clear();

      await feedback([{ entryPublicId: PAD, state: 'on', feedback: padDefault }]);

      expect(sentByPort.get(LEFT.port)).toEqual([]);
      expect(sentByPort.get(DRUMS.port)).toEqual([ON(0)]);

      await advance(200);

      expect(sentByPort.get(LEFT.port)).toContainEqual(ON(0));
    });

    it('GIVEN a running animation WHEN another one starts THEN the first ports are restored before the second plays', async () => {
      const { sentByPort, states, start, clear } = await setup();
      await start('Marquee');
      clear();

      await start('Right only');

      expect(sentByPort.get(LEFT.port)).toEqual([OFF(10), OFF(0), OFF(0x64)]);
      expect(sentByPort.get(RIGHT.port)).toEqual([
        OFF(13),
        OFF(0),
        OFF(0x64),
        OFF(12),
        OFF(13),
        OFF(0),
        OFF(0x64),
        ON(13),
      ]);
      expect(states).toEqual(['Marquee', null, 'Right only']);
    });

    it('GIVEN two starts in a row WHEN both load THEN only the last one plays', async () => {
      const { eventEmitter, sentByPort, states, advance } = await setup();

      eventEmitter.emit('midiAnimation.start', { name: 'Marquee' });
      eventEmitter.emit('midiAnimation.start', { name: 'Right only' });
      await flush();
      await advance(1000);

      expect(sentByPort.get(LEFT.port)).toEqual([]);
      expect(states).toEqual(['Right only', null]);
    });

    it('GIVEN a start that is still loading WHEN stop arrives THEN the animation never plays', async () => {
      const { eventEmitter, sentByPort, states } = await setup();

      eventEmitter.emit('midiAnimation.start', { name: 'Marquee' });
      eventEmitter.emit('midiAnimation.stop');
      await flush();

      expect([...sentByPort.values()].flat()).toEqual([]);
      expect(states).toEqual([]);
    });

    it('GIVEN a running animation WHEN an unknown name is started THEN it keeps playing', async () => {
      const { states, start } = await setup();
      await start('Marquee');

      await start('Renamed meanwhile');

      expect(states).toEqual(['Marquee']);
    });

    it('GIVEN a running animation WHEN stopped THEN its ports are restored at once', async () => {
      const { eventEmitter, sentByPort, states, start, advance, clear } = await setup();
      await start('Marquee');
      clear();

      eventEmitter.emit('midiAnimation.stop');
      await flush();
      await advance(500);

      expect(sentByPort.get(LEFT.port)).toEqual([OFF(10), OFF(0), OFF(0x64)]);
      expect(states).toEqual(['Marquee', null]);
    });

    it.each([
      ['an unknown name', true, 'Nope'],
      ['no active project', false, 'Marquee'],
    ])('GIVEN %s WHEN started THEN nothing is sent', async (_case, activate, name) => {
      const { sentByPort, states, start } = await setup([marquee], activate);

      await start(name);

      expect([...sentByPort.values()].flat()).toEqual([]);
      expect(states).toEqual([]);
    });

    it('GIVEN a running animation WHEN another project is activated THEN it stops', async () => {
      const { eventEmitter, states, start } = await setup();
      await start('Marquee');

      eventEmitter.emit('project.virtualConsoleUpdated', { projectPublicId: null });
      await flush();

      expect(states).toEqual(['Marquee', null]);
    });

    it('GIVEN a client connects WHEN it asks for the state THEN the running animation is reported', async () => {
      const { eventEmitter, states, start } = await setup();
      await start('Marquee');

      eventEmitter.emit('midiAnimation.state.request');

      expect(states).toEqual(['Marquee', 'Marquee']);
    });
  });
});
