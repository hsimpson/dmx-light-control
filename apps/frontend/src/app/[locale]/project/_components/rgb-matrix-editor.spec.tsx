import { FixtureChannelPreset, GradientPreset, RgbMatrixPatternKind } from '@/shared/types/graphql/graphql';
import { renderWithProviders } from '@/testhelpers/render-with-providers';
import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import RgbMatrixEditor from './rgb-matrix-editor';
import { newRgbMatrixDraft } from './rgb-matrix-mapping';
import type { SequenceFixtureChannel } from './sequence-steps';

const rgb = [
  { channelNumber: 1, name: 'Red', preset: FixtureChannelPreset.IntensityRed },
  { channelNumber: 2, name: 'Green', preset: FixtureChannelPreset.IntensityGreen },
  { channelNumber: 3, name: 'Blue', preset: FixtureChannelPreset.IntensityBlue },
];

const fixtures: SequenceFixtureChannel[] = [
  { publicId: 'par-b', startAddress: 10, name: 'Par B', channels: rgb },
  {
    publicId: 'dimmer',
    startAddress: 1,
    name: 'Dimmer',
    channels: [{ channelNumber: 1, name: 'Dimmer', preset: FixtureChannelPreset.IntensityDimmer }],
  },
  { publicId: 'par-a', startAddress: 4, name: 'Par A', channels: rgb },
];

const renderEditor = (onSave = vi.fn().mockResolvedValue(true)) => {
  const view = renderWithProviders(
    <RgbMatrixEditor
      fixtures={fixtures}
      initial={{ ...newRgbMatrixDraft(), name: 'Wall' }}
      saving={false}
      onSave={onSave}
      onLeave={vi.fn()}
    />,
    { apolloMocks: [] },
  );
  return { ...view, onSave };
};

describe('RgbMatrixEditor', () => {
  beforeEach(() => {
    Element.prototype.scrollIntoView = () => undefined;
  });

  it('GIVEN patched fixtures WHEN filled in patch order and saved THEN only RGB fixtures fill the cells', async () => {
    const { user, onSave } = renderEditor();

    await user.click(screen.getByRole('button', { name: 'Fill in patch order' }));
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'Wall', cells: ['par-a', 'par-b', null, null] }),
    );
  });

  it('GIVEN a wider grid WHEN saved THEN the cells grow with it', async () => {
    const { user, onSave } = renderEditor();
    const width = screen.getByRole('textbox', { name: 'Columns' });

    await user.clear(width);
    await user.type(width, '6');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({ width: 6, cells: Array.from({ length: 6 }, () => null) }),
    );
  });

  it('GIVEN the gradient pattern WHEN a preset is chosen and saved THEN the draft keeps both pattern settings', async () => {
    const { user, onSave } = renderEditor();

    await user.click(screen.getByRole('radio', { name: 'Gradient' }));
    await user.click(screen.getByRole('combobox', { name: 'Preset' }));
    await user.click(await screen.findByRole('option', { name: 'Ocean', hidden: true }));
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({
        pattern: RgbMatrixPatternKind.Gradient,
        gradient: { ...newRgbMatrixDraft().gradient, preset: GradientPreset.Ocean },
        alternate: newRgbMatrixDraft().alternate,
      }),
    );
  });

  it('GIVEN more than 512 cells WHEN editing THEN the cell grid is hidden and Save is disabled', async () => {
    const { user } = renderEditor();
    const rows = screen.getByRole('textbox', { name: 'Rows' });

    await user.clear(rows);
    await user.type(rows, '32');
    const columns = screen.getByRole('textbox', { name: 'Columns' });
    await user.clear(columns);
    await user.type(columns, '32');

    expect(screen.getByText('A matrix can have at most 512 cells.')).toBeInTheDocument();
    expect(screen.queryByRole('combobox', { name: 'Cell 1, 1' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
    // each keystroke re-renders up to 96 cell Selects: ~0.7 s locally, over the 5 s default on CI runners
  }, 15_000);
});
