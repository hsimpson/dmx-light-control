import {
  AlternateAlign,
  AlternateOrientation,
  FixtureChannelPreset,
  GradientOrientation,
  GradientPreset,
  RgbMatrixPatternKind,
  type RgbMatrixLookInput,
  type RgbMatrixPropertiesInput,
  SequenceDirection,
  SequenceRunOrder,
} from '@/shared/types/graphql/graphql';
import type { ProjectFunctionRow } from './project-function-mapping';
import type { SequenceFixtureChannel } from './sequence-steps';

/** `functions/new?type=rgbMatrix` opens the RGB matrix editor instead of the sequence editor. */
export const RGB_MATRIX_TYPE_PARAM = 'rgbMatrix';

/** Same limits as the backend's RGB matrix validation. */
export const RGB_MATRIX_MAX_SIDE = 32;
export const RGB_MATRIX_MAX_CELLS = 512;

export type RgbMatrixDraft = Omit<RgbMatrixPropertiesInput, 'cells' | 'stopFadeOut'> & {
  name: string;
  cells: (string | null)[];
  stopFadeOut: number;
};

const RGB_PRESETS: readonly (FixtureChannelPreset | undefined)[] = [
  FixtureChannelPreset.IntensityRed,
  FixtureChannelPreset.IntensityGreen,
  FixtureChannelPreset.IntensityBlue,
];

export const newRgbMatrixDraft = (): RgbMatrixDraft => ({
  name: '',
  width: 4,
  height: 1,
  cells: [null, null, null, null],
  pattern: RgbMatrixPatternKind.Alternate,
  alternate: { orientation: AlternateOrientation.Horizontal, align: AlternateAlign.Start, blockSize: 1, offset: 0 },
  gradient: { preset: GradientPreset.Rainbow, size: 5, orientation: GradientOrientation.Horizontal },
  colors: ['#ff0000', '#0000ff'],
  fadeIn: 0,
  hold: 500,
  fadeOut: 0,
  direction: SequenceDirection.Forward,
  runOrder: SequenceRunOrder.Loop,
  stopFadeOut: 0,
});

/**
 * Copies field by field: query results carry `__typename`, which a mutation input must not send back. Cells whose
 * fixture is no longer patched or no longer a single RGB head load empty, so the editor can show and clear them.
 */
export const functionToRgbMatrixDraft = (
  fn: ProjectFunctionRow,
  fixtures: SequenceFixtureChannel[],
): RgbMatrixDraft => {
  const matrix = fn.rgbMatrix;
  if (!matrix) {
    return { ...newRgbMatrixDraft(), name: fn.name };
  }
  const { alternate, gradient } = matrix;
  const known = new Set(matrixFixtures(fixtures).map(fixture => fixture.publicId));
  return {
    name: fn.name,
    width: matrix.width,
    height: matrix.height,
    cells: matrix.cells.map(cell => (cell && known.has(cell) ? cell : null)),
    pattern: matrix.pattern,
    alternate: {
      orientation: alternate.orientation,
      align: alternate.align,
      blockSize: alternate.blockSize,
      offset: alternate.offset,
    },
    gradient: { preset: gradient.preset, size: gradient.size, orientation: gradient.orientation },
    colors: [...matrix.colors],
    fadeIn: matrix.fadeIn,
    hold: matrix.hold,
    fadeOut: matrix.fadeOut,
    direction: matrix.direction,
    runOrder: matrix.runOrder,
    stopFadeOut: matrix.stopFadeOut ?? 0,
  };
};

export const draftToRgbMatrixLook = (draft: RgbMatrixDraft): RgbMatrixLookInput => ({
  width: draft.width,
  height: draft.height,
  pattern: draft.pattern,
  alternate: draft.alternate,
  gradient: draft.gradient,
  colors: draft.colors,
});

export const draftToRgbMatrixInput = (draft: RgbMatrixDraft): RgbMatrixPropertiesInput => ({
  ...draftToRgbMatrixLook(draft),
  cells: draft.cells,
  fadeIn: draft.fadeIn,
  hold: draft.hold,
  fadeOut: draft.fadeOut,
  direction: draft.direction,
  runOrder: draft.runOrder,
  stopFadeOut: draft.stopFadeOut,
});

/** Keeps every cell that still fits at its column and row; new cells start empty. */
export const resizeGrid = (draft: RgbMatrixDraft, width: number, height: number): RgbMatrixDraft => ({
  ...draft,
  width,
  height,
  cells: Array.from({ length: width * height }, (_, index) => {
    const x = index % width;
    const y = Math.floor(index / width);
    return x < draft.width && y < draft.height ? (draft.cells[y * draft.width + x] ?? null) : null;
  }),
});

/**
 * Fixtures a cell can hold: exactly one red, green and blue channel each, in patch order. Multi-segment fixtures
 * (several of each) are left out because a cell drives only one head.
 */
export const matrixFixtures = (fixtures: SequenceFixtureChannel[]): SequenceFixtureChannel[] =>
  fixtures
    .filter(fixture =>
      RGB_PRESETS.every(preset => fixture.channels.filter(channel => channel.preset === preset).length === 1),
    )
    .sort((left, right) => left.startAddress - right.startAddress);

export const fillCellsInPatchOrder = (draft: RgbMatrixDraft, fixtures: SequenceFixtureChannel[]): RgbMatrixDraft => ({
  ...draft,
  cells: Array.from({ length: draft.width * draft.height }, (_, index) => fixtures[index]?.publicId ?? null),
});
