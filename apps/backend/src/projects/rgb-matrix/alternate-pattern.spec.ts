import { AlternateAlign, AlternateOrientation, AlternateSettings } from '@/projects/project-function';
import { describe, expect, it } from 'vitest';
import { alternateFrame } from './alternate-pattern';
import { Rgb } from './rgb';

const c0: Rgb = [255, 0, 0];
const c1: Rgb = [0, 0, 255];

function settings(overrides: Partial<AlternateSettings> = {}): AlternateSettings {
  return {
    orientation: AlternateOrientation.Horizontal,
    align: AlternateAlign.Start,
    blockSize: 1,
    offset: 0,
    ...overrides,
  };
}

describe('alternateFrame', () => {
  it('GIVEN horizontal blocks of 1 WHEN stepping THEN columns alternate and swap each step', () => {
    expect(alternateFrame(4, 1, 0, settings(), [c0, c1])).toEqual([c0, c1, c0, c1]);
    expect(alternateFrame(4, 1, 1, settings(), [c0, c1])).toEqual([c1, c0, c1, c0]);
  });

  it('GIVEN vertical blocks of 2 shifted by 1 WHEN rendering THEN rows follow the shifted blocks', () => {
    const frame = alternateFrame(
      1,
      4,
      0,
      settings({ orientation: AlternateOrientation.Vertical, blockSize: 2, offset: 1 }),
      [c0, c1],
    );
    expect(frame).toEqual([c0, c1, c1, c0]);
  });

  it('GIVEN checker orientation WHEN rendering 2x2 THEN diagonal cells match', () => {
    const frame = alternateFrame(2, 2, 0, settings({ orientation: AlternateOrientation.Checker }), [c0, c1]);
    expect(frame).toEqual([c0, c1, c1, c0]);
  });

  it('GIVEN center align WHEN rendering an odd width THEN the pattern mirrors from the middle', () => {
    expect(alternateFrame(5, 1, 0, settings({ align: AlternateAlign.Center }), [c0, c1])).toEqual([c0, c1, c0, c1, c0]);
    expect(alternateFrame(4, 1, 0, settings({ align: AlternateAlign.Center }), [c0, c1])).toEqual([c0, c1, c1, c0]);
  });

  it('GIVEN a 1x1 grid WHEN centered THEN it renders the first colour', () => {
    expect(alternateFrame(1, 1, 0, settings({ align: AlternateAlign.Center }), [c0, c1])).toEqual([c0]);
  });
});
