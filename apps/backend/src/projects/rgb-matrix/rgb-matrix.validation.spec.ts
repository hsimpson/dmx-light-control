import {
  AlternateAlign,
  AlternateOrientation,
  GradientOrientation,
  GradientPreset,
  ProjectFunctionType,
  RgbMatrixPatternKind,
  RgbMatrixProperties,
  SequenceDirection,
  SequenceRunOrder,
} from '@/projects/project-function';
import { buildProjectFunctionProperties } from '@/projects/project-function.validation';
import { describe, expect, it } from 'vitest';
import { assertRgbMatrixLook, assertRgbMatrixProperties } from './rgb-matrix.validation';

const FIXTURE_A = '0b9a7c55-3f3e-4f8e-9d43-2f6f0c1a2b3c';
const FIXTURE_B = '5d1e2f3a-4b5c-4d6e-8f70-112233445566';

function matrix(overrides: Partial<RgbMatrixProperties> = {}): RgbMatrixProperties {
  return {
    width: 2,
    height: 2,
    cells: [FIXTURE_A, null, FIXTURE_B, null],
    pattern: RgbMatrixPatternKind.Alternate,
    alternate: { orientation: AlternateOrientation.Horizontal, align: AlternateAlign.Start, blockSize: 1, offset: 0 },
    gradient: { preset: GradientPreset.Rainbow, size: 5, orientation: GradientOrientation.Horizontal },
    colors: ['#ff0000', '#0000FF'],
    fadeIn: 0,
    hold: 500,
    fadeOut: 0,
    direction: SequenceDirection.Forward,
    runOrder: SequenceRunOrder.Loop,
    ...overrides,
  };
}

describe('assertRgbMatrixProperties', () => {
  it('GIVEN a valid matrix with an empty cell WHEN validated THEN it passes', () => {
    expect(() => {
      assertRgbMatrixProperties(matrix());
    }).not.toThrow();
  });

  it.each<[string, Partial<RgbMatrixProperties>, RegExp]>([
    ['width 0', { width: 0, cells: [] }, /width/],
    ['width 33', { width: 33, height: 1, cells: Array.from({ length: 33 }, () => null) }, /width/],
    ['more than 512 cells', { width: 17, height: 31, cells: Array.from({ length: 527 }, () => null) }, /512 cells/],
    ['cell count mismatch', { cells: [null] }, /cells/],
    ['cell that is no fixture id', { cells: ['nope', null, null, null] }, /public IDs/],
    ['duplicate fixture', { cells: [FIXTURE_A, FIXTURE_A, null, null] }, /more than once/],
    ['colour name', { colors: ['red', '#0000ff'] }, /#rrggbb/],
    ['block size 0', { alternate: { ...matrix().alternate, blockSize: 0 } }, /blockSize/],
    ['offset 32', { alternate: { ...matrix().alternate, offset: 32 } }, /offset/],
    ['gradient size 41', { gradient: { ...matrix().gradient, size: 41 } }, /size/],
    ['negative hold', { hold: -1 }, /hold/],
    ['stop fade over a minute', { stopFadeOut: 60_001 }, /stopFadeOut/],
  ])('GIVEN %s WHEN validated THEN it is rejected', (_, overrides, message) => {
    expect(() => {
      assertRgbMatrixProperties(matrix(overrides));
    }).toThrow(message);
  });
});

describe('assertRgbMatrixLook', () => {
  it('GIVEN three colours WHEN validated THEN it is rejected', () => {
    expect(() => {
      assertRgbMatrixLook({ ...matrix(), colors: ['#ff0000', '#00ff00', '#0000ff'] });
    }).toThrow(/two #rrggbb/);
  });
});

describe('buildProjectFunctionProperties for an RGB matrix', () => {
  it('GIVEN a matrix WHEN built THEN colours are stored lower case and the stop fade only when set', () => {
    const built = buildProjectFunctionProperties(ProjectFunctionType.RgbMatrix, { rgbMatrix: matrix() });
    expect(built).toEqual({
      type: ProjectFunctionType.RgbMatrix,
      rgbMatrix: { ...matrix(), colors: ['#ff0000', '#0000ff'] },
    });
  });

  it('GIVEN the wrong properties for the type WHEN built THEN it is rejected', () => {
    expect(() => buildProjectFunctionProperties(ProjectFunctionType.RgbMatrix, { sequence: undefined })).toThrow(
      /requires RGB matrix properties/,
    );
    expect(() => buildProjectFunctionProperties(ProjectFunctionType.Sequence, { rgbMatrix: matrix() })).toThrow(
      /requires sequence properties/,
    );
  });
});
