import {
  AlternateAlign,
  AlternateOrientation,
  GradientOrientation,
  GradientPreset,
  RgbMatrixPatternKind,
  RgbMatrixProperties,
  SequenceDirection,
  SequenceRunOrder,
} from '@/projects/project-function';
import { describe, expect, it } from 'vitest';
import { expandRgbMatrix, MatrixFixture } from './rgb-matrix-expander';

const PAR_A = '0b9a7c55-3f3e-4f8e-9d43-2f6f0c1a2b3c';
const PAR_B = '5d1e2f3a-4b5c-4d6e-8f70-112233445566';
const GONE = '9e8d7c6b-5a49-4382-9716-151413121110';

function fixture(publicId: string, startAddress: number, presets: string[]): MatrixFixture {
  return {
    publicId,
    startAddress,
    fixtureChannelMode: {
      fixtureChannelAssignments: presets.map((preset, index) => ({
        channelNumber: index + 1,
        fixtureChannelDefinition: { preset },
      })),
    },
  };
}

function matrix(cells: (string | null)[], overrides: Partial<RgbMatrixProperties> = {}): RgbMatrixProperties {
  return {
    width: cells.length,
    height: 1,
    cells,
    pattern: RgbMatrixPatternKind.Alternate,
    alternate: { orientation: AlternateOrientation.Horizontal, align: AlternateAlign.Start, blockSize: 1, offset: 0 },
    gradient: { preset: GradientPreset.Rainbow, size: 5, orientation: GradientOrientation.Horizontal },
    colors: ['#ff0000', '#0000ff'],
    fadeIn: 100,
    hold: 400,
    fadeOut: 50,
    direction: SequenceDirection.Backward,
    runOrder: SequenceRunOrder.PingPong,
    stopFadeOut: 300,
    ...overrides,
  };
}

function valuesOf(step: { dmxValues: { channel: number; value: number }[] } | undefined): Record<number, number> {
  return Object.fromEntries((step?.dmxValues ?? []).map(entry => [entry.channel, entry.value]));
}

describe('expandRgbMatrix', () => {
  const rgbPar = fixture(PAR_A, 1, ['IntensityRed', 'IntensityGreen', 'IntensityBlue']);
  const dimmedPar = fixture(PAR_B, 10, ['IntensityDimmer', 'IntensityRed', 'IntensityGreen', 'IntensityBlue']);

  it('GIVEN two RGB fixtures WHEN expanded THEN each step writes their colour channels and full dimmer', () => {
    const sequence = expandRgbMatrix(matrix([PAR_A, PAR_B]), [rgbPar, dimmedPar]);

    expect(sequence.steps).toHaveLength(2);
    expect(valuesOf(sequence.steps[0])).toEqual({ 1: 255, 2: 0, 3: 0, 10: 255, 11: 0, 12: 0, 13: 255 });
    expect(valuesOf(sequence.steps[1])).toEqual({ 1: 0, 2: 0, 3: 255, 10: 255, 11: 255, 12: 0, 13: 0 });
  });

  it('GIVEN matrix timing and order WHEN expanded THEN every step and the sequence carry them', () => {
    const sequence = expandRgbMatrix(matrix([PAR_A]), [rgbPar]);

    expect(sequence).toMatchObject({
      direction: SequenceDirection.Backward,
      runOrder: SequenceRunOrder.PingPong,
      stopFadeOut: 300,
    });
    expect(sequence.steps.every(step => step.fadeIn === 100 && step.hold === 400 && step.fadeOut === 50)).toBe(true);
  });

  it('GIVEN empty, deleted and colourless cells WHEN expanded THEN they write nothing', () => {
    const dimmerOnly = fixture(PAR_B, 20, ['IntensityDimmer', 'IntensityRed', 'IntensityGreen']);
    const sequence = expandRgbMatrix(matrix([null, GONE, PAR_B, PAR_A]), [dimmerOnly, rgbPar]);

    expect(Object.keys(valuesOf(sequence.steps[0]))).toEqual(['1', '2', '3']);
  });

  it('GIVEN a gradient WHEN expanded THEN there is one step per gradient blend', () => {
    const sequence = expandRgbMatrix(matrix([PAR_A], { pattern: RgbMatrixPatternKind.Gradient }), [rgbPar]);

    expect(sequence.steps).toHaveLength(15);
  });
});
