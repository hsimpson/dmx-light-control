import { dmxStore, resetDmxStore } from '@/lib/dmx/dmx-store';
import {
  AddShowDocument,
  GetProjectDocument,
  GetShowsDocument,
  UpdateShowDocument,
} from '@/shared/types/graphql/graphql';
import { mockGetProjectResult } from '@/testhelpers/mock-project-dto';
import { renderWithProviders } from '@/testhelpers/render-with-providers';
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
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
  stopRunningFunctions: false,
  startFunctionPublicIds: [],
  endFunctionPublicIds: [],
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
                stopRunningFunctions: false,
                startFunctionPublicIds: [],
                endFunctionPublicIds: [],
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

  it('GIVEN a show WHEN stopping running functions is ticked THEN it is an undoable change that Save sends', async () => {
    const saved = vi.fn((_variables: unknown) => true);
    const { user } = renderWithProviders(<ShowManagerView projectPublicId="proj-1" />, {
      apolloMocks: [
        showsQuery([show]),
        projectQuery,
        {
          request: { query: UpdateShowDocument, variables: saved },
          result: { data: { updateShow: { ...show, stopRunningFunctions: true } } },
        },
        showsQuery([{ ...show, stopRunningFunctions: true }]),
      ],
    });
    const checkbox = await screen.findByRole('checkbox', { name: 'Stop running functions on start' });
    expect(checkbox).not.toBeChecked();

    await user.click(checkbox);
    expect(checkbox).toBeChecked();
    fireEvent.keyDown(document.documentElement, { key: 'z', ctrlKey: true });
    expect(checkbox).not.toBeChecked();
    await user.click(checkbox);
    await user.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => {
      expect(saved).toHaveBeenCalledWith({
        input: expect.objectContaining({ publicId: SHOW_ID, stopRunningFunctions: true }) as unknown,
      });
    });
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
    });
    expect(checkbox).toBeChecked();
  });

  const FUNCTION_LISTS = [
    { label: 'Start when the show starts', list: 'startFunctionPublicIds' },
    { label: 'Start when the show ends', list: 'endFunctionPublicIds' },
  ] as const;

  it.each(FUNCTION_LISTS)(
    'GIVEN a show WHEN functions are picked under "$label" THEN they are an undoable change that Save sends',
    async ({ label, list }) => {
      const saved = vi.fn((_variables: unknown) => true);
      const { user } = renderWithProviders(<ShowManagerView projectPublicId="proj-1" />, {
        apolloMocks: [
          showsQuery([show]),
          projectQuery,
          {
            request: { query: UpdateShowDocument, variables: saved },
            result: { data: { updateShow: { ...show, [list]: ['fn-2', 'fn-1'] } } },
          },
          showsQuery([{ ...show, [list]: ['fn-2', 'fn-1'] }]),
        ],
      });
      const field = await screen.findByRole('combobox', { name: label });

      await user.click(field);
      const options = within(await screen.findByRole('listbox', { name: label, hidden: true }));
      await user.click(options.getByRole('option', { name: 'Wash', hidden: true }));
      await user.click(options.getByRole('option', { name: 'Chase', hidden: true }));
      fireEvent.keyDown(document.body, { key: 'z', ctrlKey: true });
      fireEvent.keyDown(document.body, { key: 'y', ctrlKey: true });
      await user.click(screen.getByRole('button', { name: 'Save' }));

      await waitFor(() => {
        expect(saved).toHaveBeenCalledWith({
          input: expect.objectContaining({ publicId: SHOW_ID, [list]: ['fn-2', 'fn-1'] }) as unknown,
        });
      });
    },
  );

  it.each(FUNCTION_LISTS)(
    'GIVEN a selected clip WHEN a function is removed from "$label" and Delete is pressed THEN the clip stays',
    async ({ list }) => {
      const { user } = renderWithProviders(<ShowManagerView projectPublicId="proj-1" />, {
        apolloMocks: [showsQuery([{ ...show, [list]: ['fn-2'] }]), projectQuery],
      });
      fireEvent.pointerDown(await screen.findByRole('button', { name: 'Chase' }));
      const pill = await screen.findByText('Wash', { selector: '.mantine-Pill-label' });

      await user.click(within(pill.parentElement ?? pill).getByRole('button', { hidden: true }));
      await user.keyboard('{Delete}');

      expect(pill).not.toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Chase' })).toBeInTheDocument();
    },
  );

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
    const options = await screen.findByRole('listbox', { name: 'Function', hidden: true });
    await user.click(within(options).getByRole('option', { name: 'Wash', hidden: true }));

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

  const undo = (target: Element = document.body) => fireEvent.keyDown(target, { key: 'z', ctrlKey: true });
  const redo = () => fireEvent.keyDown(document.body, { key: 'y', metaKey: true });
  const unsaved = () => screen.queryByText('Unsaved changes play after saving');

  it('GIVEN two typed edits WHEN undone and redone THEN the clip steps back and forth through them', async () => {
    const { user, field } = await selectClip();
    await retype(user, field('Start'), '0:02{Enter}');
    await retype(user, field('Duration'), '0:01{Enter}');

    undo();
    expect(field('Duration')).toHaveValue('0:04.000');
    expect(field('Start')).toHaveValue('0:02.000');
    undo();
    expect(field('Start')).toHaveValue('0:00.500');
    expect(unsaved()).not.toBeInTheDocument();

    redo();
    redo();
    expect(field('Start')).toHaveValue('0:02.000');
    expect(field('Duration')).toHaveValue('0:01.000');
  });

  it('GIVEN a clip dragged over several pointer moves WHEN undone once THEN it is back where the drag began', async () => {
    const { field } = await selectClip();
    fireEvent.pointerDown(screen.getByRole('button', { name: 'Chase' }), { clientX: 0 });
    fireEvent.pointerMove(window, { clientX: 40, shiftKey: true });
    fireEvent.pointerMove(window, { clientX: 80, shiftKey: true });
    fireEvent.pointerUp(window);
    expect(field('Start')).toHaveValue('0:02.500');

    undo();

    expect(field('Start')).toHaveValue('0:00.500');
    expect(unsaved()).not.toBeInTheDocument();
  });

  it('GIVEN an undone edit WHEN a new edit is made THEN redo does nothing', async () => {
    const { user, field } = await selectClip();
    await retype(user, field('Start'), '0:02{Enter}');
    undo();

    await retype(user, field('Duration'), '0:01{Enter}');
    redo();

    expect(field('Start')).toHaveValue('0:00.500');
    expect(field('Duration')).toHaveValue('0:01.000');
  });

  it('GIVEN an edit WHEN Ctrl+Z is pressed in a text field THEN the show edit stays', async () => {
    const { user, field } = await selectClip();
    await retype(user, field('Start'), '0:02{Enter}');

    undo(field('Duration'));

    expect(field('Start')).toHaveValue('0:02.000');
  });

  it('GIVEN an edit on one show WHEN another show is selected THEN undo does nothing there', async () => {
    const { user } = renderWithProviders(<ShowManagerView projectPublicId="proj-1" />, {
      apolloMocks: [showsQuery([show, { ...show, publicId: 'show-2', name: 'Finale' }]), projectQuery],
    });
    fireEvent.pointerDown(await screen.findByRole('button', { name: 'Chase' }));
    await retype(user, await screen.findByRole('textbox', { name: 'Start' }), '0:02{Enter}');
    // Cancel is a step too; it leaves the draft clean, so the show list unlocks.
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    await user.click(screen.getByRole('combobox', { name: 'Show' }));
    await user.click(await screen.findByRole('option', { name: 'Finale', hidden: true }));

    undo();

    expect(unsaved()).not.toBeInTheDocument();
  });

  const dragBy = (element: HTMLElement, ...stepsPx: number[]) => {
    fireEvent.pointerDown(element, { clientX: 0 });
    for (const px of stepsPx) fireEvent.pointerMove(window, { clientX: px, shiftKey: true });
    fireEvent.pointerUp(window);
  };

  it('GIVEN a dragged cue WHEN undone THEN it is back where the drag began', async () => {
    renderWithProviders(<ShowManagerView projectPublicId="proj-1" />, {
      apolloMocks: [
        showsQuery([{ ...show, cues: [{ __typename: 'ShowCueDto', id: 'cue-1', name: 'Drop', ms: 3000 }] }]),
        projectQuery,
      ],
    });
    const cue = await screen.findByRole('button', { name: 'Drop' });
    dragBy(cue, 40, 80);
    expect(cue).toHaveStyle({ left: '200px' });

    undo();

    expect(screen.getByRole('button', { name: 'Drop' })).toHaveStyle({ left: '120px' });
  });

  it('GIVEN a dragged audio clip WHEN undone THEN it is back where the drag began', async () => {
    renderWithProviders(<ShowManagerView projectPublicId="proj-1" />, {
      apolloMocks: [showsQuery([show]), projectQuery],
    });
    dragBy(await screen.findByRole('button', { name: 'intro.mp3' }), 40, 80);
    expect(unsaved()).toBeInTheDocument();

    undo();

    expect(unsaved()).not.toBeInTheDocument();
  });

  it('GIVEN cancelled edits WHEN undone THEN the edits are back', async () => {
    const { user, field } = await selectClip();
    await retype(user, field('Start'), '0:02{Enter}');
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(unsaved()).not.toBeInTheDocument();

    undo();

    expect(unsaved()).toBeInTheDocument();
  });

  it('GIVEN a saved edit WHEN undone THEN the show has unsaved changes again', async () => {
    const moved = {
      ...show,
      lightTracks: show.lightTracks.map(track => ({
        ...track,
        clips: track.clips.map(clip => ({ ...clip, startMs: 2000 })),
      })),
    };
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
                      { id: 'clip-1', functionPublicId: 'fn-1', startMs: 2000, durationMs: 4000, followBeat: true },
                    ],
                  },
                ],
                audioClips: [{ publicId: 'audio-1', startMs: 0 }],
                cues: [],
                stopRunningFunctions: false,
                startFunctionPublicIds: [],
                endFunctionPublicIds: [],
              },
            },
          },
          result: { data: { updateShow: moved } },
        },
        showsQuery([moved]),
      ],
    });
    fireEvent.pointerDown(await screen.findByRole('button', { name: 'Chase' }));
    await retype(user, await screen.findByRole('textbox', { name: 'Start' }), '0:02{Enter}');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => {
      expect(unsaved()).not.toBeInTheDocument();
    });

    undo();

    expect(unsaved()).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Start' })).toHaveValue('0:00.500');
  });

  it('GIVEN an edit and then a rename WHEN undone THEN the new name is kept', async () => {
    const renamed = { ...show, name: 'Finale' };
    const { user } = renderWithProviders(<ShowManagerView projectPublicId="proj-1" />, {
      apolloMocks: [
        showsQuery([show]),
        projectQuery,
        {
          request: { query: UpdateShowDocument, variables: { input: { publicId: SHOW_ID, name: 'Finale' } } },
          result: { data: { updateShow: renamed } },
        },
        showsQuery([renamed]),
      ],
    });
    await user.click(await screen.findByRole('button', { name: 'Add light track' }));
    await user.click(screen.getByRole('button', { name: 'Rename show' }));
    await retype(user, await screen.findByLabelText('Name'), 'Finale');
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Save' }));
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    undo();
    await user.click(screen.getByRole('button', { name: 'Rename show' }));

    expect(await screen.findByLabelText('Name')).toHaveValue('Finale');
  });

  it('GIVEN an undoable edit WHEN audio is added THEN undo does nothing', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(null, { status: 201 }));
    const { user } = renderWithProviders(<ShowManagerView projectPublicId="proj-1" />, {
      apolloMocks: [showsQuery([show]), projectQuery, showsQuery([show])],
    });
    await user.click(await screen.findByRole('button', { name: 'Add light track' }));
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    const input = document.querySelector<HTMLInputElement>('input[type="file"]');
    if (!input) throw new Error('no file input');

    await user.upload(input, new File(['x'], 'drop.mp3', { type: 'audio/mpeg' }));
    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Add audio' })).toBeEnabled();
    });
    undo();

    expect(unsaved()).not.toBeInTheDocument();
    fetchMock.mockRestore();
  });

  it('GIVEN an edit WHEN Ctrl+Shift+Z is pressed THEN the edit stays', async () => {
    const { user, field } = await selectClip();
    await retype(user, field('Start'), '0:02{Enter}');

    fireEvent.keyDown(document.body, { key: 'Z', ctrlKey: true, shiftKey: true });

    expect(field('Start')).toHaveValue('0:02.000');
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
