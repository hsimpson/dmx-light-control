'use client';

import { useTranslation } from '@/lib/i18n/use-translation';
import {
  AlternateAlign,
  AlternateOrientation,
  GradientOrientation,
  GradientPreset,
  RgbMatrixPatternKind,
} from '@/shared/types/graphql/graphql';
import { ColorInput, Group, NumberInput, SegmentedControl, Select } from '@mantine/core';
import type { RgbMatrixDraft } from './rgb-matrix-mapping';

/** Same limits as the backend's RGB matrix validation. */
const MAX_BLOCK_SIZE = 32;
const MAX_OFFSET = 31;
const MAX_GRADIENT_SIZE = 40;

type RgbMatrixPatternSettingsProperties = {
  draft: RgbMatrixDraft;
  onChange: (patch: Partial<RgbMatrixDraft>) => void;
};

const clampedInt = (value: number | string, min: number, max: number, fallback: number) =>
  typeof value === 'number' ? Math.min(Math.max(Math.trunc(value), min), max) : fallback;

/** Picks a value from `options` so a Select's string never leaves the enum. */
const pick = <T extends string>(options: readonly T[], value: string | null): T | undefined =>
  options.find(option => option === value);

const RgbMatrixPatternSettings = ({ draft, onChange }: RgbMatrixPatternSettingsProperties) => {
  const { t } = useTranslation();
  const { alternate, gradient } = draft;
  const setAlternate = (patch: Partial<RgbMatrixDraft['alternate']>) => {
    onChange({ alternate: { ...alternate, ...patch } });
  };
  const setGradient = (patch: Partial<RgbMatrixDraft['gradient']>) => {
    onChange({ gradient: { ...gradient, ...patch } });
  };
  const orientationLabels = {
    [AlternateOrientation.Horizontal]: t({ id: 'RgbMatrix.orientation.horizontal', defaultMessage: 'Horizontal' }),
    [AlternateOrientation.Vertical]: t({ id: 'RgbMatrix.orientation.vertical', defaultMessage: 'Vertical' }),
    [AlternateOrientation.Checker]: t({ id: 'RgbMatrix.orientation.checker', defaultMessage: 'Checkerboard' }),
    [GradientOrientation.Radial]: t({ id: 'RgbMatrix.orientation.radial', defaultMessage: 'Radial' }),
  };
  const alternateOrientations = [
    AlternateOrientation.Horizontal,
    AlternateOrientation.Vertical,
    AlternateOrientation.Checker,
  ] as const;
  const gradientOrientations = [
    GradientOrientation.Horizontal,
    GradientOrientation.Vertical,
    GradientOrientation.Radial,
  ] as const;
  const aligns = [AlternateAlign.Start, AlternateAlign.Center] as const;
  const presets = [
    GradientPreset.Rainbow,
    GradientPreset.Sunset,
    GradientPreset.Abstract,
    GradientPreset.Ocean,
  ] as const;
  const presetLabels = {
    [GradientPreset.Rainbow]: t({ id: 'RgbMatrix.preset.rainbow', defaultMessage: 'Rainbow' }),
    [GradientPreset.Sunset]: t({ id: 'RgbMatrix.preset.sunset', defaultMessage: 'Sunset' }),
    [GradientPreset.Abstract]: t({ id: 'RgbMatrix.preset.abstract', defaultMessage: 'Abstract' }),
    [GradientPreset.Ocean]: t({ id: 'RgbMatrix.preset.ocean', defaultMessage: 'Ocean' }),
  };
  const orientationLabel = t({ id: 'RgbMatrix.orientation', defaultMessage: 'Orientation' });

  return (
    <Group gap="sm" align="flex-end">
      <SegmentedControl
        aria-label={t({ id: 'RgbMatrix.pattern', defaultMessage: 'Pattern' })}
        data={[
          {
            value: RgbMatrixPatternKind.Alternate,
            label: t({ id: 'RgbMatrix.pattern.alternate', defaultMessage: 'Alternate' }),
          },
          {
            value: RgbMatrixPatternKind.Gradient,
            label: t({ id: 'RgbMatrix.pattern.gradient', defaultMessage: 'Gradient' }),
          },
        ]}
        value={draft.pattern}
        onChange={value => {
          const pattern = pick([RgbMatrixPatternKind.Alternate, RgbMatrixPatternKind.Gradient], value);
          if (pattern) {
            onChange({ pattern });
          }
        }}
      />
      {draft.pattern === RgbMatrixPatternKind.Alternate ? (
        <>
          <Select
            w={150}
            allowDeselect={false}
            label={orientationLabel}
            data={alternateOrientations.map(value => ({ value, label: orientationLabels[value] }))}
            value={alternate.orientation}
            onChange={value => {
              const orientation = pick(alternateOrientations, value);
              if (orientation) {
                setAlternate({ orientation });
              }
            }}
          />
          <Select
            w={150}
            allowDeselect={false}
            label={t({ id: 'RgbMatrix.align', defaultMessage: 'Align' })}
            data={[
              { value: aligns[0], label: t({ id: 'RgbMatrix.align.start', defaultMessage: 'From start' }) },
              { value: aligns[1], label: t({ id: 'RgbMatrix.align.center', defaultMessage: 'From center' }) },
            ]}
            value={alternate.align}
            onChange={value => {
              const align = pick(aligns, value);
              if (align) {
                setAlternate({ align });
              }
            }}
          />
          <NumberInput
            w={110}
            label={t({ id: 'RgbMatrix.blockSize', defaultMessage: 'Block size' })}
            min={1}
            max={MAX_BLOCK_SIZE}
            allowDecimal={false}
            allowNegative={false}
            value={alternate.blockSize}
            onChange={value => {
              setAlternate({ blockSize: clampedInt(value, 1, MAX_BLOCK_SIZE, alternate.blockSize) });
            }}
          />
          <NumberInput
            w={110}
            label={t({ id: 'RgbMatrix.offset', defaultMessage: 'Offset' })}
            min={0}
            max={MAX_OFFSET}
            allowDecimal={false}
            allowNegative={false}
            value={alternate.offset}
            onChange={value => {
              setAlternate({ offset: clampedInt(value, 0, MAX_OFFSET, alternate.offset) });
            }}
          />
          {draft.colors.map((color, index) => (
            <ColorInput
              // The two colours are fixed slots, not a list that reorders.
              key={index === 0 ? 'first' : 'second'}
              w={130}
              format="hex"
              label={t({ id: 'RgbMatrix.color', defaultMessage: 'Color {number}' }, { number: index + 1 })}
              value={color}
              onChange={value => {
                onChange({ colors: draft.colors.map((current, position) => (position === index ? value : current)) });
              }}
            />
          ))}
        </>
      ) : (
        <>
          <Select
            w={150}
            allowDeselect={false}
            label={t({ id: 'RgbMatrix.preset', defaultMessage: 'Preset' })}
            data={presets.map(value => ({ value, label: presetLabels[value] }))}
            value={gradient.preset}
            onChange={value => {
              const preset = pick(presets, value);
              if (preset) {
                setGradient({ preset });
              }
            }}
          />
          <NumberInput
            w={110}
            label={t({ id: 'RgbMatrix.size', defaultMessage: 'Size' })}
            min={1}
            max={MAX_GRADIENT_SIZE}
            allowDecimal={false}
            allowNegative={false}
            value={gradient.size}
            onChange={value => {
              setGradient({ size: clampedInt(value, 1, MAX_GRADIENT_SIZE, gradient.size) });
            }}
          />
          <Select
            w={150}
            allowDeselect={false}
            label={orientationLabel}
            data={gradientOrientations.map(value => ({ value, label: orientationLabels[value] }))}
            value={gradient.orientation}
            onChange={value => {
              const orientation = pick(gradientOrientations, value);
              if (orientation) {
                setGradient({ orientation });
              }
            }}
          />
        </>
      )}
    </Group>
  );
};

export default RgbMatrixPatternSettings;
