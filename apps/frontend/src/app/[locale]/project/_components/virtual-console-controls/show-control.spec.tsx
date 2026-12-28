import { dmxStore, resetDmxStore } from '@/lib/dmx/dmx-store';
import { GetShowsDocument } from '@/shared/types/graphql/graphql';
import { renderWithProviders } from '@/testhelpers/render-with-providers';
import { act, fireEvent, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createControl } from '../virtual-console-document';
import ShowControl from './show-control';

vi.mock('next/navigation', () => ({ useParams: () => ({ publicId: 'proj-1' }) }));

const SHOW_ID = '5f0c1a2b-3c4d-4e5f-8a9b-0c1d2e3f4a5b';

const showsQuery = {
  request: { query: GetShowsDocument, variables: { projectPublicId: 'proj-1' } },
  result: {
    data: {
      shows: [
        {
          __typename: 'ShowDto' as const,
          publicId: SHOW_ID,
          name: 'Opening',
          durationMs: 200_000,
          beatsMs: [],
          audioClips: [],
          lightTracks: ['front', 'back', 'floor'].map(id => ({
            __typename: 'ShowLightTrackDto' as const,
            id,
            name: id,
            clips: [],
          })),
          cues: [{ __typename: 'ShowCueDto' as const, id: 'cue-1', name: 'Chorus', ms: 50_000 }],
          stopRunningFunctions: false,
          startFunctionPublicIds: [],
          endFunctionPublicIds: [],
        },
      ],
    },
  },
};

const control = { ...createControl('show', 0, 0), label: 'Opener', showPublicId: SHOW_ID };

const setPlayback = (showPublicId: string, status: 'playing' | 'paused' | 'stopped') => {
  act(() => {
    dmxStore.getState().setShowPlayback({ showPublicId, status, positionMs: 0, durationMs: 200_000 });
  });
};

describe('ShowControl', () => {
  afterEach(() => {
    act(() => {
      resetDmxStore();
    });
  });

  it('GIVEN a control with its own label WHEN rendered THEN the button is titled with the name of its show', async () => {
    renderWithProviders(<ShowControl control={control} mode="play" />, { apolloMocks: [showsQuery] });

    expect(await screen.findByRole('button', { name: 'Opening' })).toBeInTheDocument();
    expect(screen.queryByText('Opener')).not.toBeInTheDocument();
  });

  it('GIVEN play mode WHEN pressed and released THEN it sends both like any button', () => {
    const onPlayValue = vi.fn();
    renderWithProviders(<ShowControl control={control} mode="play" onPlayValue={onPlayValue} />, {
      apolloMocks: [showsQuery],
    });

    fireEvent.pointerDown(screen.getByRole('button'));
    fireEvent.pointerUp(screen.getByRole('button'));

    expect(onPlayValue.mock.calls).toEqual([[1], [0]]);
  });

  it('GIVEN its show WHEN it plays, pauses and stops THEN the button stays pressed until it stops', () => {
    renderWithProviders(<ShowControl control={control} mode="play" />, { apolloMocks: [showsQuery] });
    const button = screen.getByRole('button');
    expect(button).not.toHaveAttribute('data-pressed');

    setPlayback(SHOW_ID, 'playing');
    expect(button).toHaveAttribute('data-pressed', 'true');
    setPlayback(SHOW_ID, 'paused');
    expect(button).toHaveAttribute('data-pressed', 'true');
    setPlayback(SHOW_ID, 'stopped');
    expect(button).not.toHaveAttribute('data-pressed');
  });

  it('GIVEN another show plays WHEN rendered THEN the button is not pressed', () => {
    renderWithProviders(<ShowControl control={control} mode="play" />, { apolloMocks: [showsQuery] });

    setPlayback('another-show', 'playing');

    expect(screen.getByRole('button')).not.toHaveAttribute('data-pressed');
  });

  it('GIVEN no show picked WHEN rendered THEN the button says so', () => {
    renderWithProviders(<ShowControl control={{ ...control, showPublicId: undefined }} mode="play" />, {
      apolloMocks: [],
    });

    expect(screen.getByRole('button', { name: 'No show selected' })).toBeInTheDocument();
  });
});
