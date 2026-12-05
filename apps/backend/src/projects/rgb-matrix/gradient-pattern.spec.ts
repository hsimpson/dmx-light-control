import { GradientOrientation, GradientPreset, GradientSettings } from '@/projects/project-function';
import { describe, expect, it } from 'vitest';
import { gradientFrame, gradientStepCount } from './gradient-pattern';
import { rgbToHex } from './rgb';

function settings(overrides: Partial<GradientSettings> = {}): GradientSettings {
  return { preset: GradientPreset.Rainbow, size: 5, orientation: GradientOrientation.Horizontal, ...overrides };
}

function hexFrame(width: number, height: number, step: number, gradient: GradientSettings): string[] {
  return gradientFrame(width, height, step, gradient).map(rgbToHex);
}

describe('gradient pattern', () => {
  it('GIVEN a preset WHEN counting steps THEN it is stops times size', () => {
    expect(gradientStepCount(settings())).toBe(15);
    expect(gradientStepCount(settings({ preset: GradientPreset.Sunset, size: 1 }))).toBe(2);
  });

  it('GIVEN sunset size 2 WHEN rendering horizontally THEN blends close the loop and scroll by one per step', () => {
    const sunset = settings({ preset: GradientPreset.Sunset, size: 2 });
    expect(hexFrame(4, 1, 0, sunset)).toEqual(['#ffff00', '#ff8000', '#ff0000', '#ff8000']);
    expect(hexFrame(4, 1, 1, sunset)).toEqual(['#ff8000', '#ff0000', '#ff8000', '#ffff00']);
  });

  it('GIVEN vertical orientation WHEN rendering THEN each row shares one colour', () => {
    const frame = hexFrame(2, 2, 0, settings({ size: 1, orientation: GradientOrientation.Vertical }));
    expect(frame).toEqual(['#ff0000', '#ff0000', '#00ff00', '#00ff00']);
  });

  it('GIVEN radial orientation WHEN rendering 3x3 THEN distance from the centre picks the colour', () => {
    const frame = hexFrame(3, 3, 0, settings({ size: 1, orientation: GradientOrientation.Radial }));
    expect(frame[4]).toBe('#ff0000');
    expect(frame.filter((_, index) => index !== 4)).toEqual(Array.from({ length: 8 }, () => '#00ff00'));
  });

  it('GIVEN every preset WHEN rendering THEN the first cell is its first stop', () => {
    const firstStops: [GradientPreset, string][] = [
      [GradientPreset.Rainbow, '#ff0000'],
      [GradientPreset.Sunset, '#ffff00'],
      [GradientPreset.Abstract, '#5571ff'],
      [GradientPreset.Ocean, '#003ab9'],
    ];
    for (const [preset, hex] of firstStops) {
      expect(hexFrame(1, 1, 0, settings({ preset }))).toEqual([hex]);
    }
  });
});
