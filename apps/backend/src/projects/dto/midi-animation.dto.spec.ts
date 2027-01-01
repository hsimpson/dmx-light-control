import { Type, plainToInstance } from 'class-transformer';
import { ValidateNested, validate } from 'class-validator';
import { describe, expect, it } from 'vitest';
import { MidiAnimationInput, UniqueMidiAnimationNames } from './midi-animation.dto';

const marquee = {
  name: 'Marquee HELLO',
  frameMs: 120,
  colors: [
    { key: 'r', color: 5, behavior: 6 },
    { key: 'w', color: 3, behavior: 6 },
  ],
  controllers: [
    { name: 'APC left', x: 0, y: 0, pads: [[56, 57, 58, 59, 60, 61, 62, 63]] },
    { name: 'APC right', x: 8, y: 0, pads: [[56, 57, 58, 59, 60, 61, 62, 63]] },
  ],
  frames: [['r...r.wwww......'], ['...r...r.wwww...']],
};

async function errorsFor(animation: unknown): Promise<string> {
  return JSON.stringify(await validate(plainToInstance(MidiAnimationInput, animation)));
}

class AnimationList {
  @UniqueMidiAnimationNames()
  @ValidateNested({ each: true })
  @Type(() => MidiAnimationInput)
  public animations: MidiAnimationInput[];
}

describe('MidiAnimationInput', () => {
  it.each([
    ['the spec example', marquee],
    ['a gap in the pads', { ...marquee, controllers: [{ name: 'APC', x: 0, y: 0, pads: [[56, null]] }] }],
    ['frameMs at the limits', { ...marquee, frameMs: 20 }],
    ['an empty frame row', { ...marquee, frames: [['']] }],
  ])('GIVEN %s WHEN validated THEN valid', async (_case, animation) => {
    await expect(errorsFor(animation)).resolves.toBe('[]');
  });

  it.each([
    ['frameMs 19', { ...marquee, frameMs: 19 }, 'frameMs'],
    ['frameMs 10001', { ...marquee, frameMs: 10_001 }, 'frameMs'],
    ['color 128', { ...marquee, colors: [{ key: 'r', color: 128, behavior: 0 }] }, 'color'],
    ['behavior 16', { ...marquee, colors: [{ key: 'r', color: 5, behavior: 16 }] }, 'behavior'],
    ['note 128', { ...marquee, controllers: [{ name: 'APC', x: 0, y: 0, pads: [[128]] }] }, 'pads'],
    ['a pad row that is no list', { ...marquee, controllers: [{ name: 'APC', x: 0, y: 0, pads: [56] }] }, 'pads'],
    ['a negative x', { ...marquee, controllers: [{ name: 'APC', x: -1, y: 0, pads: [[56]] }] }, 'x'],
    ['key "."', { ...marquee, colors: [{ key: '.', color: 5, behavior: 0 }] }, 'key'],
    ['key "ab"', { ...marquee, colors: [{ key: 'ab', color: 5, behavior: 0 }] }, 'key'],
    [
      'a duplicate key',
      {
        ...marquee,
        colors: [
          { key: 'r', color: 5, behavior: 0 },
          { key: 'r', color: 3, behavior: 0 },
        ],
      },
      'colors',
    ],
    ['an unknown frame character', { ...marquee, frames: [['rx']] }, 'frames'],
    ['no frames', { ...marquee, frames: [] }, 'frames'],
    ['an empty name', { ...marquee, name: '' }, 'name'],
    ['an overlong name', { ...marquee, name: 'x'.repeat(65) }, 'name'],
  ])('GIVEN %s WHEN validated THEN invalid on %s', async (_case, animation, property) => {
    await expect(errorsFor(animation)).resolves.toContain(`"property":"${property}"`);
  });

  it('GIVEN two animations named "A" WHEN validated THEN the list is invalid', async () => {
    const list = plainToInstance(AnimationList, {
      animations: [
        { ...marquee, name: 'A' },
        { ...marquee, name: 'A' },
      ],
    });

    await expect(validate(list).then(errors => JSON.stringify(errors))).resolves.toContain('uniqueMidiAnimationNames');
  });
});
