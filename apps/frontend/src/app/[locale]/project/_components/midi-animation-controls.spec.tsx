import { dmxStore, resetDmxStore } from '@/lib/dmx/dmx-store';
import { GetProjectIoDevicesDocument, UpdateProjectMidiAnimationsDocument } from '@/shared/types/graphql/graphql';
import { renderWithProviders } from '@/testhelpers/render-with-providers';
import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import MidiAnimationControls from './midi-animation-controls';

const socket = vi.hoisted(() => ({ startMidiAnimation: vi.fn(), stopMidiAnimation: vi.fn() }));

vi.mock('@/lib/dmx/dmx-socket-connector', () => ({
  getDmxWebsocketClient: () => socket,
}));

const marquee = {
  name: 'Marquee',
  frameMs: 120,
  colors: [{ key: 'r', color: 5, behavior: 6 }],
  controllers: [{ name: 'APC left', x: 0, y: 0, pads: [[56, null]] }],
  frames: [['r.']],
};

const stored = {
  __typename: 'MidiAnimationDto' as const,
  ...marquee,
  colors: marquee.colors.map(color => ({ __typename: 'MidiAnimationColorDto' as const, ...color })),
  controllers: marquee.controllers.map(controller => ({
    __typename: 'MidiAnimationControllerDto' as const,
    ...controller,
  })),
};

const saveMock = (midiAnimations: unknown[]) => {
  const result = vi.fn(() => ({
    data: {
      updateProjectMidiAnimations: { __typename: 'ProjectDto' as const, publicId: 'proj-1', midiAnimations: [] },
    },
  }));
  return {
    result,
    mock: {
      request: {
        query: UpdateProjectMidiAnimationsDocument,
        variables: { input: { publicId: 'proj-1', midiAnimations } },
      },
      result,
    },
  };
};

const refetch = {
  request: { query: GetProjectIoDevicesDocument, variables: { publicId: 'proj-1' } },
  result: {
    data: { project: { __typename: 'ProjectDto' as const, publicId: 'proj-1', ioDevices: [], midiAnimations: [] } },
  },
};

describe('MidiAnimationControls', () => {
  afterEach(() => {
    resetDmxStore();
    vi.clearAllMocks();
  });

  it('GIVEN no animations WHEN shown THEN start is disabled', () => {
    renderWithProviders(<MidiAnimationControls projectPublicId="proj-1" animations={[]} />, { apolloMocks: [] });

    expect(screen.getByRole('button', { name: 'Start' })).toBeDisabled();
  });

  it('GIVEN an animation WHEN start is clicked THEN the selected one starts', async () => {
    const { user } = renderWithProviders(<MidiAnimationControls projectPublicId="proj-1" animations={[stored]} />, {
      apolloMocks: [],
    });

    await user.click(screen.getByRole('button', { name: 'Start' }));

    expect(socket.startMidiAnimation).toHaveBeenCalledWith('Marquee');
  });

  it('GIVEN a playing animation WHEN shown THEN the button stops it', async () => {
    const { user } = renderWithProviders(<MidiAnimationControls projectPublicId="proj-1" animations={[stored]} />, {
      apolloMocks: [],
    });
    act(() => {
      dmxStore.getState().setMidiAnimation('Marquee');
    });

    await user.click(screen.getByRole('button', { name: 'Stop' }));

    expect(socket.stopMidiAnimation).toHaveBeenCalled();
  });

  it('GIVEN the editor WHEN invalid JSON is saved THEN it shows an error and saves nothing', async () => {
    const save = saveMock([]);
    const { user } = renderWithProviders(<MidiAnimationControls projectPublicId="proj-1" animations={[stored]} />, {
      apolloMocks: [save.mock],
    });
    await user.click(screen.getByRole('button', { name: 'Edit animations' }));

    fireEvent.change(await screen.findByRole('textbox', { name: 'LED animations' }), { target: { value: '{"a": 1}' } });
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByText('Not a valid JSON list of animations')).toBeInTheDocument();
    expect(save.result).not.toHaveBeenCalled();
  });

  it('GIVEN the editor WHEN it opens THEN it shows the stored animations without type names', async () => {
    const { user } = renderWithProviders(<MidiAnimationControls projectPublicId="proj-1" animations={[stored]} />, {
      apolloMocks: [],
    });

    await user.click(screen.getByRole('button', { name: 'Edit animations' }));

    const editor = await screen.findByRole<HTMLTextAreaElement>('textbox', { name: 'LED animations' });
    expect(JSON.parse(editor.value)).toEqual([marquee]);
  });

  it('GIVEN the editor WHEN a valid list is saved THEN it is sent', async () => {
    const replacement = { ...marquee, name: 'Other' };
    const save = saveMock([replacement]);
    const { user } = renderWithProviders(<MidiAnimationControls projectPublicId="proj-1" animations={[stored]} />, {
      apolloMocks: [save.mock, refetch],
    });
    await user.click(screen.getByRole('button', { name: 'Edit animations' }));

    fireEvent.change(await screen.findByRole('textbox', { name: 'LED animations' }), {
      target: { value: JSON.stringify([replacement]) },
    });
    await user.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => {
      expect(save.result).toHaveBeenCalledTimes(1);
    });
  });
});
