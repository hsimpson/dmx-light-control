import type { MidiAnimation } from '@/projects/midi-animation';
import { describe, expect, it } from 'vitest';
import { animationPorts, renderMidiAnimationFrame } from './midi-animation-frame';

const animation: MidiAnimation = {
  name: 'Two pads each',
  frameMs: 100,
  colors: [{ key: 'r', color: 5, behavior: 6 }],
  controllers: [
    { name: 'left', x: 0, y: 0, pads: [[1, 2]] },
    { name: 'right', x: 2, y: 0, pads: [[3, 4]] },
  ],
  frames: [['r..r']],
};

const left = { portName: 'port A', customName: 'left' };
const right = { portName: 'port B', customName: 'right' };

const RED = [0x96, 5];

function messagesOf(frame: string[] | undefined, ports = [left, right], source = animation) {
  return renderMidiAnimationFrame(source, frame, ports).map(({ portName, note, message }) => [portName, note, message]);
}

describe('renderMidiAnimationFrame', () => {
  it('GIVEN two controllers side by side WHEN a frame renders THEN each pad shows its canvas cell', () => {
    expect(messagesOf(['r..r'])).toEqual([
      ['port A', 1, [RED[0], 1, RED[1]]],
      ['port A', 2, [0x90, 2, 0]],
      ['port B', 3, [0x90, 3, 0]],
      ['port B', 4, [RED[0], 4, RED[1]]],
    ]);
  });

  it('GIVEN rows shorter than the canvas and missing rows WHEN rendered THEN those pads are off', () => {
    const tall = { ...animation, controllers: [{ name: 'left', x: 0, y: 0, pads: [[1, 2], [5]] }] };

    expect(messagesOf(['r'], [left], tall)).toEqual([
      ['port A', 1, [RED[0], 1, RED[1]]],
      ['port A', 2, [0x90, 2, 0]],
      ['port A', 5, [0x90, 5, 0]],
    ]);
  });

  it('GIVEN rows longer than the canvas WHEN rendered THEN the extra cells are ignored', () => {
    expect(messagesOf(['....rrrr'])).toHaveLength(4);
  });

  it('GIVEN a gap in the pads WHEN rendered THEN it sends nothing', () => {
    const gap = { ...animation, controllers: [{ name: 'left', x: 0, y: 0, pads: [[null, 2]] }] };

    expect(messagesOf(['rr'], [left], gap)).toEqual([['port A', 2, [RED[0], 2, RED[1]]]]);
  });

  it('GIVEN no frame WHEN rendered THEN every pad is off', () => {
    expect(messagesOf(undefined).every(([, , message]) => Array.isArray(message) && message[2] === 0)).toBe(true);
  });

  it('GIVEN two ports with the same custom name WHEN rendered THEN both show the same pads', () => {
    const twin = { portName: 'port C', customName: 'left' };

    expect(messagesOf(['r'], [left, twin]).filter(([, note]) => note === 1)).toEqual([
      ['port A', 1, [RED[0], 1, RED[1]]],
      ['port C', 1, [RED[0], 1, RED[1]]],
    ]);
  });
});

describe('animationPorts', () => {
  it('GIVEN ports with and without a matching custom name WHEN filtered THEN only the matching take part', () => {
    const other = { portName: 'port X', customName: 'drums' };
    const unnamed = { portName: 'port Y', customName: null };

    expect(animationPorts(animation, [left, other, unnamed, right])).toEqual([left, right]);
  });
});
