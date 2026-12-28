import type { VirtualConsoleControl } from '@/projects/virtual-console';
import { describe, expect, it } from 'vitest';
import {
  controlToDmxValue,
  dmxChannelUpdates,
  VirtualConsoleOutput,
  type VirtualConsoleBoundFixture,
} from './virtual-console-output';

const FIXTURE_ID = '55555555-5555-4555-8555-555555555555';
const OTHER_FIXTURE_ID = '88888888-8888-4888-8888-888888888888';
const RED_ID = '66666666-6666-4666-8666-666666666666';
const GREEN_ID = '77777777-7777-4777-8777-777777777777';

const fixtures: VirtualConsoleBoundFixture[] = [
  {
    publicId: FIXTURE_ID,
    startAddress: 10,
    channelMode: {
      fixtureChannelAssignments: [
        { publicId: RED_ID, channelNumber: 1 },
        { publicId: GREEN_ID, channelNumber: 2 },
      ],
    },
  },
  {
    publicId: OTHER_FIXTURE_ID,
    startAddress: 20,
    channelMode: { fixtureChannelAssignments: [{ publicId: RED_ID, channelNumber: 1 }] },
  },
];

let nextId = 0;
const control = (
  type: VirtualConsoleControl['type'],
  overrides: Partial<VirtualConsoleControl> = {},
): VirtualConsoleControl => ({
  id: `control-${++nextId}`,
  type,
  x: 0,
  y: 0,
  width: 80,
  height: 80,
  label: type,
  backgroundColor: '#000000',
  ...overrides,
});

const binding = (projectFixturePublicId: string, channelAssignmentPublicId: string) => ({
  projectFixturePublicId,
  channelAssignmentPublicId,
});

describe('virtual console output', () => {
  it('GIVEN a percentage slider WHEN scaled THEN maps onto its limits and fans out across bound channels', () => {
    const slider = control('slider', {
      valueType: 'percentage',
      channelBindings: [binding(FIXTURE_ID, RED_ID), binding(FIXTURE_ID, GREEN_ID), binding(OTHER_FIXTURE_ID, RED_ID)],
    });

    expect(controlToDmxValue(slider, 50)).toBe(128);
    expect(controlToDmxValue({ ...slider, lowerLimit: null, upperLimit: null }, 50)).toBe(128);
    expect(controlToDmxValue({ ...slider, lowerLimit: 10, upperLimit: 110 }, 0)).toBe(10);
    expect(controlToDmxValue({ ...slider, lowerLimit: 10, upperLimit: 110 }, 50)).toBe(60);
    expect(controlToDmxValue({ ...slider, lowerLimit: 10, upperLimit: 110 }, 100)).toBe(110);
    expect(dmxChannelUpdates(slider, 100, fixtures)).toEqual([
      { channel: 10, value: 255 },
      { channel: 11, value: 255 },
      { channel: 20, value: 255 },
    ]);
  });

  it('GIVEN a dmx slider WHEN a binding no longer resolves THEN passes the value through for the rest', () => {
    const slider = control('slider', {
      channelBindings: [binding(FIXTURE_ID, RED_ID), binding(FIXTURE_ID, '99999999-9999-4999-8999-999999999999')],
    });

    expect(dmxChannelUpdates(slider, 40, fixtures)).toEqual([{ channel: 10, value: 40 }]);
  });

  it('GIVEN a fixture patched past the universe WHEN resolved THEN the channel is skipped', () => {
    const slider = control('slider', { channelBindings: [binding(FIXTURE_ID, GREEN_ID)] });

    const patchedAtEnd = {
      publicId: FIXTURE_ID,
      startAddress: 512,
      channelMode: { fixtureChannelAssignments: [{ publicId: GREEN_ID, channelNumber: 2 }] },
    };

    expect(dmxChannelUpdates(slider, 40, [patchedAtEnd])).toEqual([]);
  });

  it('GIVEN a button WHEN pressed and released THEN writes only its bound channels', () => {
    const output = new VirtualConsoleOutput();
    const button = control('button', { channelBindings: [binding(FIXTURE_ID, GREEN_ID)] });

    expect(output.apply(button, 255, fixtures)).toEqual([{ channel: 11, value: 255 }]);
    expect(output.apply(button, 0, fixtures)).toEqual([{ channel: 11, value: 0 }]);
  });

  it('GIVEN a slider level WHEN a button on the same channel is released THEN the slider level returns', () => {
    const output = new VirtualConsoleOutput();
    const slider = control('slider', { channelBindings: [binding(FIXTURE_ID, RED_ID)] });
    const button = control('button', { channelBindings: [binding(FIXTURE_ID, RED_ID), binding(FIXTURE_ID, GREEN_ID)] });

    output.apply(slider, 100, fixtures);
    output.apply(button, 255, fixtures);

    expect(output.apply(button, 0, fixtures)).toEqual([
      { channel: 10, value: 100 },
      { channel: 11, value: 0 },
    ]);
  });

  it('GIVEN another held button on the channel WHEN one is released THEN the channel stays full', () => {
    const output = new VirtualConsoleOutput();
    const held = control('button', { channelBindings: [binding(FIXTURE_ID, RED_ID)] });
    const released = control('button', { channelBindings: [binding(FIXTURE_ID, RED_ID)] });

    output.apply(held, 255, fixtures);
    output.apply(released, 255, fixtures);

    expect(output.apply(released, 0, fixtures)).toEqual([{ channel: 10, value: 255 }]);
  });

  it('GIVEN no resolvable channels WHEN applied THEN nothing is written', () => {
    expect(new VirtualConsoleOutput().apply(control('slider'), 10, fixtures)).toEqual([]);
  });

  it('GIVEN a slider holding a channel WHEN an audio bar rises above and then withdraws THEN the highest level wins', () => {
    const output = new VirtualConsoleOutput();
    const slider = control('slider', { channelBindings: [binding(FIXTURE_ID, RED_ID)] });
    output.apply(slider, 100, fixtures);
    const bindings = [binding(FIXTURE_ID, RED_ID)];

    const above = output.applyLevel('audio:1', bindings, 200, fixtures);
    const below = output.applyLevel('audio:1', bindings, 50, fixtures);
    const withdrawn = output.applyLevel('audio:1', bindings, 0, fixtures);

    expect(above).toEqual([{ channel: 10, value: 200 }]);
    expect(below).toEqual([{ channel: 10, value: 100 }]);
    expect(withdrawn).toEqual([{ channel: 10, value: 100 }]);
  });

  describe('submaster levels', () => {
    const RED = binding(FIXTURE_ID, RED_ID);
    const GREEN = binding(FIXTURE_ID, GREEN_ID);
    const build = () => {
      const output = new VirtualConsoleOutput();
      output.setIntensityChannels(new Set([10]));
      return output;
    };

    it('GIVEN a raised slider WHEN its submaster closes and opens THEN its intensity comes back, other channels stay', () => {
      const output = build();
      const slider = control('slider', { channelBindings: [RED, GREEN] });
      output.apply(slider, 200, fixtures);

      expect(output.setLevels(new Map([[slider.id, 0.5]]))).toEqual([{ channel: 10, value: 100 }]);
      expect(output.setLevels(new Map([[slider.id, 0]]))).toEqual([{ channel: 10, value: 0 }]);
      expect(output.setLevels(new Map([[slider.id, 1]]))).toEqual([{ channel: 10, value: 200 }]);
    });

    it('GIVEN a dimmed slider WHEN moved THEN only its intensity channel is scaled', () => {
      const output = build();
      const slider = control('slider', { channelBindings: [RED, GREEN] });
      output.setLevels(new Map([[slider.id, 0.5]]));

      expect(output.apply(slider, 200, fixtures)).toEqual([
        { channel: 10, value: 100 },
        { channel: 11, value: 200 },
      ]);
    });

    it('GIVEN two held buttons, the brighter one dimmed WHEN a third is released THEN the highest dimmed level wins', () => {
      const output = build();
      const [dimmed, plain, released] = [0, 1, 2].map(() => control('button', { channelBindings: [RED] }));
      if (!dimmed || !plain || !released) throw new Error('three buttons expected');
      output.setLevels(new Map([[dimmed.id, 0.5]]));
      output.apply(dimmed, 200, fixtures);
      output.apply(plain, 150, fixtures);
      output.apply(released, 255, fixtures);

      expect(output.apply(released, 0, fixtures)).toEqual([{ channel: 10, value: 150 }]);
      expect(output.setLevels(new Map())).toEqual([{ channel: 10, value: 200 }]);
    });

    it('GIVEN a slider moved after a held button WHEN the submaster moves THEN the slider stays the last writer', () => {
      const output = build();
      const button = control('button', { channelBindings: [RED] });
      const slider = control('slider', { channelBindings: [RED] });
      output.apply(button, 200, fixtures);
      output.apply(slider, 80, fixtures);

      const levels = new Map([button, slider].map(({ id }): [string, number] => [id, 0.5]));

      expect(output.setLevels(levels)).toEqual([{ channel: 10, value: 40 }]);
    });

    it('GIVEN a released button and a slider at 0 WHEN their submaster moves THEN light set elsewhere stays', () => {
      const output = build();
      const button = control('button', { channelBindings: [RED] });
      const slider = control('slider', { channelBindings: [RED] });
      output.apply(slider, 0, fixtures);
      output.apply(button, 255, fixtures);
      output.apply(button, 0, fixtures);

      const levels = new Map([button, slider].map(({ id }): [string, number] => [id, 0.9]));

      expect(output.setLevels(levels)).toEqual([]);
    });

    it('GIVEN an audio bar WHEN the level of its control changes THEN the bar follows', () => {
      const output = build();
      output.applyLevel('audio:0', [RED], 200, fixtures, 'audio');

      expect(output.setLevels(new Map([['audio', 0.5]]))).toEqual([{ channel: 10, value: 100 }]);
    });
  });

  describe('resting sliders', () => {
    const RED = binding(FIXTURE_ID, RED_ID);
    const strobe = () => control('slider', { valueType: 'dmx', lowerLimit: 47, channelBindings: [RED] });

    it('GIVEN a slider WHEN it stands at its lower limit THEN its value rests, above it does not', () => {
      const output = new VirtualConsoleOutput();
      const slider = strobe();

      expect(output.apply(slider, 47, fixtures)).toEqual([{ channel: 10, value: 47, resting: true }]);
      expect(output.apply(slider, 48, fixtures)).toEqual([{ channel: 10, value: 48 }]);
    });

    it('GIVEN a resting slider WHEN a button at the same value is held and released THEN only the slider rests', () => {
      const output = new VirtualConsoleOutput();
      const button = control('button', { channelBindings: [RED] });
      output.apply(strobe(), 47, fixtures);

      expect(output.apply(button, 47, fixtures)).toEqual([{ channel: 10, value: 47 }]);
      expect(output.apply(button, 0, fixtures)).toEqual([{ channel: 10, value: 47, resting: true }]);
    });

    it('GIVEN a resting slider WHEN an audio bar reaches the same value THEN the channel does not rest', () => {
      const output = new VirtualConsoleOutput();
      output.apply(strobe(), 47, fixtures);
      output.applyLevel('audio:0', [RED], 100, fixtures);

      expect(output.applyLevel('audio:0', [RED], 47, fixtures)).toEqual([{ channel: 10, value: 47 }]);
      expect(output.applyLevel('audio:0', [RED], 0, fixtures)).toEqual([{ channel: 10, value: 47, resting: true }]);
    });
  });
});
