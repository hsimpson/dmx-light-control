import { AlternateAlign, AlternateOrientation, AlternateSettings } from '@/projects/project-function';
import { Rgb } from './rgb';

export const ALTERNATE_STEP_COUNT = 2;

function position(index: number, length: number, align: AlternateAlign): number {
  return align === AlternateAlign.Center ? Math.min(index, length - 1 - index) : index;
}

function blockIndex(x: number, y: number, width: number, height: number, settings: AlternateSettings): number {
  const block = (index: number, length: number) =>
    Math.floor((position(index, length, settings.align) + settings.offset) / settings.blockSize);
  switch (settings.orientation) {
    case AlternateOrientation.Horizontal:
      return block(x, width);
    case AlternateOrientation.Vertical:
      return block(y, height);
    case AlternateOrientation.Checker:
      return block(x, width) + block(y, height);
  }
}

/** Row-major colours of one step: blocks alternate between the two colours, which swap every step. */
export function alternateFrame(
  width: number,
  height: number,
  step: number,
  settings: AlternateSettings,
  colors: readonly [Rgb, Rgb],
): Rgb[] {
  return Array.from({ length: width * height }, (_, cell) => {
    const block = blockIndex(cell % width, Math.floor(cell / width), width, height, settings);
    return (block + step) % 2 === 0 ? colors[0] : colors[1];
  });
}
