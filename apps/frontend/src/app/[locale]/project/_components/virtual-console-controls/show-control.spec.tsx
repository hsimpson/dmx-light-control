import { dmxStore, resetDmxStore } from '@/lib/dmx/dmx-store';
import { GetShowsDocument } from '@/shared/types/graphql/graphql';
import { renderWithProviders } from '@/testhelpers/render-with-providers';
import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createControl } from '../virtual-console-document';
import ShowControl from './show-control';

const socket = vi.hoisted(() => ({ playShow: vi.fn(), pauseShow: vi.fn(), stopShow: vi.fn() }));

vi.mock('@/lib/dmx/dmx-socket-connector', () => ({ getDmxWebsocketClient: () => socket }));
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

describe('ShowControl', () => {
  afterEach(() => {
    resetDmxStore();
    vi.clearAllMocks();
  });

  it('GIVEN a control with its own label WHEN rendered THEN it is titled with the name of its show', async () => {
    renderWithProviders(<ShowControl control={control} mode="play" />, { apolloMocks: [showsQuery] });

    expect(await screen.findByText('Opening')).toBeInTheDocument();
    expect(screen.queryByText('Opener')).not.toBeInTheDocument();
  });

  it('GIVEN a stopped show WHEN played from the console THEN it shows the total and starts at the beginning', async () => {
    const { user } = renderWithProviders(<ShowControl control={control} mode="play" />, { apolloMocks: [showsQuery] });

    expect(await screen.findByText('0:00 / 3:20')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Play' }));

    expect(socket.playShow).toHaveBeenCalledWith(SHOW_ID, undefined);
  });

  it('GIVEN the show plays WHEN rendered THEN elapsed and remaining time follow the backend and Stop stops it', async () => {
    dmxStore
      .getState()
      .setShowPlayback({ showPublicId: SHOW_ID, status: 'playing', positionMs: 65_000, durationMs: 200_000 });
    const { user } = renderWithProviders(<ShowControl control={control} mode="play" />, { apolloMocks: [showsQuery] });

    expect(screen.getByLabelText('Elapsed')).toHaveTextContent('1:05 / 3:20');
    expect(screen.getByLabelText('Remaining')).toHaveTextContent('-2:15');
    await user.click(screen.getByRole('button', { name: 'Stop' }));

    expect(socket.stopShow).toHaveBeenCalledTimes(1);
  });

  it('GIVEN a show with a cue WHEN its button is clicked THEN the show plays from the cue', async () => {
    const { user } = renderWithProviders(<ShowControl control={control} mode="play" />, { apolloMocks: [showsQuery] });

    const cue = await screen.findByRole('button', { name: 'Jump to Chorus' });
    expect(cue).toHaveTextContent('Chorus');
    await user.click(cue);

    expect(socket.playShow).toHaveBeenCalledWith(SHOW_ID, 50_000);
  });

  it('GIVEN the show plays before a cue WHEN rendered THEN the next cue counts down and none is current', async () => {
    dmxStore
      .getState()
      .setShowPlayback({ showPublicId: SHOW_ID, status: 'playing', positionMs: 15_000, durationMs: 200_000 });
    renderWithProviders(<ShowControl control={control} mode="play" />, { apolloMocks: [showsQuery] });

    expect(await screen.findByText('Next: Chorus in 0:35')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Jump to Chorus' })).toHaveAttribute('data-current', 'false');
  });

  it('GIVEN the show played past a cue WHEN rendered THEN that cue is current and nothing is next', async () => {
    dmxStore
      .getState()
      .setShowPlayback({ showPublicId: SHOW_ID, status: 'playing', positionMs: 60_000, durationMs: 200_000 });
    renderWithProviders(<ShowControl control={control} mode="play" />, { apolloMocks: [showsQuery] });

    expect(await screen.findByRole('button', { name: 'Jump to Chorus' })).toHaveAttribute('data-current', 'true');
    expect(screen.queryByText(/^Next:/)).not.toBeInTheDocument();
  });

  it('GIVEN a stopped show WHEN the position bar is moved by keyboard THEN the show plays from there', async () => {
    renderWithProviders(<ShowControl control={control} mode="play" />, { apolloMocks: [showsQuery] });

    const bar = await screen.findByRole('slider', { name: 'Position' });
    await waitFor(() => {
      expect(bar).toHaveAttribute('aria-valuemax', '200000');
    });
    fireEvent.keyDown(bar, { key: 'ArrowRight' });

    expect(socket.playShow).toHaveBeenCalledWith(SHOW_ID, 1000);
  });

  it('GIVEN silenced tracks WHEN rendered THEN the control says how many, also for a solo, and nothing otherwise', async () => {
    dmxStore.getState().setShowTracks({ solo: ['track-of-another-show'], muted: [] });
    renderWithProviders(<ShowControl control={control} mode="play" />, { apolloMocks: [showsQuery] });
    await screen.findByText('Opening');
    expect(screen.queryByText(/light tracks muted/)).not.toBeInTheDocument();

    act(() => {
      dmxStore.getState().setShowTracks({ solo: [], muted: ['back'] });
    });
    expect(screen.getByText('1 of 3 light tracks muted')).toBeInTheDocument();

    act(() => {
      dmxStore.getState().setShowTracks({ solo: ['front'], muted: [] });
    });
    expect(screen.getByText('2 of 3 light tracks muted')).toBeInTheDocument();
  });

  it('GIVEN edit mode WHEN rendered THEN the transport does not catch the pointer', () => {
    renderWithProviders(<ShowControl control={control} mode="edit" />, { apolloMocks: [showsQuery] });

    expect(screen.getByTestId('virtual-console-show')).toHaveStyle({ pointerEvents: 'none' });
  });

  it('GIVEN no show picked WHEN rendered THEN it says so instead of a transport', () => {
    renderWithProviders(<ShowControl control={{ ...control, showPublicId: undefined }} mode="play" />, {
      apolloMocks: [],
    });

    expect(screen.getByText('No show selected')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Play' })).not.toBeInTheDocument();
  });
});
