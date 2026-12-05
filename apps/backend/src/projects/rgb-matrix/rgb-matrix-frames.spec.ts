import {
  AlternateAlign,
  AlternateOrientation,
  GradientOrientation,
  GradientPreset,
  RgbMatrixPatternKind,
} from '@/projects/project-function';
import { describe, expect, it } from 'vitest';
import { hexToRgb, rgbToHex } from './rgb';
import { RgbMatrixLook, rgbMatrixFrames } from './rgb-matrix-frames';

function look(pattern: RgbMatrixPatternKind): RgbMatrixLook {
  return {
    width: 3,
    height: 2,
    pattern,
    alternate: { orientation: AlternateOrientation.Horizontal, align: AlternateAlign.Start, blockSize: 1, offset: 0 },
    gradient: { preset: GradientPreset.Ocean, size: 3, orientation: GradientOrientation.Horizontal },
    colors: ['#ff0000', '#0000ff'],
  };
}

describe('rgbMatrixFrames', () => {
  it('GIVEN alternate WHEN rendering all steps THEN two frames use the matrix colours', () => {
    const frames = rgbMatrixFrames(look(RgbMatrixPatternKind.Alternate));
    expect(frames).toHaveLength(2);
    expect(frames[0]?.map(rgbToHex)).toEqual(['#ff0000', '#0000ff', '#ff0000', '#ff0000', '#0000ff', '#ff0000']);
  });

  it('GIVEN gradient WHEN rendering all steps THEN there is one frame per step, each covering the grid', () => {
    const frames = rgbMatrixFrames(look(RgbMatrixPatternKind.Gradient));
    expect(frames).toHaveLength(6);
    expect(frames.every(frame => frame.length === 6)).toBe(true);
  });
});

describe('rgb hex conversion', () => {
  it('GIVEN mixed-case hex WHEN converting both ways THEN values round-trip in lower case', () => {
    expect(hexToRgb('#0a0B0c')).toEqual([10, 11, 12]);
    expect(rgbToHex([10, 11, 12])).toBe('#0a0b0c');
  });
});
