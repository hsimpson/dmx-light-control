import { dmxStore, resetDmxStore } from '@/lib/dmx/dmx-store';
import { GetShowsDocument } from '@/shared/types/graphql/graphql';
import { renderWithProviders } from '@/testhelpers/render-with-providers';
import { act, fireEvent, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import VirtualConsoleShowSheet from './virtual-console-show-sheet';

const socket = vi.hoisted(() => ({ playShow: vi.fn(), pauseShow: vi.fn(), stopShow: vi.fn() }));

vi.mock('@/lib/dmx/dmx-socket-connector', () => ({ getDmxWebsocketClient: () => socket }));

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

const setPlayback = (status: 'playing' | 'paused' | 'stopped', positionMs = 0) => {
  dmxStore.getState().setShowPlayback({ showPublicId: SHOW_ID, status, positionMs, durationMs: 200_000 });
};

const renderSheet = () =>
  renderWithProviders(<VirtualConsoleShowSheet projectPublicId="proj-1" />, { apolloMocks: [showsQuery] });

describe('VirtualConsoleShowSheet', () => {
  afterEach(() => {
    act(() => {
      resetDmxStore();
    });
    vi.clearAllMocks();
  });

  it('GIVEN no show runs WHEN one starts, pauses and stops THEN the sheet is there until it stops', async () => {
    renderSheet();
    expect(screen.queryByTestId('virtual-console-show-sheet')).not.toBeInTheDocument();

    act(() => {
      setPlayback('playing');
    });
    expect(await screen.findByText('Opening')).toBeInTheDocument();

    act(() => {
      setPlayback('paused');
    });
    expect(screen.getByTestId('virtual-console-show-sheet')).toBeInTheDocument();

    act(() => {
      setPlayback('stopped');
    });
    expect(screen.queryByTestId('virtual-console-show-sheet')).not.toBeInTheDocument();
  });

  it('GIVEN the show plays WHEN rendered THEN the times follow the backend, Pause pauses and Stop stops', async () => {
    setPlayback('playing', 65_000);
    const { user } = renderSheet();

    expect(screen.getByLabelText('Elapsed')).toHaveTextContent('1:05 / 3:20');
    expect(screen.getByLabelText('Remaining')).toHaveTextContent('-2:15');
    await user.click(screen.getByRole('button', { name: 'Pause' }));
    await user.click(screen.getByRole('button', { name: 'Stop' }));

    expect(socket.pauseShow).toHaveBeenCalledTimes(1);
    expect(socket.stopShow).toHaveBeenCalledTimes(1);
  });

  it('GIVEN a paused show WHEN Play is clicked THEN it resumes where it was', async () => {
    setPlayback('paused', 65_000);
    const { user } = renderSheet();

    await user.click(screen.getByRole('button', { name: 'Play' }));

    expect(socket.playShow).toHaveBeenCalledWith(SHOW_ID, undefined);
  });

  it('GIVEN a show with a cue WHEN its button is clicked THEN the show plays from the cue', async () => {
    setPlayback('playing');
    const { user } = renderSheet();

    await user.click(await screen.findByRole('button', { name: 'Jump to Chorus' }));

    expect(socket.playShow).toHaveBeenCalledWith(SHOW_ID, 50_000);
  });

  it('GIVEN the show plays WHEN it passes a cue THEN the countdown to it ends and it is current', async () => {
    setPlayback('playing', 15_000);
    renderSheet();

    expect(await screen.findByText('Next: Chorus in 0:35')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Jump to Chorus' })).toHaveAttribute('data-current', 'false');

    act(() => {
      setPlayback('playing', 60_000);
    });
    expect(screen.getByRole('button', { name: 'Jump to Chorus' })).toHaveAttribute('data-current', 'true');
    expect(screen.queryByText(/^Next:/)).not.toBeInTheDocument();
  });

  it('GIVEN a paused show WHEN the position bar is moved by keyboard THEN the show plays from there', () => {
    setPlayback('paused');
    renderSheet();

    fireEvent.keyDown(screen.getByRole('slider', { name: 'Position' }), { key: 'ArrowRight' });

    expect(socket.playShow).toHaveBeenCalledWith(SHOW_ID, 1000);
  });

  it('GIVEN silenced tracks WHEN rendered THEN the sheet says how many, also for a solo, and nothing otherwise', async () => {
    setPlayback('playing');
    dmxStore.getState().setShowTracks({ solo: ['track-of-another-show'], muted: [] });
    renderSheet();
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
});
