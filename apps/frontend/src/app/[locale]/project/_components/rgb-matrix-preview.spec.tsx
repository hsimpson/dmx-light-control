import { RgbMatrixPreviewDocument } from '@/shared/types/graphql/graphql';
import { renderWithProviders } from '@/testhelpers/render-with-providers';
import { act, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { draftToRgbMatrixLook, newRgbMatrixDraft } from './rgb-matrix-mapping';
import RgbMatrixPreview from './rgb-matrix-preview';

const look = { ...draftToRgbMatrixLook(newRgbMatrixDraft()), width: 2 };

describe('RgbMatrixPreview', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('GIVEN preview steps WHEN the step time passes THEN the cells show the next step', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    renderWithProviders(<RgbMatrixPreview look={look} stepMs={500} />, {
      apolloMocks: [
        {
          request: { query: RgbMatrixPreviewDocument, variables: { input: look } },
          result: {
            data: {
              rgbMatrixPreview: [
                ['#ff0000', '#0000ff'],
                ['#0000ff', '#ff0000'],
              ],
            },
          },
        },
      ],
    });

    const first = await screen.findByRole('img', { name: 'Cell 1: #ff0000' });
    expect(first).toHaveStyle({ backgroundColor: '#ff0000' });

    await act(async () => {
      await vi.advanceTimersByTimeAsync(500);
    });

    expect(screen.getByRole('img', { name: 'Cell 1: #0000ff' })).toBeInTheDocument();
  });

  it('GIVEN a grid over the cell limit WHEN rendered THEN it asks nothing and shows no cells', () => {
    renderWithProviders(<RgbMatrixPreview look={{ ...look, width: 32, height: 32 }} stepMs={500} />, {
      apolloMocks: [],
    });

    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('GIVEN a shown preview WHEN a colour is half typed THEN it asks nothing and keeps showing the last steps', async () => {
    const { rerender } = renderWithProviders(<RgbMatrixPreview look={look} stepMs={500} />, {
      apolloMocks: [
        {
          request: { query: RgbMatrixPreviewDocument, variables: { input: look } },
          result: { data: { rgbMatrixPreview: [['#ff0000', '#0000ff']] } },
        },
      ],
    });
    await screen.findByRole('img', { name: 'Cell 1: #ff0000' });

    rerender(<RgbMatrixPreview look={{ ...look, colors: ['#ff00', '#0000ff'] }} stepMs={500} />);

    expect(screen.getByRole('img', { name: 'Cell 1: #ff0000' })).toBeInTheDocument();
  });
});
