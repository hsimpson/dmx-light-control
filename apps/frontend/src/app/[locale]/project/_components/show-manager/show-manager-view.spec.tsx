import { dmxStore, resetDmxStore } from '@/lib/dmx/dmx-store';
import {
  AddShowDocument,
  GetProjectDocument,
  GetShowsDocument,
  UpdateShowDocument,
} from '@/shared/types/graphql/graphql';
import { mockGetProjectResult } from '@/testhelpers/mock-project-dto';
import { renderWithProviders } from '@/testhelpers/render-with-providers';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ShowManagerView from './show-manager-view';

const socket = vi.hoisted(() => ({ playShow: vi.fn(), pauseShow: vi.fn(), stopShow: vi.fn() }));

vi.mock('@/lib/dmx/dmx-socket-connector', () => ({
  getDmxWebsocketClient: () => socket,
}));

vi.mock('next/navigation', () => ({
  useParams: () => ({ locale: 'en', publicId: 'proj-1' }),
}));

const SHOW_ID = '5f0c1a2b-3c4d-4e5f-8a9b-0c1d2e3f4a5b';

const chase = {
  __typename: 'ProjectFunctionDto' as const,
  publicId: 'fn-1',
  name: 'Chase',
  type: 'Sequence',
  sequence: null,
};

const show = {
  __typename: 'ShowDto' as const,
  publicId: SHOW_ID,
  name: 'Opening',
  durationMs: 180_000,
  beatsMs: [500, 1000, 1500],
  audioClips: [
    {
      __typename: 'ShowAudioClipDto' as const,
      publicId: 'audio-1',
      fileName: 'intro.mp3',
      startMs: 0,
      durationMs: 180_000,
      beatsMs: [500, 1000, 1500],
      peaks: [0.1, 0.8, 0.4],
    },
  ],
  lightTracks: [
    {
      __typename: 'ShowLightTrackDto' as const,
      id: 'track-1',
      name: 'Front',
      clips: [
        {
          __typename: 'ShowLightClipDto' as const,
          id: 'clip-1',
          functionPublicId: 'fn-1',
          startMs: 500,
          durationMs: 4000,
          followBeat: true,
        },
      ],
    },
  ],
  cues: [],
};

const showsQuery = (shows: unknown[]) => ({
  request: { query: GetShowsDocument, variables: { projectPublicId: 'proj-1' } },
  result: { data: { shows } },
});

const projectQuery = {
  request: { query: GetProjectDocument, variables: { publicId: 'proj-1' } },
  result: mockGetProjectResult({ projectFunctions: [chase, { ...chase, publicId: 'fn-2', name: 'Wash' }] }),
};

describe('ShowManagerView', () => {
  beforeEach(() => {
    Element.prototype.scrollIntoView = vi.fn();
  });

  afterEach(() => {
    resetDmxStore();
    vi.clearAllMocks();
  });

  it('GIVEN no shows WHEN a new show is named THEN it is created', async () => {
    const added = vi.fn(() => ({ data: { addShow: { ...show, lightTracks: [], audioClips: [] } } }));
    const { user } = renderWithProviders(<ShowManagerView projectPublicId="proj-1" />, {
      apolloMocks: [
        showsQuery([]),
        projectQuery,
        {
          request: { query: AddShowDocument, variables: { input: { projectPublicId: 'proj-1', name: 'Opening' } } },
          result: added,
        },
        showsQuery([show]),
      ],
    });

    expect(await screen.findByText('This project has no shows yet.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'New show' }));
    await user.type(await screen.findByLabelText('Name'), 'Opening');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => {
      expect(added).toHaveBeenCalledTimes(1);
    });
  });

  it('GIVEN a show WHEN a clip stops following the beat and is saved THEN the whole show is sent', async () => {
    const saved = vi.fn(() => ({ data: { updateShow: show } }));
    const { user } = renderWithProviders(<ShowManagerView projectPublicId="proj-1" />, {
      apolloMocks: [
        showsQuery([show]),
        projectQuery,
        {
          request: {
            query: UpdateShowDocument,
            variables: {
              input: {
                publicId: SHOW_ID,
                name: 'Opening',
                lightTracks: [
                  {
                    id: 'track-1',
                    name: 'Front',
                    clips: [
                      { id: 'clip-1', functionPublicId: 'fn-1', startMs: 500, durationMs: 4000, followBeat: false },
                    ],
                  },
                ],
                audioClips: [{ publicId: 'audio-1', startMs: 0 }],
                cues: [],
              },
            },
          },
          result: saved,
        },
        showsQuery([show]),
      ],
    });

    fireEvent.pointerDown(await screen.findByRole('button', { name: 'Chase' }));
    await user.click(await screen.findByRole('switch', { name: 'Follow beat' }));
    expect(screen.getByText('Unsaved changes play after saving')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => {
      expect(saved).toHaveBeenCalledTimes(1);
    });
  });

  const selectClip = async () => {
    const rendered = renderWithProviders(<ShowManagerView projectPublicId="proj-1" />, {
      apolloMocks: [showsQuery([show]), projectQuery],
    });
    fireEvent.pointerDown(await screen.findByRole('button', { name: 'Chase' }));
    const field = (name: string) => screen.getByRole<HTMLInputElement>('textbox', { name });
    await screen.findByRole('textbox', { name: 'Start' });
    return { ...rendered, field };
  };

  const retype = async (user: ReturnType<typeof renderWithProviders>['user'], input: HTMLElement, text: string) => {
    await user.clear(input);
    await user.type(input, text);
  };

  it('GIVEN a show WHEN a clip is selected THEN its start, duration and end show to the millisecond', async () => {
    const { field } = await selectClip();

    expect(field('Start')).toHaveValue('0:00.500');
    expect(field('Duration')).toHaveValue('0:04.000');
    expect(field('End')).toHaveValue('0:04.500');
  });

  it('GIVEN a show WHEN a clip is selected THEN its function can be opened in a new tab', async () => {
    renderWithProviders(<ShowManagerView projectPublicId="proj-1" />, {
      apolloMocks: [showsQuery([show]), projectQuery],
    });
    const clip = await screen.findByRole('button', { name: 'Chase' });
    expect(screen.queryByRole('link', { name: 'Open function' })).not.toBeInTheDocument();

    fireEvent.pointerDown(clip);

    const link = await screen.findByRole('link', { name: 'Open function' });
    expect(link).toHaveAttribute('href', '/en/project/proj-1/functions/fn-1');
    expect(link).toHaveAttribute('target', '_blank');
  });

  it('GIVEN a selected clip WHEN its function is changed but not saved THEN the new function is opened', async () => {
    const { user } = await selectClip();

    await user.click(screen.getByRole('combobox', { name: 'Function' }));
    await user.click(await screen.findByRole('option', { name: 'Wash', hidden: true }));

    expect(screen.getByRole('link', { name: 'Open function' })).toHaveAttribute(
      'href',
      '/en/project/proj-1/functions/fn-2',
    );
    expect(screen.getByText('Unsaved changes play after saving')).toBeInTheDocument();
  });

  it('GIVEN a selected clip WHEN a start is typed THEN the clip moves and keeps its duration', async () => {
    const { user, field } = await selectClip();

    await retype(user, field('Start'), '0:02{Enter}');

    expect(field('Start')).toHaveValue('0:02.000');
    expect(field('Duration')).toHaveValue('0:04.000');
    expect(field('End')).toHaveValue('0:06.000');
    expect(screen.getByText('Unsaved changes play after saving')).toBeInTheDocument();
  });

  it('GIVEN a selected clip WHEN an end is typed THEN the clip resizes and keeps its start', async () => {
    const { user, field } = await selectClip();

    await retype(user, field('End'), '0:10,250');
    await user.tab();

    expect(field('Start')).toHaveValue('0:00.500');
    expect(field('Duration')).toHaveValue('0:09.750');
    expect(field('End')).toHaveValue('0:10.250');
  });

  it('GIVEN a selected clip WHEN a too short duration is typed THEN it is clamped to the minimum', async () => {
    const { user, field } = await selectClip();

    await retype(user, field('Duration'), '0:00.050{Enter}');

    expect(field('Duration')).toHaveValue('0:00.100');
  });

  it('GIVEN a selected clip WHEN an invalid time is typed THEN an error shows and the clip stays', async () => {
    const { user, field } = await selectClip();

    await retype(user, field('Start'), 'abc{Enter}');

    expect(screen.getByRole('alert')).toHaveTextContent('Use m:ss.mmm, e.g. 0:11.586');
    expect(field('End')).toHaveValue('0:04.500');
    expect(screen.queryByText('Unsaved changes play after saving')).not.toBeInTheDocument();
  });

  it('GIVEN a typed time WHEN Escape is pressed THEN the clip time shows again', async () => {
    const { user, field } = await selectClip();

    await retype(user, field('Start'), '0:09{Escape}');

    expect(field('Start')).toHaveValue('0:00.500');
    expect(field('End')).toHaveValue('0:04.500');
  });

  it('GIVEN a typed start WHEN another clip is clicked THEN the typed start is kept', async () => {
    const twoClips = {
      ...show,
      lightTracks: show.lightTracks.map(track => ({
        ...track,
        clips: [...track.clips, ...track.clips.map(clip => ({ ...clip, id: 'clip-2', startMs: 8000 }))],
      })),
    };
    const { user } = renderWithProviders(<ShowManagerView projectPublicId="proj-1" />, {
      apolloMocks: [showsQuery([twoClips]), projectQuery],
    });
    const clips = await screen.findAllByRole('button', { name: 'Chase' });
    const press = (index: number) => {
      const clip = clips[index];
      if (!clip) throw new Error(`no clip ${index}`);
      fireEvent.pointerDown(clip);
      fireEvent.pointerUp(window);
    };
    press(0);

    await retype(user, await screen.findByRole('textbox', { name: 'Start' }), '0:02');
    press(1);
    press(0);

    expect(screen.getByRole('textbox', { name: 'Start' })).toHaveValue('0:02.000');
  });

  it('GIVEN a selected clip WHEN a time past the show limit is typed THEN it is capped at 12 hours', async () => {
    const { user, field } = await selectClip();

    await retype(user, field('Start'), '1000:00{Enter}');

    expect(field('Start')).toHaveValue('720:00.000');
  });

  it('GIVEN a time field WHEN Delete is pressed in it THEN the clip stays', async () => {
    const { user, field } = await selectClip();

    await user.type(field('Start'), '{Delete}');

    expect(screen.getByRole('button', { name: 'Chase' })).toBeInTheDocument();
  });

  it('GIVEN a show WHEN a cue is added THEN it appears at the playhead and can be renamed', async () => {
    const { user } = renderWithProviders(<ShowManagerView projectPublicId="proj-1" />, {
      apolloMocks: [showsQuery([show]), projectQuery],
    });

    await user.click(await screen.findByRole('button', { name: 'Add cue' }));
    const name = screen.getByLabelText('Cue name');
    expect(name).toHaveValue('Cue 1');
    await user.clear(name);
    await user.type(name, 'Drop');
    await user.tab();

    expect(screen.getByRole('button', { name: 'Drop' })).toHaveStyle({ left: '0px' });
    expect(screen.getByText('Unsaved changes play after saving')).toBeInTheDocument();
  });

  it('GIVEN a show WHEN a track is added and a function placed on it THEN both appear in the draft', async () => {
    const { user } = renderWithProviders(<ShowManagerView projectPublicId="proj-1" />, {
      apolloMocks: [showsQuery([show]), projectQuery],
    });

    await user.click(await screen.findByRole('button', { name: 'Add light track' }));
    await user.click(screen.getByRole('button', { name: 'Add function' }));

    expect(screen.getByRole('button', { name: 'Track 2' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getAllByRole('button', { name: 'Chase' })).toHaveLength(2);
    expect(screen.getByRole('switch', { name: 'Follow beat' })).toBeChecked();
  });

  it('GIVEN a selected track WHEN removed THEN its clips leave the draft', async () => {
    const { user } = renderWithProviders(<ShowManagerView projectPublicId="proj-1" />, {
      apolloMocks: [showsQuery([show]), projectQuery],
    });

    await user.click(await screen.findByRole('button', { name: 'Front' }));
    await user.click(screen.getByRole('button', { name: 'Remove track' }));

    expect(screen.queryByRole('button', { name: 'Chase' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save' })).toBeEnabled();
  });

  it('GIVEN the show plays WHEN rendered THEN times show and pause and seeking drive the backend', async () => {
    dmxStore
      .getState()
      .setShowPlayback({ showPublicId: SHOW_ID, status: 'playing', positionMs: 61_000, durationMs: 180_000 });
    const { user } = renderWithProviders(<ShowManagerView projectPublicId="proj-1" />, {
      apolloMocks: [showsQuery([show]), projectQuery],
    });

    expect(await screen.findByLabelText('Elapsed')).toHaveTextContent('1:01 / 3:00');
    expect(screen.getByLabelText('Remaining')).toHaveTextContent('-1:59');
    await user.click(screen.getByRole('button', { name: 'Pause' }));
    fireEvent.pointerDown(screen.getByLabelText('Timeline'), { clientX: 400 });
    fireEvent.pointerUp(window);

    expect(socket.pauseShow).toHaveBeenCalledTimes(1);
    // 400 px at the default 40 px per second.
    expect(socket.playShow).toHaveBeenCalledWith(SHOW_ID, 10_000);
  });

  it('GIVEN a paused show WHEN the timeline is clicked THEN it stays paused and Play starts from there', async () => {
    dmxStore
      .getState()
      .setShowPlayback({ showPublicId: SHOW_ID, status: 'paused', positionMs: 61_000, durationMs: 180_000 });
    const { user } = renderWithProviders(<ShowManagerView projectPublicId="proj-1" />, {
      apolloMocks: [showsQuery([show]), projectQuery],
    });

    fireEvent.pointerDown(await screen.findByLabelText('Timeline'), { clientX: 400 });
    fireEvent.pointerUp(window);
    expect(socket.playShow).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: 'Play' }));

    expect(socket.playShow).toHaveBeenCalledWith(SHOW_ID, 10_000);
  });

  it.each(['stopped', 'paused'] as const)(
    'GIVEN a %s show WHEN the timeline is clicked THEN the times show the clicked position',
    async status => {
      dmxStore.getState().setShowPlayback({ showPublicId: SHOW_ID, status, positionMs: 61_000, durationMs: 180_000 });
      renderWithProviders(<ShowManagerView projectPublicId="proj-1" />, {
        apolloMocks: [showsQuery([show]), projectQuery],
      });

      fireEvent.pointerDown(await screen.findByLabelText('Timeline'), { clientX: 400 });
      fireEvent.pointerUp(window);

      expect(screen.getByLabelText('Elapsed')).toHaveTextContent('0:10 / 3:00');
      expect(screen.getByLabelText('Remaining')).toHaveTextContent('-2:50');
    },
  );

  it('GIVEN a paused show without a seek WHEN Play is pressed THEN it resumes', async () => {
    dmxStore
      .getState()
      .setShowPlayback({ showPublicId: SHOW_ID, status: 'paused', positionMs: 61_000, durationMs: 180_000 });
    const { user } = renderWithProviders(<ShowManagerView projectPublicId="proj-1" />, {
      apolloMocks: [showsQuery([show]), projectQuery],
    });

    await user.click(await screen.findByRole('button', { name: 'Play' }));

    expect(socket.playShow).toHaveBeenCalledWith(SHOW_ID, undefined);
  });

  it('GIVEN unsaved edits WHEN looking at the show picker THEN switching is locked until save or cancel', async () => {
    const { user } = renderWithProviders(<ShowManagerView projectPublicId="proj-1" />, {
      apolloMocks: [showsQuery([show]), projectQuery],
    });

    await user.click(await screen.findByRole('button', { name: 'Add light track' }));

    expect(screen.getByRole('combobox', { name: 'Show' })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.getByRole('combobox', { name: 'Show' })).toBeEnabled();
  });

  it('GIVEN audio with beats WHEN rendered THEN each beat draws a grid line', async () => {
    renderWithProviders(<ShowManagerView projectPublicId="proj-1" />, {
      apolloMocks: [showsQuery([show]), projectQuery],
    });

    expect(await screen.findByRole('button', { name: 'intro.mp3' })).toBeInTheDocument();
    expect(screen.getAllByTestId('show-beat')).toHaveLength(3);
  });
});
