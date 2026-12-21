'use client';

import { useDmxStore } from '@/lib/dmx/dmx-store';
import { useTranslation } from '@/lib/i18n/use-translation';
import {
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import {
  audibleTrackIds,
  formatShowTime,
  formatShowTimeMs,
  moveAudioClip,
  moveLightClipToTrack,
  removeCue,
  removeLightClip,
  SHOW_MIN_CLIP_MS,
  showBeatsMs,
  showDurationMs,
  snapToBeat,
  updateCue,
  updateLightClip,
  type ShowAudioClip,
  type ShowDocument,
  type ShowLightClip,
} from './show-document';
import classes from './show-timeline.module.css';
import ShowTrackLabel from './show-track-label';

/** Same as the label column in show-timeline.module.css. */
const LABEL_WIDTH_PX = 140;
/** Clip edges lock onto a beat this close on screen, whatever the zoom. */
const SNAP_PX = 8;
const MIN_TICK_SPACING_PX = 60;
const TICK_STEPS_MS = [10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10_000, 15_000, 30_000, 60_000, 120_000, 300_000];
/** Width assumed before the timeline is laid out (and in tests, which have no layout). */
const FALLBACK_VIEWPORT_PX = 2000;
/** Room after the last clip to drag clips further out. */
export const TIMELINE_TAIL_MS = 30_000;
const MS_PER_SECOND = 1000;
/** One mouse-wheel notch (about 100 px) zooms by about a fifth. */
const WHEEL_ZOOM_PER_PX = 0.002;
const WHEEL_LINE_PX = 16;
const ARROW_DIRECTION: Partial<Record<string, -1 | 1>> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -1, ArrowDown: 1 };
const hasCommandModifier = (event: KeyboardEvent<HTMLElement>) => event.altKey || event.ctrlKey || event.metaKey;
const CLIP_KEY_SHORTCUTS = 'ArrowLeft ArrowRight Shift+ArrowLeft Shift+ArrowRight ArrowUp ArrowDown';

type SelectionKind = 'light' | 'audio' | 'cue';

export type ShowSelection = { kind: SelectionKind; id: string } | null;

type Drag = {
  kind: 'move' | 'resize' | 'resizeStart' | 'audio' | 'scrub' | 'cue';
  id: string;
  originX: number;
  startMs: number;
  durationMs: number;
};

type ShowTimelineProperties = {
  show: ShowDocument;
  functionNames: ReadonlyMap<string, string>;
  pixelsPerSecond: number;
  playheadMs: number;
  selection: ShowSelection;
  selectedTrackId: string | null;
  onSelect: (selection: ShowSelection) => void;
  onSelectTrack: (trackId: string) => void;
  /** `drag` is the same object for every change of one drag, so it can be undone as one step. */
  onChange: (show: ShowDocument, drag?: object) => void;
  onSeek: (ms: number) => void;
  onZoom: (factor: number) => void;
};

const ShowTimeline = ({
  show,
  functionNames,
  pixelsPerSecond,
  playheadMs,
  selection,
  selectedTrackId,
  onSelect,
  onSelectTrack,
  onChange,
  onSeek,
  onZoom,
}: ShowTimelineProperties) => {
  const { t } = useTranslation();
  const dragRef = useRef<Drag | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  // The time under the cursor when the wheel zoomed, kept under it once the new zoom is laid out.
  const zoomAnchorRef = useRef<{ ms: number; offsetPx: number } | null>(null);
  const pendingFocusRef = useRef<string | null>(null);
  const [dragging, setDragging] = useState(false);
  // The marker while it is dragged; the seek itself waits for release, so a playing show jumps once.
  const [scrubMs, setScrubMs] = useState<number | null>(null);
  const [viewport, setViewport] = useState({ left: 0, width: 0 });
  const markerMs = scrubMs ?? playheadMs;
  const beatsMs = showBeatsMs(show);
  const showTracks = useDmxStore(state => state.showTracks);
  const audible = audibleTrackIds(show.lightTracks, showTracks);
  const isSelected = (kind: SelectionKind, id: string) => selection?.kind === kind && selection.id === id;
  const toPx = (ms: number) => (ms / MS_PER_SECOND) * pixelsPerSecond;
  const toMs = (px: number) => (px / pixelsPerSecond) * MS_PER_SECOND;
  const snapMs = (ms: number, grid: readonly number[] = beatsMs) => snapToBeat(ms, grid, toMs(SNAP_PX));
  const widthPx = toPx(showDurationMs(show) + TIMELINE_TAIL_MS);
  const tickStepMs = TICK_STEPS_MS.find(step => toPx(step) >= MIN_TICK_SPACING_PX) ?? 300_000;
  // Only the marks around the visible part: zoomed in to 10 ms a long show would have tens of thousands.
  const screenPx = viewport.width || FALLBACK_VIEWPORT_PX;
  const ticks = tickRange(
    tickStepMs,
    toMs(viewport.left - LABEL_WIDTH_PX - screenPx),
    toMs(Math.min(widthPx, viewport.left + 2 * screenPx)),
  );
  const tickLabel = tickStepMs >= MS_PER_SECOND ? formatShowTime : formatShowTimeMs;

  const startDrag = (drag: Omit<Drag, 'originX'>, event: PointerEvent<HTMLElement>) => {
    event.stopPropagation();
    dragRef.current = { ...drag, originX: event.clientX };
    setDragging(true);
  };

  const moveClip = (drag: Drag, place: (ms: number) => number, deltaMs: number, clientX: number, clientY: number) => {
    const startMs = Math.max(0, Math.round(place(drag.startMs + deltaMs)));
    const moved = updateLightClip(show, drag.id, { startMs });
    const trackId = lightTrackAt(clientX, clientY);
    onChange(trackId ? moveLightClipToTrack(moved, drag.id, trackId) : moved, drag);
    if (trackId) onSelectTrack(trackId);
  };

  const resizeClipStart = (drag: Drag, place: (ms: number) => number, deltaMs: number) => {
    const endMs = drag.startMs + drag.durationMs;
    const startMs = Math.round(Math.max(0, Math.min(endMs - SHOW_MIN_CLIP_MS, place(drag.startMs + deltaMs))));
    onChange(updateLightClip(show, drag.id, { startMs, durationMs: endMs - startMs }), drag);
  };

  /** `free` (Shift held) places at the pointer instead of snapping to a beat. */
  const dragTo = (clientX: number, clientY: number, free: boolean) => {
    const drag = dragRef.current;
    if (!drag) return;
    const deltaMs = toMs(clientX - drag.originX);
    const place = (ms: number, grid?: readonly number[]) => (free ? ms : snapMs(ms, grid));
    if (drag.kind === 'scrub') {
      setScrubMs(Math.max(0, Math.round(drag.startMs + deltaMs)));
    } else if (drag.kind === 'cue') {
      onChange(updateCue(show, drag.id, { ms: Math.max(0, Math.round(place(drag.startMs + deltaMs))) }), drag);
    } else if (drag.kind === 'audio') {
      // Its own beats move with it; snapping to them would hold it in place.
      const others = showBeatsMs({ ...show, audioClips: show.audioClips.filter(clip => clip.publicId !== drag.id) });
      onChange(moveAudioClip(show, drag.id, place(drag.startMs + deltaMs, others)), drag);
    } else if (drag.kind === 'move') {
      moveClip(drag, place, deltaMs, clientX, clientY);
    } else if (drag.kind === 'resizeStart') {
      resizeClipStart(drag, place, deltaMs);
    } else {
      const endMs = place(drag.startMs + drag.durationMs + deltaMs);
      onChange(
        updateLightClip(show, drag.id, { durationMs: Math.round(Math.max(SHOW_MIN_CLIP_MS, endMs - drag.startMs)) }),
        drag,
      );
    }
  };

  const onDragEnd = useEffectEvent(() => {
    if (dragRef.current?.kind === 'scrub' && scrubMs !== null) onSeek(scrubMs);
    dragRef.current = null;
    setDragging(false);
    setScrubMs(null);
  });

  // Followed on the window: a clip dragged onto another track is a new element, so its own pointer events stop.
  const onWindowPointerMove = useEffectEvent((event: globalThis.PointerEvent) => {
    dragTo(event.clientX, event.clientY, event.shiftKey);
  });
  useEffect(() => {
    if (!dragging) return;
    const move = (event: globalThis.PointerEvent) => {
      onWindowPointerMove(event);
    };
    const end = () => {
      onDragEnd();
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
    };
  }, [dragging]);

  const onWindowKeyDown = useEffectEvent((event: globalThis.KeyboardEvent) => {
    if (selection === null || selection.kind === 'audio') return;
    if ((event.key !== 'Delete' && event.key !== 'Backspace') || isTextEntry(event.target)) return;
    event.preventDefault();
    onChange(selection.kind === 'cue' ? removeCue(show, selection.id) : removeLightClip(show, selection.id));
    onSelect(null);
  });
  useEffect(() => {
    const keyDown = (event: globalThis.KeyboardEvent) => {
      onWindowKeyDown(event);
    };
    window.addEventListener('keydown', keyDown);
    return () => {
      window.removeEventListener('keydown', keyDown);
    };
  }, []);

  const onWheel = useEffectEvent((event: WheelEvent) => {
    const scroll = scrollRef.current;
    // Shift and sideways swipes keep scrolling the timeline.
    if (!scroll || event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
    event.preventDefault();
    const offsetPx = event.clientX - scroll.getBoundingClientRect().left;
    zoomAnchorRef.current = { ms: toMs(scroll.scrollLeft + offsetPx - LABEL_WIDTH_PX), offsetPx };
    const deltaPx = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? event.deltaY * WHEEL_LINE_PX : event.deltaY;
    onZoom(Math.exp(-deltaPx * WHEEL_ZOOM_PER_PX));
  });
  useEffect(() => {
    const scroll = scrollRef.current;
    if (!scroll) return;
    const wheel = (event: WheelEvent) => {
      onWheel(event);
    };
    // Not passive, so the page does not scroll while the timeline zooms.
    scroll.addEventListener('wheel', wheel, { passive: false });
    return () => {
      scroll.removeEventListener('wheel', wheel);
    };
  }, []);
  const measureViewport = useEffectEvent(() => {
    const scroll = scrollRef.current;
    if (scroll) setViewport({ left: scroll.scrollLeft, width: scroll.clientWidth });
  });
  useEffect(() => {
    const scroll = scrollRef.current;
    const measure = () => {
      measureViewport();
    };
    measure();
    // The container, not the window: a panel opening beside it changes its width too.
    const resize = new ResizeObserver(measure);
    if (scroll) resize.observe(scroll);
    scroll?.addEventListener('scroll', measure, { passive: true });
    return () => {
      resize.disconnect();
      scroll?.removeEventListener('scroll', measure);
    };
  }, []);
  useLayoutEffect(() => {
    const anchor = zoomAnchorRef.current;
    const scroll = scrollRef.current;
    if (!anchor || !scroll) return;
    scroll.scrollLeft = LABEL_WIDTH_PX + (anchor.ms / MS_PER_SECOND) * pixelsPerSecond - anchor.offsetPx;
    zoomAnchorRef.current = null;
    // Now, before paint: waiting for the scroll event would draw one frame of ticks around the old position.
    setViewport({ left: scroll.scrollLeft, width: scroll.clientWidth });
  }, [pixelsPerSecond]);

  const onActivate = (activate: () => void) => (event: KeyboardEvent<HTMLElement>) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    activate();
  };

  /** ←/→ move a clip one ruler step, Shift+←/→ change its length, ↑/↓ move it to the next track. */
  const clipKeyChange = (event: KeyboardEvent<HTMLElement>, trackIndex: number, clip: ShowLightClip) => {
    const direction = ARROW_DIRECTION[event.key];
    if (direction === undefined) return null;
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      const target = show.lightTracks[trackIndex + direction];
      return target ? moveLightClipToTrack(show, clip.id, target.id) : null;
    }
    const stepMs = direction * tickStepMs;
    return event.shiftKey
      ? updateLightClip(show, clip.id, { durationMs: Math.max(SHOW_MIN_CLIP_MS, clip.durationMs + stepMs) })
      : updateLightClip(show, clip.id, { startMs: Math.max(0, clip.startMs + stepMs) });
  };

  const onClipArrowKey = (trackIndex: number, clip: ShowLightClip, event: KeyboardEvent<HTMLElement>) => {
    // Alt/Ctrl/Meta+arrow belong to the browser and OS; during a drag the next pointer move would undo the key.
    if (hasCommandModifier(event) || dragRef.current !== null) return;
    const changed = clipKeyChange(event, trackIndex, clip);
    if (ARROW_DIRECTION[event.key] !== undefined) event.preventDefault();
    if (!changed) return;
    const track = changed.lightTracks.find(candidate => candidate.clips.some(c => c.id === clip.id));
    pendingFocusRef.current = clip.id;
    onChange(changed);
    if (track) onSelectTrack(track.id);
    onSelect({ kind: 'light', id: clip.id });
  };

  // A clip moved to another track is a new element; give it back the focus it had.
  useLayoutEffect(() => {
    const clipId = pendingFocusRef.current;
    if (clipId === null) return;
    pendingFocusRef.current = null;
    const element = scrollRef.current?.querySelector(`[data-clip-id="${CSS.escape(clipId)}"]`);
    if (element instanceof HTMLElement) element.focus();
  });

  /** Pressing on the ruler puts the marker there; dragging moves it on. */
  const startScrub = (event: PointerEvent<HTMLDivElement>) => {
    const ms = Math.max(0, Math.round(toMs(event.clientX - event.currentTarget.getBoundingClientRect().left)));
    setScrubMs(ms);
    startDrag({ kind: 'scrub', id: '', startMs: ms, durationMs: 0 }, event);
  };

  const clipBox = (startMs: number, durationMs: number): CSSProperties => ({
    left: toPx(startMs),
    width: Math.max(4, toPx(durationMs)),
  });

  return (
    // Blur first: selecting another clip unmounts the clip settings before a typed time could commit on its own blur.
    <div ref={scrollRef} className={classes.scroll} onPointerDownCapture={blurTextEntry}>
      <div className={classes.content} style={{ width: LABEL_WIDTH_PX + widthPx }}>
        <div className={`${classes.row} ${classes.rulerRow}`}>
          <div className={classes.label} />
          <div
            className={`${classes.lane} ${classes.ruler}`}
            aria-label={t({ id: 'ShowManager.timeline', defaultMessage: 'Timeline' })}
            onPointerDown={startScrub}
          >
            <div className={classes.playheadGrip} style={{ left: toPx(markerMs) }} aria-hidden />
            {ticks.map(ms => (
              <span key={ms} className={classes.tick} style={{ left: toPx(ms) }}>
                {tickLabel(ms)}
              </span>
            ))}
          </div>
        </div>
        <div className={classes.row}>
          <div className={classes.label}>{t({ id: 'ShowManager.audioTrack', defaultMessage: 'Audio' })}</div>
          <div className={classes.lane}>
            {show.audioClips.map(clip => (
              <div
                key={clip.publicId}
                role="button"
                tabIndex={0}
                aria-label={clip.fileName}
                aria-pressed={isSelected('audio', clip.publicId)}
                className={`${classes.clip} ${classes.audioClip} ${isSelected('audio', clip.publicId) ? classes.clipSelected : ''}`}
                style={clipBox(clip.startMs, clip.durationMs)}
                onPointerDown={event => {
                  onSelect({ kind: 'audio', id: clip.publicId });
                  startDrag(
                    { kind: 'audio', id: clip.publicId, startMs: clip.startMs, durationMs: clip.durationMs },
                    event,
                  );
                }}
                onKeyDown={onActivate(() => {
                  onSelect({ kind: 'audio', id: clip.publicId });
                })}
              >
                <Waveform clip={clip} />
                {clip.fileName}
              </div>
            ))}
            {show.cues.map(cue => (
              <div
                key={cue.id}
                role="button"
                tabIndex={0}
                aria-label={cue.name}
                aria-pressed={isSelected('cue', cue.id)}
                className={`${classes.cue} ${isSelected('cue', cue.id) ? classes.cueSelected : ''}`}
                style={{ left: toPx(cue.ms) }}
                data-testid="show-cue"
                onPointerDown={event => {
                  onSelect({ kind: 'cue', id: cue.id });
                  onSeek(cue.ms);
                  startDrag({ kind: 'cue', id: cue.id, startMs: cue.ms, durationMs: 0 }, event);
                }}
                onKeyDown={onActivate(() => {
                  onSelect({ kind: 'cue', id: cue.id });
                  onSeek(cue.ms);
                })}
              >
                {cue.name}
              </div>
            ))}
          </div>
        </div>
        {show.lightTracks.map((track, trackIndex) => (
          <div key={track.id} className={classes.row}>
            <ShowTrackLabel
              track={track}
              selected={track.id === selectedTrackId}
              onSelect={() => {
                onSelectTrack(track.id);
              }}
            />
            <div
              className={`${classes.lane} ${audible.has(track.id) ? '' : classes.laneSilent}`}
              data-track-id={track.id}
              data-silent={!audible.has(track.id)}
              data-testid="show-light-lane"
            >
              {track.clips.map(clip => (
                <div
                  key={clip.id}
                  role="button"
                  tabIndex={0}
                  aria-pressed={isSelected('light', clip.id)}
                  aria-label={functionNames.get(clip.functionPublicId) ?? clip.functionPublicId}
                  aria-keyshortcuts={CLIP_KEY_SHORTCUTS}
                  data-clip-id={clip.id}
                  className={`${classes.clip} ${isSelected('light', clip.id) ? classes.clipSelected : ''}`}
                  style={clipBox(clip.startMs, clip.durationMs)}
                  onPointerDown={event => {
                    onSelectTrack(track.id);
                    onSelect({ kind: 'light', id: clip.id });
                    startDrag({ kind: 'move', id: clip.id, startMs: clip.startMs, durationMs: clip.durationMs }, event);
                  }}
                  onKeyDown={event => {
                    onActivate(() => {
                      onSelectTrack(track.id);
                      onSelect({ kind: 'light', id: clip.id });
                    })(event);
                    onClipArrowKey(trackIndex, clip, event);
                  }}
                >
                  {functionNames.get(clip.functionPublicId) ?? '?'}
                  <div
                    className={classes.resize}
                    aria-hidden
                    onPointerDown={event => {
                      onSelect({ kind: 'light', id: clip.id });
                      startDrag(
                        { kind: 'resize', id: clip.id, startMs: clip.startMs, durationMs: clip.durationMs },
                        event,
                      );
                    }}
                  />
                  <div
                    className={classes.resizeStart}
                    aria-hidden
                    data-testid="show-clip-resize-start"
                    onPointerDown={event => {
                      onSelect({ kind: 'light', id: clip.id });
                      startDrag(
                        { kind: 'resizeStart', id: clip.id, startMs: clip.startMs, durationMs: clip.durationMs },
                        event,
                      );
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        ))}
        <div className={classes.overlay} style={{ left: LABEL_WIDTH_PX, width: widthPx }} aria-hidden>
          {[...new Set(beatsMs)].map(beat => (
            <div key={beat} className={classes.beat} style={{ left: toPx(beat) }} data-testid="show-beat" />
          ))}
          {show.cues.map(cue => (
            <div key={cue.id} className={classes.cueLine} style={{ left: toPx(cue.ms) }} />
          ))}
          <div className={classes.playhead} style={{ left: toPx(markerMs) }} data-testid="show-playhead" />
        </div>
      </div>
    </div>
  );
};

/** The light track lane under a screen point, if any; jsdom has no hit testing. */
function lightTrackAt(clientX: number, clientY: number): string | undefined {
  if (typeof document.elementsFromPoint !== 'function') return undefined;
  const lane = document
    .elementsFromPoint(clientX, clientY)
    .map(element => element.closest<HTMLElement>('[data-track-id]'))
    .find(element => element !== null);
  return lane?.dataset.trackId;
}

/** Multiples of `stepMs` from `fromMs` (clamped to 0) up to, not including, `toMs`. */
function tickRange(stepMs: number, fromMs: number, toMs: number): number[] {
  const first = Math.max(0, Math.ceil(fromMs / stepMs));
  const count = Math.max(0, Math.ceil(toMs / stepMs) - first);
  return Array.from({ length: count }, (_, index) => (first + index) * stepMs);
}

// Delete in a text field edits the text, not the timeline.
function isTextEntry(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
  );
}

function blurTextEntry() {
  const focused = document.activeElement;
  if (focused instanceof HTMLElement && isTextEntry(focused)) focused.blur();
}

/** Mirrored peak envelope; one SVG unit per peak, stretched to the clip. */
const Waveform = ({ clip }: { clip: ShowAudioClip }) => {
  const top = clip.peaks.map((peak, index) => `${index},${0.5 - peak / 2}`);
  const bottom = clip.peaks.map((peak, index) => `${index},${0.5 + peak / 2}`).reverse();
  return (
    <svg className={classes.waveform} viewBox={`0 0 ${Math.max(1, clip.peaks.length)} 1`} preserveAspectRatio="none">
      <polygon points={[...top, ...bottom].join(' ')} />
    </svg>
  );
};

export default ShowTimeline;
