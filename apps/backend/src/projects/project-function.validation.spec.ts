import { describe, expect, it } from 'vitest';
import { ProjectFunctionType, SequenceDirection, SequenceProperties, SequenceRunOrder } from './project-function';
import { assertSequenceProperties, buildProjectFunctionProperties } from './project-function.validation';

function sequence(overrides: Partial<SequenceProperties> = {}): SequenceProperties {
  return {
    direction: SequenceDirection.Forward,
    runOrder: SequenceRunOrder.Loop,
    steps: [
      {
        fadeIn: 0,
        hold: 100,
        fadeOut: 0,
        dmxValues: [{ channel: 1, value: 255 }],
      },
    ],
    ...overrides,
  };
}

function builtSequence(input: SequenceProperties): SequenceProperties {
  const built = buildProjectFunctionProperties(ProjectFunctionType.Sequence, { sequence: input });
  if (built.type !== ProjectFunctionType.Sequence) {
    throw new Error('expected sequence properties');
  }
  return built.sequence;
}

describe('project function validation', () => {
  it('accepts steps in array order', () => {
    expect(() => {
      assertSequenceProperties(
        sequence({
          steps: [
            { fadeIn: 0, hold: 0, fadeOut: 0, dmxValues: [] },
            { fadeIn: 10, hold: 10, fadeOut: 10, dmxValues: [{ channel: 2, value: 0 }] },
          ],
        }),
      );
    }).not.toThrow();
  });

  it('rejects a duplicated channel, an out of range channel, and a negative time', () => {
    expect(() => {
      assertSequenceProperties(
        sequence({
          steps: [
            {
              fadeIn: 0,
              hold: 0,
              fadeOut: 0,
              dmxValues: [
                { channel: 1, value: 1 },
                { channel: 1, value: 2 },
              ],
            },
          ],
        }),
      );
    }).toThrow(/duplicated/);
    expect(() => {
      assertSequenceProperties(
        sequence({
          steps: [{ fadeIn: 0, hold: 0, fadeOut: 0, dmxValues: [{ channel: 513, value: 1 }] }],
        }),
      );
    }).toThrow(/1 to 512/);
    expect(() => {
      assertSequenceProperties(
        sequence({
          steps: [{ fadeIn: -1, hold: 0, fadeOut: 0, dmxValues: [] }],
        }),
      );
    }).toThrow(/0 or more/);
    expect(() => {
      assertSequenceProperties(
        sequence({
          steps: [{ fadeIn: 0, hold: 0, fadeOut: 0, dmxValues: [{ channel: 1, value: 256 }] }],
        }),
      );
    }).toThrow(/0 to 255/);
  });

  it('rejects steps and channel values that are not arrays, and non-integer or too-small numbers', () => {
    expect(() => {
      assertSequenceProperties(sequence({ steps: undefined as unknown as SequenceProperties['steps'] }));
    }).toThrow(/steps must be an array/);
    expect(() => {
      assertSequenceProperties(
        sequence({
          steps: [{ fadeIn: 1.5, hold: 0, fadeOut: 0, dmxValues: [] }],
        }),
      );
    }).toThrow(/fadeIn/);
    expect(() => {
      assertSequenceProperties(
        sequence({
          steps: [{ fadeIn: 0, hold: -1, fadeOut: 0, dmxValues: [] }],
        }),
      );
    }).toThrow(/hold/);
    expect(() => {
      assertSequenceProperties(
        sequence({
          steps: [{ fadeIn: 0, hold: 0, fadeOut: Number.NaN, dmxValues: [] }],
        }),
      );
    }).toThrow(/fadeOut/);
    expect(() => {
      assertSequenceProperties(
        sequence({
          steps: [{ fadeIn: 0, hold: 0, fadeOut: 0, dmxValues: undefined as unknown as [] }],
        }),
      );
    }).toThrow(/dmxValues must be an array/);
    expect(() => {
      assertSequenceProperties(
        sequence({
          steps: [{ fadeIn: 0, hold: 0, fadeOut: 0, dmxValues: [{ channel: 0, value: 1 }] }],
        }),
      );
    }).toThrow(/1 to 512/);
    expect(() => {
      assertSequenceProperties(
        sequence({
          steps: [{ fadeIn: 0, hold: 0, fadeOut: 0, dmxValues: [{ channel: 1.2, value: 1 }] }],
        }),
      );
    }).toThrow(/1 to 512/);
    expect(() => {
      assertSequenceProperties(
        sequence({
          steps: [{ fadeIn: 0, hold: 0, fadeOut: 0, dmxValues: [{ channel: 1, value: -1 }] }],
        }),
      );
    }).toThrow(/0 to 255/);
    expect(() => {
      assertSequenceProperties(
        sequence({
          steps: [{ fadeIn: 0, hold: 0, fadeOut: 0, dmxValues: [{ channel: 1, value: 1.5 }] }],
        }),
      );
    }).toThrow(/0 to 255/);
  });

  it('requires sequence properties for a sequence function', () => {
    expect(() => {
      buildProjectFunctionProperties(ProjectFunctionType.Sequence, {});
    }).toThrow(/requires sequence properties/);
  });

  it('stores fixture public IDs without duplicates and leaves them unset when omitted', () => {
    const fixtureId = '0b9a7c55-3f3e-4f8e-9d43-2f6f0c1a2b3c';
    expect(builtSequence(sequence({ fixturePublicIds: [fixtureId, fixtureId] })).fixturePublicIds).toEqual([fixtureId]);
    expect(builtSequence(sequence())).not.toHaveProperty('fixturePublicIds');
  });

  it('GIVEN a stop fade WHEN the properties are built THEN it is stored, and left unset when 0', () => {
    expect(builtSequence(sequence({ stopFadeOut: 500 })).stopFadeOut).toBe(500);
    expect(builtSequence(sequence({ stopFadeOut: 0 }))).not.toHaveProperty('stopFadeOut');
  });
});
