import { RgbMatrixProperties } from '@/projects/project-function';
import { ProjectFunctionPropertiesException } from '@/projects/project.exceptions';
import { isUUID } from 'class-validator';
import { RgbMatrixLook } from './rgb-matrix-frames';

export const RGB_MATRIX_MAX_SIDE = 32;
export const RGB_MATRIX_MAX_CELLS = 512;
export const RGB_MATRIX_MAX_BLOCK_SIZE = 32;
export const RGB_MATRIX_MAX_OFFSET = 31;
export const RGB_MATRIX_MAX_GRADIENT_SIZE = 40;
export const RGB_MATRIX_MAX_STOP_FADE_OUT_MS = 60_000;
const HEX_COLOR = /^#[0-9a-f]{6}$/i;

function assertIntInRange(value: number, min: number, max: number, field: string): void {
  if (!Number.isInteger(value) || value < min || value > max) {
    throw new ProjectFunctionPropertiesException(`RGB matrix ${field} must be an integer from ${min} to ${max}.`);
  }
}

function assertCells(matrix: RgbMatrixProperties): void {
  if (!Array.isArray(matrix.cells) || matrix.cells.length !== matrix.width * matrix.height) {
    throw new ProjectFunctionPropertiesException('RGB matrix cells must hold exactly width times height entries.');
  }
  const fixtures = matrix.cells.filter(cell => cell !== null);
  if (!fixtures.every(cell => isUUID(cell))) {
    throw new ProjectFunctionPropertiesException('RGB matrix cells must be fixture public IDs or empty.');
  }
  if (new Set(fixtures).size !== fixtures.length) {
    throw new ProjectFunctionPropertiesException('RGB matrix cells must not use a fixture more than once.');
  }
}

/** Checks what the pattern needs to render: grid size, colours and pattern settings. */
export function assertRgbMatrixLook(look: Omit<RgbMatrixLook, 'colors'> & { colors: readonly string[] }): void {
  assertIntInRange(look.width, 1, RGB_MATRIX_MAX_SIDE, 'width');
  assertIntInRange(look.height, 1, RGB_MATRIX_MAX_SIDE, 'height');
  if (look.width * look.height > RGB_MATRIX_MAX_CELLS) {
    throw new ProjectFunctionPropertiesException(`RGB matrix can have at most ${RGB_MATRIX_MAX_CELLS} cells.`);
  }
  if (look.colors.length !== 2 || !look.colors.every(color => HEX_COLOR.test(color))) {
    throw new ProjectFunctionPropertiesException('RGB matrix colors must be two #rrggbb values.');
  }
  assertIntInRange(look.alternate.blockSize, 1, RGB_MATRIX_MAX_BLOCK_SIZE, 'blockSize');
  assertIntInRange(look.alternate.offset, 0, RGB_MATRIX_MAX_OFFSET, 'offset');
  assertIntInRange(look.gradient.size, 1, RGB_MATRIX_MAX_GRADIENT_SIZE, 'size');
}

function assertTiming(matrix: RgbMatrixProperties): void {
  for (const field of ['fadeIn', 'hold', 'fadeOut'] as const) {
    assertIntInRange(matrix[field], 0, Number.MAX_SAFE_INTEGER, field);
  }
  assertIntInRange(matrix.stopFadeOut ?? 0, 0, RGB_MATRIX_MAX_STOP_FADE_OUT_MS, 'stopFadeOut');
}

export function assertRgbMatrixProperties(matrix: RgbMatrixProperties): void {
  assertRgbMatrixLook(matrix);
  assertCells(matrix);
  assertTiming(matrix);
}

/** A validated copy holding only known fields, colours in lower case and the stop fade only when set. */
export function normalizeRgbMatrixProperties(matrix: RgbMatrixProperties): RgbMatrixProperties {
  assertRgbMatrixProperties(matrix);
  const { alternate, gradient } = matrix;
  return {
    width: matrix.width,
    height: matrix.height,
    cells: [...matrix.cells],
    pattern: matrix.pattern,
    alternate: {
      orientation: alternate.orientation,
      align: alternate.align,
      blockSize: alternate.blockSize,
      offset: alternate.offset,
    },
    gradient: { preset: gradient.preset, size: gradient.size, orientation: gradient.orientation },
    colors: [matrix.colors[0].toLowerCase(), matrix.colors[1].toLowerCase()],
    fadeIn: matrix.fadeIn,
    hold: matrix.hold,
    fadeOut: matrix.fadeOut,
    direction: matrix.direction,
    runOrder: matrix.runOrder,
    ...(matrix.stopFadeOut ? { stopFadeOut: matrix.stopFadeOut } : {}),
  };
}
