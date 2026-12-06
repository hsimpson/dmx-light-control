import { RgbMatrixPatternKind, RgbMatrixProperties } from '@/projects/project-function';
import { ALTERNATE_STEP_COUNT, alternateFrame } from './alternate-pattern';
import { gradientFrame, gradientStepCount } from './gradient-pattern';
import { hexToRgb, Rgb } from './rgb';

export type RgbMatrixLook = Pick<
  RgbMatrixProperties,
  'width' | 'height' | 'pattern' | 'alternate' | 'gradient' | 'colors'
>;

/** Every step of the matrix pattern, each a row-major list of cell colours. */
export function rgbMatrixFrames(look: RgbMatrixLook): Rgb[][] {
  const { width, height } = look;
  switch (look.pattern) {
    case RgbMatrixPatternKind.Alternate: {
      const colors: [Rgb, Rgb] = [hexToRgb(look.colors[0]), hexToRgb(look.colors[1])];
      return Array.from({ length: ALTERNATE_STEP_COUNT }, (_, step) =>
        alternateFrame(width, height, step, look.alternate, colors),
      );
    }
    case RgbMatrixPatternKind.Gradient:
      return Array.from({ length: gradientStepCount(look.gradient) }, (_, step) =>
        gradientFrame(width, height, step, look.gradient),
      );
  }
}
