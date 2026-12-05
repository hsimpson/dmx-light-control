import { GradientOrientation, GradientPreset, GradientSettings } from '@/projects/project-function';
import { hexToRgb, Rgb } from './rgb';

const PRESET_STOPS: Record<GradientPreset, readonly string[]> = {
  [GradientPreset.Rainbow]: ['#ff0000', '#00ff00', '#0000ff'],
  [GradientPreset.Sunset]: ['#ffff00', '#ff0000'],
  [GradientPreset.Abstract]: ['#5571ff', '#00ffff', '#ff00ff', '#ffff00'],
  [GradientPreset.Ocean]: ['#003ab9', '#02eaff'],
};

const BLACK: Rgb = [0, 0, 0];

function blend(from: Rgb, to: Rgb, ratio: number): Rgb {
  const mix = (start: number, end: number) => Math.round(start + (end - start) * ratio);
  return [mix(from[0], to[0]), mix(from[1], to[1]), mix(from[2], to[2])];
}

/** The preset's stops as a closed loop, each segment split into `size` blends, so scrolling wraps seamlessly. */
function palette(settings: GradientSettings): Rgb[] {
  const stops = PRESET_STOPS[settings.preset].map(hexToRgb);
  return stops.flatMap((from, index) => {
    const to = stops[(index + 1) % stops.length] ?? from;
    return Array.from({ length: settings.size }, (_, k) => blend(from, to, k / settings.size));
  });
}

export function gradientStepCount(settings: GradientSettings): number {
  return PRESET_STOPS[settings.preset].length * settings.size;
}

function position(x: number, y: number, width: number, height: number, orientation: GradientOrientation): number {
  switch (orientation) {
    case GradientOrientation.Horizontal:
      return x;
    case GradientOrientation.Vertical:
      return y;
    case GradientOrientation.Radial:
      return Math.round(Math.hypot(x - (width - 1) / 2, y - (height - 1) / 2));
  }
}

/** Row-major colours of one step: each cell's position plus the step picks a blend, so the gradient scrolls. */
export function gradientFrame(width: number, height: number, step: number, settings: GradientSettings): Rgb[] {
  const colors = palette(settings);
  return Array.from({ length: width * height }, (_, cell) => {
    const pos = position(cell % width, Math.floor(cell / width), width, height, settings.orientation);
    return colors[(pos + step) % colors.length] ?? BLACK;
  });
}
