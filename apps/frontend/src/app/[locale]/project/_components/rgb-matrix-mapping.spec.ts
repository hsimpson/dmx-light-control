import {
  AlternateAlign,
  AlternateOrientation,
  FixtureChannelPreset,
  GradientOrientation,
  GradientPreset,
  ProjectFunctionType,
  RgbMatrixPatternKind,
  SequenceDirection,
  SequenceRunOrder,
} from '@/shared/types/graphql/graphql';
import { describe, expect, it } from 'vitest';
import {
  draftToRgbMatrixInput,
  fillCellsInPatchOrder,
  functionToRgbMatrixDraft,
  matrixFixtures,
  newRgbMatrixDraft,
  resizeGrid,
} from './rgb-matrix-mapping';
import type { SequenceFixtureChannel } from './sequence-steps';

const rgbChannels = [
  { channelNumber: 1, name: 'Red', preset: FixtureChannelPreset.IntensityRed },
  { channelNumber: 2, name: 'Green', preset: FixtureChannelPreset.IntensityGreen },
  { channelNumber: 3, name: 'Blue', preset: FixtureChannelPreset.IntensityBlue },
];

const fixture = (publicId: string, startAddress: number, channels = rgbChannels): SequenceFixtureChannel => ({
  publicId,
  startAddress,
  name: `Par ${publicId}`,
  channels,
});

describe('rgb matrix mapping', () => {
  it('GIVEN a new draft THEN it is a 4x1 alternate red/blue loop with empty cells', () => {
    expect(newRgbMatrixDraft()).toMatchObject({
      name: '',
      width: 4,
      height: 1,
      cells: [null, null, null, null],
      pattern: RgbMatrixPatternKind.Alternate,
      colors: ['#ff0000', '#0000ff'],
      hold: 500,
      direction: SequenceDirection.Forward,
      runOrder: SequenceRunOrder.Loop,
      stopFadeOut: 0,
    });
  });

  it('GIVEN a stored matrix with typenames WHEN mapped to a draft and back THEN only input fields remain', () => {
    const row = {
      __typename: 'ProjectFunctionDto',
      publicId: 'fn-1',
      name: 'Wall',
      type: ProjectFunctionType.RgbMatrix,
      sequence: null,
      rgbMatrix: {
        __typename: 'RgbMatrixPropertiesDto',
        width: 2,
        height: 1,
        cells: ['a', null],
        pattern: RgbMatrixPatternKind.Gradient,
        alternate: {
          __typename: 'AlternateSettingsDto',
          orientation: AlternateOrientation.Checker,
          align: AlternateAlign.Center,
          blockSize: 2,
          offset: 1,
        },
        gradient: {
          __typename: 'GradientSettingsDto',
          preset: GradientPreset.Ocean,
          size: 3,
          orientation: GradientOrientation.Radial,
        },
        colors: ['#112233', '#445566'],
        fadeIn: 10,
        hold: 20,
        direction: SequenceDirection.Backward,
        runOrder: SequenceRunOrder.PingPong,
        stopFadeOut: null,
      },
    };

    const draft = functionToRgbMatrixDraft(row, [fixture('a', 1)]);
    expect(draft.name).toBe('Wall');
    expect(draft.stopFadeOut).toBe(0);
    expect(draftToRgbMatrixInput(draft)).not.toHaveProperty('fadeOut');
    expect(draftToRgbMatrixInput(draft)).toEqual({
      width: 2,
      height: 1,
      cells: ['a', null],
      pattern: RgbMatrixPatternKind.Gradient,
      alternate: { orientation: AlternateOrientation.Checker, align: AlternateAlign.Center, blockSize: 2, offset: 1 },
      gradient: { preset: GradientPreset.Ocean, size: 3, orientation: GradientOrientation.Radial },
      colors: ['#112233', '#445566'],
      fadeIn: 10,
      hold: 20,
      direction: SequenceDirection.Backward,
      runOrder: SequenceRunOrder.PingPong,
      stopFadeOut: 0,
    });
  });

  it('GIVEN a stored cell whose fixture is gone or not RGB WHEN loaded THEN the cell is empty', () => {
    const row = {
      publicId: 'fn-1',
      name: 'Wall',
      type: ProjectFunctionType.RgbMatrix,
      sequence: null,
      rgbMatrix: {
        ...draftToRgbMatrixInput(newRgbMatrixDraft()),
        cells: ['a', 'gone', 'dimmer', null],
        stopFadeOut: null,
      },
    };
    const dimmerOnly = fixture('dimmer', 9, [
      { channelNumber: 1, name: 'Red', preset: FixtureChannelPreset.IntensityRed },
    ]);

    expect(functionToRgbMatrixDraft(row, [fixture('a', 1), dimmerOnly]).cells).toEqual(['a', null, null, null]);
  });

  it('GIVEN a grid WHEN resized THEN cells keep their column and row and new cells are empty', () => {
    const draft = { ...newRgbMatrixDraft(), width: 2, height: 2, cells: ['a', 'b', 'c', 'd'] };

    expect(resizeGrid(draft, 3, 1).cells).toEqual(['a', 'b', null]);
    expect(resizeGrid(draft, 1, 3).cells).toEqual(['a', 'c', null]);
  });

  it('GIVEN fixtures WHEN listing matrix fixtures THEN only full RGB fixtures in address order remain', () => {
    const fixtures = [
      fixture('late', 20),
      fixture('dimmer', 1, [{ channelNumber: 1, name: 'Red', preset: FixtureChannelPreset.IntensityRed }]),
      fixture('early', 5),
    ];

    expect(matrixFixtures(fixtures).map(entry => entry.publicId)).toEqual(['early', 'late']);
  });

  it('GIVEN a fixture with several red, green and blue channels WHEN listing matrix fixtures THEN it is left out', () => {
    const bar = fixture('bar', 1, [
      ...rgbChannels,
      ...rgbChannels.map(channel => ({ ...channel, channelNumber: channel.channelNumber + 3 })),
    ]);

    expect(matrixFixtures([bar, fixture('par', 10)]).map(entry => entry.publicId)).toEqual(['par']);
  });

  it('GIVEN more cells than fixtures WHEN filled in patch order THEN the rest stays empty, extra fixtures are left out', () => {
    expect(fillCellsInPatchOrder(newRgbMatrixDraft(), [fixture('a', 1), fixture('b', 4)]).cells).toEqual([
      'a',
      'b',
      null,
      null,
    ]);
    const small = { ...newRgbMatrixDraft(), width: 1, cells: [null] };
    expect(fillCellsInPatchOrder(small, [fixture('a', 1), fixture('b', 4)]).cells).toEqual(['a']);
  });
});
