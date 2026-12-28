import { dmxStore } from '@/lib/dmx/dmx-store';
import { renderWithProviders } from '@/testhelpers/render-with-providers';
import { fireEvent, screen } from '@testing-library/react';
import { useState } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ShowDocument } from './show-document';
import ShowTimeline, { type ShowSelection } from './show-timeline';

const socket = vi.hoisted(() => ({ setShowTrack: vi.fn() }));

vi.mock('@/lib/dmx/dmx-socket-connector', () => ({
  getDmxWebsocketClient: () => socket,
}));

const show: ShowDocument = {
  publicId: 'show-1',
  name: 'Opening',
  durationMs: 10_000,
  beatsMs: [],
  audioClips: [
    {
      publicId: 'audio-1',
      fileName: 'intro.mp3',
      startMs: 0,
      durationMs: 10_000,
      beatsMs: [0, 2000, 4000],
      peaks: [0.5],
    },
  ],
  lightTracks: [
    {
      id: 'track-1',
      name: 'Front',
      clips: [{ id: 'clip-1', functionPublicId: 'fn-1', startMs: 1000, durationMs: 1000, followBeat: true }],
    },
    { id: 'track-2', name: 'Back', clips: [] },
  ],
  cues: [{ id: 'cue-1', name: 'Chorus', ms: 3000 }],
  stopRunningFunctions: false,
  startFunctionPublicIds: [],
  endFunctionPublicIds: [],
};

function renderTimeline(selection: ShowSelection = null, pixelsPerSecond = 100) {
  const onChange = vi.fn<(next: ShowDocument) => void>();
  const onSelect = vi.fn();
  const onSeek = vi.fn();
  const onZoom = vi.fn<(factor: number) => void>();
  const onSelectTrack = vi.fn<(trackId: string) => void>();
  const view = renderWithProviders(
    <ShowTimeline
      show={show}
      functionNames={new Map([['fn-1', 'Chase']])}
      pixelsPerSecond={pixelsPerSecond}
      playheadMs={0}
      selection={selection}
      selectedTrackId={null}
      onSelect={onSelect}
      onSelectTrack={onSelectTrack}
      onChange={onChange}
      onSeek={onSeek}
      onZoom={onZoom}
    />,
  );
  const lastChange = () => onChange.mock.calls.at(-1)?.[0];
  return { ...view, onChange, onSelect, onSelectTrack, onSeek, onZoom, lastChange };
}

/** Feeds every change back in, like the show manager does. */
function EditableTimeline() {
  const [current, setCurrent] = useState(show);
  return (
    <ShowTimeline
      show={current}
      functionNames={new Map([['fn-1', 'Chase']])}
      pixelsPerSecond={100}
      playheadMs={0}
      selection={null}
      selectedTrackId={null}
      onSelect={vi.fn()}
      onSelectTrack={vi.fn()}
      onChange={setCurrent}
      onSeek={vi.fn()}
      onZoom={vi.fn()}
    />
  );
}

const clipStart = (next: ShowDocument | undefined) => next?.lightTracks[0]?.clips[0]?.startMs;

describe('ShowTimeline', () => {
  beforeEach(() => {
    socket.setShowTrack.mockClear();
  });

  it('GIVEN a track WHEN Solo is clicked and Mute pressed with the keyboard THEN only that is sent', async () => {
    dmxStore.getState().setShowTracks({ solo: ['track-2'], muted: [] });
    const { user, onSelectTrack } = renderTimeline();

    await user.click(screen.getByRole('button', { name: 'Solo Front' }));
    screen.getByRole('button', { name: 'Mute Back' }).focus();
    await user.keyboard('{Enter}');

    expect(socket.setShowTrack.mock.calls).toEqual([
      ['track-1', { solo: true, muted: false }],
      ['track-2', { solo: true, muted: true }],
    ]);
    expect(onSelectTrack).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'Front' }));
    expect(onSelectTrack).toHaveBeenCalledWith('track-1');
  });

  it('GIVEN a soloed track WHEN rendered THEN its button is on and the other track is marked as silent', () => {
    dmxStore.getState().setShowTracks({ solo: ['track-2'], muted: [] });
    renderTimeline();

    expect(screen.getByRole('button', { name: 'Solo Back' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Solo Front' })).toHaveAttribute('aria-pressed', 'false');
    const silent = screen.getAllByTestId('show-light-lane').map(lane => lane.dataset.silent);
    expect(silent).toEqual(['true', 'false']);
  });

  it('GIVEN the default zoom WHEN rendered THEN the ruler marks whole seconds', () => {
    renderTimeline();

    expect(screen.getByText('0:01')).toBeDefined();
    expect(screen.queryByText(/^\d+:\d\d\.\d{3}$/)).toBeNull();
  });

  it('GIVEN the timeline zoomed all the way in WHEN rendered THEN the ruler marks every 10 ms', () => {
    renderTimeline(null, 6000);

    expect(screen.getByText('0:00.000')).toBeDefined();
    expect(screen.getByText('0:00.010')).toBeDefined();
  });

  it('GIVEN the timeline zoomed all the way in WHEN rendered THEN only marks near the visible part are drawn', () => {
    renderTimeline(null, 6000);

    // 40 s of lane at 10 ms would be 4000 marks.
    expect(screen.getAllByText(/^\d+:\d\d\.\d{3}$/).length).toBeLessThan(100);
  });

  it('GIVEN a light clip WHEN dragged near a beat THEN its start snaps onto the beat', () => {
    const { onSelect, lastChange } = renderTimeline();
    const clip = screen.getByRole('button', { name: 'Chase' });

    fireEvent.pointerDown(clip, { clientX: 0 });
    // 95 px at 100 px/s is 950 ms: 1950 ms lands within the 80 ms snap of the beat at 2000 ms.
    fireEvent.pointerMove(clip, { clientX: 95 });
    fireEvent.pointerUp(clip);

    expect(onSelect).toHaveBeenCalledWith({ kind: 'light', id: 'clip-1' });
    expect(lastChange()?.lightTracks[0]?.clips[0]?.startMs).toBe(2000);
  });

  it('GIVEN a light clip WHEN dragged near a beat with Shift held THEN it lands where the pointer is', () => {
    const { lastChange } = renderTimeline();
    const clip = screen.getByRole('button', { name: 'Chase' });

    fireEvent.pointerDown(clip, { clientX: 0 });
    fireEvent.pointerMove(clip, { clientX: 95, shiftKey: true });

    expect(clipStart(lastChange())).toBe(1950);
  });

  it('GIVEN a light clip WHEN its right edge is dragged near a beat with Shift held THEN it does not snap', () => {
    const { lastChange } = renderTimeline();
    const handle = screen.getByRole('button', { name: 'Chase' }).querySelector('[aria-hidden="true"]');
    if (!handle) throw new Error('resize handle missing');

    fireEvent.pointerDown(handle, { clientX: 0 });
    // -5 px: the end at 1950 ms would snap back onto the beat at 2000 ms.
    fireEvent.pointerMove(handle, { clientX: -5 });
    expect(lastChange()?.lightTracks[0]?.clips[0]?.durationMs).toBe(1000);
    fireEvent.pointerMove(handle, { clientX: -5, shiftKey: true });

    expect(lastChange()?.lightTracks[0]?.clips[0]?.durationMs).toBe(950);
  });

  it('GIVEN a cue WHEN dragged near a beat with Shift held THEN it does not snap', () => {
    const { lastChange } = renderTimeline();

    fireEvent.pointerDown(screen.getByRole('button', { name: 'Chorus' }), { clientX: 0 });
    fireEvent.pointerMove(window, { clientX: 95, shiftKey: true });

    expect(lastChange()?.cues[0]?.ms).toBe(3950);
  });

  it.each([
    [100, 2000],
    [6000, 1010],
  ])('GIVEN a focused clip at %i px/s WHEN ArrowRight is pressed THEN it moves one ruler step', (zoom, startMs) => {
    const { lastChange, onSelect } = renderTimeline(null, zoom);

    fireEvent.keyDown(screen.getByRole('button', { name: 'Chase' }), { key: 'ArrowRight' });

    expect(clipStart(lastChange())).toBe(startMs);
    expect(onSelect).toHaveBeenCalledWith({ kind: 'light', id: 'clip-1' });
  });

  it('GIVEN a clip closer to the start than one step WHEN ArrowLeft is pressed THEN it stops at 0', () => {
    // 30 px/s: one ruler step is 2 s, more than the clip's 1 s start.
    const { lastChange } = renderTimeline(null, 30);

    fireEvent.keyDown(screen.getByRole('button', { name: 'Chase' }), { key: 'ArrowLeft' });

    expect(clipStart(lastChange())).toBe(0);
  });

  it.each([{ altKey: true }, { ctrlKey: true }, { metaKey: true }])(
    'GIVEN a focused clip WHEN an arrow is pressed with %o THEN the clip is left alone for the browser shortcut',
    modifier => {
      const { onChange } = renderTimeline();

      const handled = fireEvent.keyDown(screen.getByRole('button', { name: 'Chase' }), {
        key: 'ArrowLeft',
        ...modifier,
      });

      expect(onChange).not.toHaveBeenCalled();
      expect(handled).toBe(true);
    },
  );

  it('GIVEN a clip being dragged WHEN an arrow is pressed THEN the key does not edit it', () => {
    const { onChange } = renderTimeline();
    const clip = screen.getByRole('button', { name: 'Chase' });

    fireEvent.pointerDown(clip, { clientX: 0 });
    fireEvent.keyDown(clip, { key: 'ArrowRight' });

    expect(onChange).not.toHaveBeenCalled();
  });

  it('GIVEN a 1 s clip WHEN Shift+ArrowRight or Shift+ArrowLeft is pressed THEN it gets one step longer, or shorter but not below the minimum', () => {
    const { lastChange } = renderTimeline();
    const clip = screen.getByRole('button', { name: 'Chase' });

    fireEvent.keyDown(clip, { key: 'ArrowRight', shiftKey: true });
    expect(lastChange()?.lightTracks[0]?.clips[0]).toMatchObject({ startMs: 1000, durationMs: 2000 });
    fireEvent.keyDown(clip, { key: 'ArrowLeft', shiftKey: true });

    expect(lastChange()?.lightTracks[0]?.clips[0]).toMatchObject({ startMs: 1000, durationMs: 100 });
  });

  it('GIVEN a clip on the first track WHEN ArrowUp and ArrowDown are pressed THEN only ArrowDown moves it to the next track', () => {
    const { onChange, lastChange } = renderTimeline();
    const clip = screen.getByRole('button', { name: 'Chase' });

    fireEvent.keyDown(clip, { key: 'ArrowUp' });
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.keyDown(clip, { key: 'ArrowDown' });

    expect(lastChange()?.lightTracks.map(track => track.clips.map(c => [c.id, c.startMs]))).toEqual([
      [],
      [['clip-1', 1000]],
    ]);
  });

  it('GIVEN a focused clip WHEN moved to another track by keyboard THEN it keeps the focus', () => {
    const { container } = renderWithProviders(<EditableTimeline />);
    screen.getByRole('button', { name: 'Chase' }).focus();

    fireEvent.keyDown(screen.getByRole('button', { name: 'Chase' }), { key: 'ArrowDown' });

    const moved = screen.getByRole('button', { name: 'Chase' });
    expect(container.querySelector('[data-track-id="track-2"]')).toContainElement(moved);
    expect(moved).toHaveFocus();
  });

  it('GIVEN a light clip WHEN its right edge is dragged far from beats THEN only its length changes', () => {
    const { lastChange } = renderTimeline();
    const handle = screen.getByRole('button', { name: 'Chase' }).querySelector('[aria-hidden="true"]');
    if (!handle) throw new Error('resize handle missing');

    fireEvent.pointerDown(handle, { clientX: 0 });
    fireEvent.pointerMove(handle, { clientX: 50 });

    expect(lastChange()?.lightTracks[0]?.clips[0]).toMatchObject({ startMs: 1000, durationMs: 1500 });
  });

  it('GIVEN a light clip WHEN shrunk below the minimum THEN it keeps the minimum length', () => {
    const { lastChange } = renderTimeline();
    const handle = screen.getByRole('button', { name: 'Chase' }).querySelector('[aria-hidden="true"]');
    if (!handle) throw new Error('resize handle missing');

    fireEvent.pointerDown(handle, { clientX: 0 });
    fireEvent.pointerMove(handle, { clientX: -500 });

    expect(lastChange()?.lightTracks[0]?.clips[0]?.durationMs).toBe(100);
  });

  it.each([
    { where: 'far from beats', deltaPx: 50, shiftKey: false, startMs: 1500, durationMs: 500 },
    { where: 'near a beat', deltaPx: -93, shiftKey: false, startMs: 0, durationMs: 2000 },
    { where: 'near a beat with Shift held', deltaPx: -93, shiftKey: true, startMs: 70, durationMs: 1930 },
    { where: 'before the timeline start', deltaPx: -500, shiftKey: true, startMs: 0, durationMs: 2000 },
    { where: 'past the right edge', deltaPx: 500, shiftKey: false, startMs: 1900, durationMs: 100 },
  ])(
    'GIVEN a light clip ending at 2 s WHEN its left edge is dragged $where THEN it starts at $startMs ms and still ends at 2 s',
    ({ deltaPx, shiftKey, startMs, durationMs }) => {
      const { onSelect, lastChange } = renderTimeline();

      fireEvent.pointerDown(screen.getByTestId('show-clip-resize-start'), { clientX: 0 });
      fireEvent.pointerMove(window, { clientX: deltaPx, shiftKey });

      expect(onSelect).toHaveBeenCalledWith({ kind: 'light', id: 'clip-1' });
      expect(lastChange()?.lightTracks[0]?.clips[0]).toMatchObject({ startMs, durationMs });
    },
  );

  it('GIVEN an audio clip WHEN dragged THEN it moves on the audio track and its beats with it', () => {
    const { onSelect, lastChange } = renderTimeline();
    const clip = screen.getByRole('button', { name: 'intro.mp3' });

    fireEvent.pointerDown(clip, { clientX: 0 });
    fireEvent.pointerMove(clip, { clientX: 130 });

    expect(onSelect).toHaveBeenCalledWith({ kind: 'audio', id: 'audio-1' });
    expect(lastChange()?.audioClips[0]?.startMs).toBe(1300);
  });

  it('GIVEN an audio clip with a beat near its start WHEN dragged slowly THEN its own beats do not hold it back', () => {
    const { lastChange } = renderTimeline();
    const clip = screen.getByRole('button', { name: 'intro.mp3' });

    fireEvent.pointerDown(clip, { clientX: 0 });
    // 3 px = 30 ms: its own beat at 0 ms would pull the start back to 0.
    fireEvent.pointerMove(clip, { clientX: 3 });

    expect(lastChange()?.audioClips[0]?.startMs).toBe(30);
  });

  it('GIVEN a drag WHEN the pointer is cancelled THEN later moves no longer change anything', () => {
    const { onChange } = renderTimeline();
    const clip = screen.getByRole('button', { name: 'Chase' });

    fireEvent.pointerDown(clip, { clientX: 0 });
    fireEvent.pointerCancel(clip);
    fireEvent.pointerMove(clip, { clientX: 300 });

    expect(onChange).not.toHaveBeenCalled();
  });

  it('GIVEN a focused clip WHEN Enter is pressed THEN it is selected', () => {
    const { onSelect } = renderTimeline();

    fireEvent.keyDown(screen.getByRole('button', { name: 'Chase' }), { key: 'Enter' });

    expect(onSelect).toHaveBeenCalledWith({ kind: 'light', id: 'clip-1' });
  });

  it('GIVEN a selected light clip WHEN Delete is pressed THEN it is removed and the selection cleared', () => {
    const { onSelect, lastChange } = renderTimeline({ kind: 'light', id: 'clip-1' });

    fireEvent.keyDown(window, { key: 'Delete' });

    expect(lastChange()?.lightTracks[0]?.clips).toEqual([]);
    expect(onSelect).toHaveBeenCalledWith(null);
  });

  it('GIVEN a selected light clip WHEN Delete is typed in a text field THEN the clip stays', () => {
    const { onChange } = renderTimeline({ kind: 'light', id: 'clip-1' });
    const field = document.createElement('input');
    document.body.append(field);

    fireEvent.keyDown(field, { key: 'Delete' });

    expect(onChange).not.toHaveBeenCalled();
    field.remove();
  });

  it('GIVEN a selected audio clip WHEN Delete is pressed THEN nothing is removed', () => {
    const { onChange } = renderTimeline({ kind: 'audio', id: 'audio-1' });

    fireEvent.keyDown(window, { key: 'Delete' });

    expect(onChange).not.toHaveBeenCalled();
  });

  it('GIVEN a light clip WHEN dragged over another light track THEN it moves there and keeps its timing', () => {
    const { container, lastChange } = renderTimeline();
    const backLane = container.querySelector('[data-track-id="track-2"]');
    if (!backLane) throw new Error('lane missing');
    // jsdom has no layout; pretend the pointer is over the second track.
    document.elementsFromPoint = () => [backLane];
    const clip = screen.getByRole('button', { name: 'Chase' });

    fireEvent.pointerDown(clip, { clientX: 0, clientY: 0 });
    fireEvent.pointerMove(clip, { clientX: 0, clientY: 60 });

    expect(lastChange()?.lightTracks.map(track => track.clips.map(c => [c.id, c.startMs]))).toEqual([
      [],
      [['clip-1', 1000]],
    ]);
    Reflect.deleteProperty(document, 'elementsFromPoint');
  });

  it('GIVEN a cue WHEN pressed THEN it is selected and the show jumps to it', () => {
    const { onSelect, onSeek } = renderTimeline();

    fireEvent.pointerDown(screen.getByRole('button', { name: 'Chorus' }), { clientX: 0 });

    expect(onSelect).toHaveBeenCalledWith({ kind: 'cue', id: 'cue-1' });
    expect(onSeek).toHaveBeenCalledExactlyOnceWith(3000);
  });

  it('GIVEN a cue WHEN dragged near a beat THEN it snaps onto the beat', () => {
    const { lastChange } = renderTimeline();
    const cue = screen.getByRole('button', { name: 'Chorus' });

    fireEvent.pointerDown(cue, { clientX: 0 });
    // 95 px at 100 px/s: 3950 ms snaps to the beat at 4000 ms.
    fireEvent.pointerMove(window, { clientX: 95 });

    expect(lastChange()?.cues).toEqual([{ id: 'cue-1', name: 'Chorus', ms: 4000 }]);
  });

  it('GIVEN a selected cue WHEN Delete is pressed THEN it is removed', () => {
    const { lastChange } = renderTimeline({ kind: 'cue', id: 'cue-1' });

    fireEvent.keyDown(window, { key: 'Delete' });

    expect(lastChange()?.cues).toEqual([]);
    expect(lastChange()?.lightTracks[0]?.clips).toHaveLength(1);
  });

  it('GIVEN the timeline WHEN the wheel turns up and down THEN it zooms in and out instead of scrolling', () => {
    const { onZoom } = renderTimeline();
    const scroll = screen.getByLabelText('Timeline').closest('[class*="scroll"]');
    if (!scroll) throw new Error('scroll area missing');

    const scrolledUp = fireEvent.wheel(scroll, { deltaY: -100 });
    fireEvent.wheel(scroll, { deltaY: 100 });

    expect(scrolledUp).toBe(false);
    const [[zoomIn], [zoomOut]] = onZoom.mock.calls;
    expect(zoomIn).toBeGreaterThan(1);
    expect(zoomOut).toBeLessThan(1);
  });

  it('GIVEN the timeline WHEN the wheel turns with Shift or sideways THEN it scrolls instead of zooming', () => {
    const { onZoom } = renderTimeline();
    const scroll = screen.getByLabelText('Timeline').closest('[class*="scroll"]');
    if (!scroll) throw new Error('scroll area missing');

    fireEvent.wheel(scroll, { deltaY: 100, shiftKey: true });
    fireEvent.wheel(scroll, { deltaX: 100, deltaY: 10 });

    expect(onZoom).not.toHaveBeenCalled();
  });

  it('GIVEN the marker WHEN dragged along the ruler and back THEN it follows and seeks once on release', () => {
    const { onSeek } = renderTimeline();
    const ruler = screen.getByLabelText('Timeline');
    const marker = screen.getByTestId('show-playhead');

    fireEvent.pointerDown(ruler, { clientX: 300 });
    fireEvent.pointerMove(window, { clientX: 500 });
    expect(marker).toHaveStyle({ left: '500px' });
    fireEvent.pointerMove(window, { clientX: 200 });
    expect(marker).toHaveStyle({ left: '200px' });
    expect(onSeek).not.toHaveBeenCalled();
    fireEvent.pointerUp(window);

    // 200 px at 100 px/s.
    expect(onSeek).toHaveBeenCalledExactlyOnceWith(2000);
    expect(marker).toHaveStyle({ left: '0px' });
  });
});
