import type { MidiFeedbackValues } from '@/app/[locale]/midiMapping/_components/midi-mapping-entry-values';
import type {
  VirtualConsoleAudioBarInput,
  VirtualConsoleBeatBarInput,
  VirtualConsoleControlInput,
  VirtualConsoleInput,
} from '@/shared/types/graphql/graphql';
import {
  VirtualConsoleAudioBarMode as GqlVirtualConsoleAudioBarMode,
  VirtualConsoleButtonMode as GqlVirtualConsoleButtonMode,
  VirtualConsoleControlType as GqlVirtualConsoleControlType,
  VirtualConsoleMasterMode as GqlVirtualConsoleMasterMode,
  VirtualConsoleSliderOrientation as GqlVirtualConsoleSliderOrientation,
  VirtualConsoleSliderValueType as GqlVirtualConsoleSliderValueType,
} from '@/shared/types/graphql/graphql';
import {
  VIRTUAL_CONSOLE_DEFAULT_FONT_FAMILY,
  VIRTUAL_CONSOLE_DEFAULT_FONT_SIZE,
  VIRTUAL_CONSOLE_DEFAULT_FONT_WEIGHT,
} from './virtual-console-fonts';

export const VIRTUAL_CONSOLE_SCHEMA_VERSION = 1;
export const VIRTUAL_CONSOLE_DEFAULT_WIDTH = 1280;
export const VIRTUAL_CONSOLE_DEFAULT_HEIGHT = 720;
export const VIRTUAL_CONSOLE_CONTROL_SIZE_MIN = 8;
export const VIRTUAL_CONSOLE_DEFAULT_SNAP = 1;
export const VIRTUAL_CONSOLE_SNAP_MIN = 1;
export const VIRTUAL_CONSOLE_SNAP_MAX = 128;
export const VIRTUAL_CONSOLE_PALETTE_MIME = 'application/x-virtual-console-control';
export const VIRTUAL_CONSOLE_FRAME_HEADER_PADDING_Y = 4;
export const VIRTUAL_CONSOLE_AUDIO_BANDS_MIN = 1;
export const VIRTUAL_CONSOLE_AUDIO_BANDS_MAX = 16;
export const VIRTUAL_CONSOLE_AUDIO_DEFAULT_BANDS = 8;
const VIRTUAL_CONSOLE_BEAT_DEFAULT_THRESHOLD = 20;
export const VIRTUAL_CONSOLE_BEAT_DEFAULT_TIMING: VirtualConsoleBeatTiming = { fadeIn: 0, hold: 40, fadeOut: 60 };

export const VIRTUAL_CONSOLE_RESIZE_HANDLES = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'] as const;

export type VirtualConsoleResizeHandle = (typeof VIRTUAL_CONSOLE_RESIZE_HANDLES)[number];

export type VirtualConsoleControlType =
  'frame' | 'slider' | 'button' | 'audioTriggers' | 'globalTap' | 'globalFade' | 'masterDimmer' | 'show';

export type VirtualConsoleMasterMode = 'grandmaster' | 'submaster';

export const VIRTUAL_CONSOLE_FADE_POSITION_MAX = 100;
/** Same choices and default as the backend's `projects/virtual-console.ts`. */
export const VIRTUAL_CONSOLE_FADE_MAX_OPTIONS_MS = [1_000, 2_000, 5_000, 10_000, 30_000];
export const VIRTUAL_CONSOLE_FADE_DEFAULT_MAX_MS = 5_000;
const FADE_MIN_MS = 25;
const MS_BELOW_MS = 100;
const MS_PER_SECOND = 1000;
const TENTHS_BELOW_MS = 10_000;

/** Fade time (ms) of a global fade position, 0 is off; same as `globalFadeMs` in the backend's `projects/virtual-console.ts`. */
export const globalFadeMs = (position: number, maxMs = VIRTUAL_CONSOLE_FADE_DEFAULT_MAX_MS): number =>
  position <= 0
    ? 0
    : Math.round(FADE_MIN_MS * (maxMs / FADE_MIN_MS) ** ((position - 1) / (VIRTUAL_CONSOLE_FADE_POSITION_MAX - 1)));

/** The precision a fade needs at that length: 25 ms, 0.25 s, 1.7 s, 12 s. */
export const formatFadeTime = (ms: number): string => {
  if (ms < MS_BELOW_MS) return `${ms} ms`;
  const seconds = ms / MS_PER_SECOND;
  if (ms < MS_PER_SECOND) return `${seconds.toFixed(2)} s`;
  return ms < TENTHS_BELOW_MS ? `${seconds.toFixed(1)} s` : `${Math.round(seconds)} s`;
};
export type VirtualConsoleSliderOrientation = 'vertical' | 'horizontal';
export type VirtualConsoleSliderValueType = 'dmx' | 'percentage';
export type VirtualConsoleButtonMode = 'flash' | 'toggle' | 'stopAll' | 'blackout';
export type VirtualConsoleAudioBarMode = 'none' | 'channels' | 'function';

export type VirtualConsoleChannelBinding = {
  projectFixturePublicId: string;
  channelAssignmentPublicId: string;
};

/** Volume (index 0) or one spectrum band of an audio triggers control; thresholds in percent. */
export type VirtualConsoleAudioBar = {
  mode: VirtualConsoleAudioBarMode;
  minThreshold: number;
  maxThreshold: number;
  channelBindings?: VirtualConsoleChannelBinding[];
  functionPublicId?: string;
  functionName?: string;
};

/** Fade in, hold and fade out of each step in percent of the time between beats. */
export type VirtualConsoleBeatTiming = { fadeIn: number; hold: number; fadeOut: number };

/** Steps a function on each bass onset; quieter onsets (percent) do not count. */
export type VirtualConsoleBeatBar = {
  minThreshold: number;
  functionPublicId?: string;
  functionName?: string;
  /** Absent: each step keeps the sequence's own timing. */
  timing?: VirtualConsoleBeatTiming;
};

export type VirtualConsoleControl = {
  id: string;
  type: VirtualConsoleControlType;
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
  backgroundColor: string;
  borderWidth?: number;
  borderColor?: string;
  /** Whether only one button of this frame can be on at a time. */
  solo?: boolean;
  /** Whether a frame shows its header; absent: shown. */
  showHeader?: boolean;
  children?: VirtualConsoleControl[];
  orientation?: VirtualConsoleSliderOrientation;
  foregroundColor?: string;
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: number;
  valueType?: VirtualConsoleSliderValueType;
  lowerLimit?: number;
  upperLimit?: number;
  channelBindings?: VirtualConsoleChannelBinding[];
  buttonMode?: VirtualConsoleButtonMode;
  /**
   * Functions a button starts and stops together (an empty list is a function button without a function yet), or an
   * audio triggers control starts when it is switched off.
   */
  functionPublicIds?: string[];
  midiEntryPublicId?: string;
  midiDeviceSerials?: string[];
  feedback?: MidiFeedbackValues;
  bandCount?: number;
  audioBars?: VirtualConsoleAudioBar[];
  beatBar?: VirtualConsoleBeatBar;
  /** Whether switching an audio triggers control on stops every running function first. */
  stopRunningFunctions?: boolean;
  /** Step timing of a global tap; absent: each tapped step keeps the sequence's own timing. */
  tapTiming?: VirtualConsoleBeatTiming;
  /** Top of a global fade, one of `VIRTUAL_CONSOLE_FADE_MAX_OPTIONS_MS`; absent: 5 s. */
  fadeMaxMs?: number;
  /** What a master dimmer scales; absent: grandmaster. */
  masterMode?: VirtualConsoleMasterMode;
  /** The show a show control plays; absent until one is picked. */
  showPublicId?: string;
};

export type VirtualConsolePage = {
  id: string;
  name: string;
  controls: VirtualConsoleControl[];
};

export type VirtualConsoleDocument = {
  schemaVersion: number;
  width: number;
  height: number;
  snap?: number;
  pages: VirtualConsolePage[];
};

/** 0 when the frame hides its header. */
export const frameHeaderHeight = (control: Pick<VirtualConsoleControl, 'fontSize' | 'showHeader'>) =>
  control.showHeader === false
    ? 0
    : (control.fontSize ?? VIRTUAL_CONSOLE_DEFAULT_FONT_SIZE) + VIRTUAL_CONSOLE_FRAME_HEADER_PADDING_Y * 2;

export const createDefaultVirtualConsoleDocument = (): VirtualConsoleDocument => ({
  schemaVersion: VIRTUAL_CONSOLE_SCHEMA_VERSION,
  width: VIRTUAL_CONSOLE_DEFAULT_WIDTH,
  height: VIRTUAL_CONSOLE_DEFAULT_HEIGHT,
  snap: VIRTUAL_CONSOLE_DEFAULT_SNAP,
  pages: [
    {
      id: crypto.randomUUID(),
      name: 'Page 1',
      controls: [],
    },
  ],
});

export const createControl = (type: VirtualConsoleControlType, x: number, y: number): VirtualConsoleControl => {
  const id = crypto.randomUUID();
  const font = {
    fontFamily: VIRTUAL_CONSOLE_DEFAULT_FONT_FAMILY,
    fontSize: VIRTUAL_CONSOLE_DEFAULT_FONT_SIZE,
    fontWeight: VIRTUAL_CONSOLE_DEFAULT_FONT_WEIGHT,
  };
  switch (type) {
    case 'frame':
      return {
        id,
        type,
        x,
        y,
        width: 220,
        height: 180,
        label: 'Frame',
        backgroundColor: '#1a1b1e',
        borderWidth: 2,
        borderColor: '#868e96',
        children: [],
        ...font,
      };
    case 'slider':
      return {
        id,
        type,
        x,
        y,
        width: 56,
        height: 160,
        label: 'Slider',
        backgroundColor: '#25262b',
        foregroundColor: '#4dabf7',
        orientation: 'vertical',
        valueType: 'dmx',
        lowerLimit: 0,
        upperLimit: 255,
        ...font,
      };
    case 'button':
      return {
        id,
        type,
        x,
        y,
        width: 88,
        height: 40,
        label: 'Button',
        backgroundColor: '#228be6',
        foregroundColor: '#ffffff',
        upperLimit: 255,
        ...font,
      };
    case 'audioTriggers':
      return {
        id,
        type,
        x,
        y,
        width: 320,
        height: 180,
        label: 'Audio triggers',
        backgroundColor: '#1a1b1e',
        foregroundColor: '#40c057',
        bandCount: VIRTUAL_CONSOLE_AUDIO_DEFAULT_BANDS,
        audioBars: createAudioBars(VIRTUAL_CONSOLE_AUDIO_DEFAULT_BANDS),
        beatBar: {
          minThreshold: VIRTUAL_CONSOLE_BEAT_DEFAULT_THRESHOLD,
          timing: { ...VIRTUAL_CONSOLE_BEAT_DEFAULT_TIMING },
        },
        ...font,
      };
    case 'globalTap':
      return {
        id,
        type,
        x,
        y,
        width: 88,
        height: 40,
        label: 'Tap',
        backgroundColor: '#e8590c',
        foregroundColor: '#ffffff',
        tapTiming: { ...VIRTUAL_CONSOLE_BEAT_DEFAULT_TIMING },
        ...font,
      };
    case 'globalFade':
      return {
        id,
        type,
        x,
        y,
        width: 64,
        height: 200,
        label: 'Fade',
        backgroundColor: '#25262b',
        foregroundColor: '#fab005',
        orientation: 'vertical',
        fadeMaxMs: VIRTUAL_CONSOLE_FADE_DEFAULT_MAX_MS,
        ...font,
      };
    case 'masterDimmer':
      return {
        id,
        type,
        x,
        y,
        width: 64,
        height: 200,
        label: 'Master',
        backgroundColor: '#25262b',
        foregroundColor: '#ffd43b',
        orientation: 'vertical',
        masterMode: 'grandmaster',
        ...font,
      };
    case 'show':
      return {
        id,
        type,
        x,
        y,
        width: 88,
        height: 40,
        label: 'Show',
        backgroundColor: '#228be6',
        foregroundColor: '#ffffff',
        ...font,
      };
  }
};

const AUDIO_SPECTRUM_MIN_HZ = 40;
const AUDIO_SPECTRUM_MAX_HZ = 16000;

/** Edges of a 1-based band; log-spaced like `spectrumBands` in the backend's `io/sound-input/spectrum.ts`. */
export const audioBandRangeHz = (band: number, bandCount: number): { low: number; high: number } => {
  const ratio = AUDIO_SPECTRUM_MAX_HZ / AUDIO_SPECTRUM_MIN_HZ;
  return {
    low: AUDIO_SPECTRUM_MIN_HZ * ratio ** ((band - 1) / bandCount),
    high: AUDIO_SPECTRUM_MIN_HZ * ratio ** (band / bandCount),
  };
};

/** A control's beat bar; controls saved before beat bars existed read as the default until edited. */
export const beatBarOf = ({ beatBar }: Pick<VirtualConsoleControl, 'beatBar'>): VirtualConsoleBeatBar =>
  beatBar ?? { minThreshold: VIRTUAL_CONSOLE_BEAT_DEFAULT_THRESHOLD };

/** Volume bar plus one idle bar per band. */
export const createAudioBars = (bandCount: number): VirtualConsoleAudioBar[] =>
  Array.from({ length: bandCount + 1 }, () => ({ mode: 'none', minThreshold: 20, maxThreshold: 80 }));

/** Keeps the volume bar and the first `bandCount` band bars, adding idle bars for new bands. */
export const resizeAudioBars = (bars: readonly VirtualConsoleAudioBar[], bandCount: number): VirtualConsoleAudioBar[] =>
  createAudioBars(bandCount).map((idle, index) => bars[index] ?? idle);

/** A bar's mode decides which binding it keeps; switching clears the other one. */
export const patchAudioBar = (
  bars: readonly VirtualConsoleAudioBar[],
  index: number,
  patch: Partial<VirtualConsoleAudioBar>,
): VirtualConsoleAudioBar[] =>
  bars.map((bar, current) => {
    if (current !== index) return bar;
    const next = { ...bar, ...patch };
    return {
      ...next,
      channelBindings: next.mode === 'channels' ? next.channelBindings : undefined,
      functionPublicId: next.mode === 'function' ? next.functionPublicId : undefined,
      functionName: next.mode === 'function' ? next.functionName : undefined,
    };
  });

const omitGraphqlArtifacts = (value: unknown): unknown => {
  if (Array.isArray(value)) {
    return value.map(omitGraphqlArtifacts);
  }
  if (value === null || typeof value !== 'object') {
    return value;
  }
  return Object.fromEntries(
    Object.entries(value)
      .filter(([key, nested]) => key !== '__typename' && nested !== null && nested !== undefined)
      .map(([key, nested]) => [key, omitGraphqlArtifacts(nested)]),
  );
};

export const cloneVirtualConsoleDocument = (document: VirtualConsoleDocument): VirtualConsoleDocument =>
  omitGraphqlArtifacts(structuredClone(document)) as VirtualConsoleDocument;

const controlTypeToInput = (type: VirtualConsoleControlType): GqlVirtualConsoleControlType => {
  switch (type) {
    case 'button':
      return GqlVirtualConsoleControlType.Button;
    case 'frame':
      return GqlVirtualConsoleControlType.Frame;
    case 'slider':
      return GqlVirtualConsoleControlType.Slider;
    case 'audioTriggers':
      return GqlVirtualConsoleControlType.AudioTriggers;
    case 'globalTap':
      return GqlVirtualConsoleControlType.GlobalTap;
    case 'globalFade':
      return GqlVirtualConsoleControlType.GlobalFade;
    case 'masterDimmer':
      return GqlVirtualConsoleControlType.MasterDimmer;
    case 'show':
      return GqlVirtualConsoleControlType.Show;
  }
};

const audioBarModeToInput = (mode: VirtualConsoleAudioBarMode): GqlVirtualConsoleAudioBarMode => {
  switch (mode) {
    case 'none':
      return GqlVirtualConsoleAudioBarMode.None;
    case 'channels':
      return GqlVirtualConsoleAudioBarMode.Channels;
    case 'function':
      return GqlVirtualConsoleAudioBarMode.Function;
  }
};

const audioBarToInput = ({
  mode,
  channelBindings,
  functionName: _functionName,
  ...rest
}: VirtualConsoleAudioBar): VirtualConsoleAudioBarInput => ({
  ...rest,
  mode: audioBarModeToInput(mode),
  ...(channelBindings !== undefined && channelBindings.length > 0 ? { channelBindings } : {}),
});

const beatBarToInput = ({ functionName: _functionName, ...rest }: VirtualConsoleBeatBar): VirtualConsoleBeatBarInput =>
  rest;

const sliderOrientationToInput = (orientation: VirtualConsoleSliderOrientation): GqlVirtualConsoleSliderOrientation => {
  switch (orientation) {
    case 'horizontal':
      return GqlVirtualConsoleSliderOrientation.Horizontal;
    case 'vertical':
      return GqlVirtualConsoleSliderOrientation.Vertical;
  }
};

const sliderValueTypeToInput = (valueType: VirtualConsoleSliderValueType): GqlVirtualConsoleSliderValueType => {
  switch (valueType) {
    case 'dmx':
      return GqlVirtualConsoleSliderValueType.Dmx;
    case 'percentage':
      return GqlVirtualConsoleSliderValueType.Percentage;
  }
};

export type FunctionBindingLocation = {
  pageName: string;
  label: string;
};

type FunctionBindingNode = {
  name?: string;
  label?: string;
  functionPublicIds?: readonly string[] | null;
  pages?: readonly FunctionBindingNode[] | null;
  controls?: readonly FunctionBindingNode[] | null;
  children?: readonly FunctionBindingNode[] | null;
  audioBars?: readonly { functionPublicId?: string | null }[] | null;
  beatBar?: { functionPublicId?: string | null } | null;
};

export const findFunctionBindings = (
  document: FunctionBindingNode | null | undefined,
  functionPublicId: string,
): FunctionBindingLocation[] => {
  if (!document) {
    return [];
  }
  const found: FunctionBindingLocation[] = [];
  const walk = (controls: readonly FunctionBindingNode[] | null | undefined, pageName: string) => {
    for (const control of controls ?? []) {
      const bars = control.audioBars ?? [];
      if (
        control.functionPublicIds?.includes(functionPublicId) ||
        control.beatBar?.functionPublicId === functionPublicId ||
        bars.some(bar => bar.functionPublicId === functionPublicId)
      ) {
        found.push({ pageName, label: control.label ?? '' });
      }
      walk(control.children, pageName);
    }
  };
  for (const page of document.pages ?? []) {
    walk(page.controls, page.name ?? '');
  }
  return found;
};

const BUTTON_MODE_INPUT: Record<VirtualConsoleButtonMode, GqlVirtualConsoleButtonMode> = {
  flash: GqlVirtualConsoleButtonMode.Flash,
  toggle: GqlVirtualConsoleButtonMode.Toggle,
  stopAll: GqlVirtualConsoleButtonMode.StopAll,
  blackout: GqlVirtualConsoleButtonMode.Blackout,
};

const masterModeToInput = (masterMode: VirtualConsoleMasterMode): GqlVirtualConsoleMasterMode =>
  masterMode === 'submaster' ? GqlVirtualConsoleMasterMode.Submaster : GqlVirtualConsoleMasterMode.Grandmaster;

const controlToInput = (control: VirtualConsoleControl): VirtualConsoleControlInput => {
  const {
    type,
    orientation,
    valueType,
    children,
    channelBindings,
    buttonMode,
    masterMode,
    audioBars,
    beatBar,
    ...rest
  } = control;

  return {
    ...rest,
    type: controlTypeToInput(type),
    ...(buttonMode !== undefined ? { buttonMode: BUTTON_MODE_INPUT[buttonMode] } : {}),
    ...(masterMode !== undefined ? { masterMode: masterModeToInput(masterMode) } : {}),
    ...(orientation !== undefined ? { orientation: sliderOrientationToInput(orientation) } : {}),
    ...(valueType !== undefined ? { valueType: sliderValueTypeToInput(valueType) } : {}),
    ...(children !== undefined ? { children: children.map(controlToInput) } : {}),
    ...(channelBindings !== undefined && channelBindings.length > 0 ? { channelBindings } : {}),
    ...(audioBars !== undefined ? { audioBars: audioBars.map(audioBarToInput) } : {}),
    ...(beatBar !== undefined ? { beatBar: beatBarToInput(beatBar) } : {}),
  };
};

export const virtualConsoleDocumentToInput = (document: VirtualConsoleDocument): VirtualConsoleInput => {
  const cloned = cloneVirtualConsoleDocument(document);

  return {
    schemaVersion: cloned.schemaVersion,
    width: cloned.width,
    height: cloned.height,
    snap: cloned.snap,
    pages: cloned.pages.map(page => ({
      id: page.id,
      name: page.name,
      controls: page.controls.map(controlToInput),
    })),
  };
};

const cloneControlWithNewIds = (control: VirtualConsoleControl, relabel: boolean): VirtualConsoleControl => ({
  ...control,
  id: crypto.randomUUID(),
  label: relabel ? `${control.label} (1)` : control.label,
  ...(control.children ? { children: control.children.map(child => cloneControlWithNewIds(child, false)) } : {}),
});

export const cloneControlForPaste = (control: VirtualConsoleControl): VirtualConsoleControl =>
  cloneControlWithNewIds(structuredClone(control), true);

export const resizedControlBounds = (
  start: { x: number; y: number; width: number; height: number },
  deltaX: number,
  deltaY: number,
  handle: VirtualConsoleResizeHandle,
  minSize = VIRTUAL_CONSOLE_CONTROL_SIZE_MIN,
): { x: number; y: number; width: number; height: number } => {
  let { x, y, width, height } = start;
  if (handle === 'e' || handle === 'ne' || handle === 'se') {
    width = start.width + deltaX;
  }
  if (handle === 'w' || handle === 'nw' || handle === 'sw') {
    width = start.width - deltaX;
    x = start.x + deltaX;
  }
  if (handle === 's' || handle === 'se' || handle === 'sw') {
    height = start.height + deltaY;
  }
  if (handle === 'n' || handle === 'ne' || handle === 'nw') {
    height = start.height - deltaY;
    y = start.y + deltaY;
  }
  if (width < minSize) {
    if (handle === 'w' || handle === 'nw' || handle === 'sw') {
      x = start.x + start.width - minSize;
    }
    width = minSize;
  }
  if (height < minSize) {
    if (handle === 'n' || handle === 'ne' || handle === 'nw') {
      y = start.y + start.height - minSize;
    }
    height = minSize;
  }
  return { x, y, width, height };
};

export const snapToGrid = (value: number, snap: number) => {
  const step = snap >= VIRTUAL_CONSOLE_SNAP_MIN ? snap : VIRTUAL_CONSOLE_DEFAULT_SNAP;
  return Math.round(value / step) * step;
};

export const snapControlBounds = (
  bounds: { x: number; y: number; width: number; height: number },
  snap: number,
  minSize = VIRTUAL_CONSOLE_CONTROL_SIZE_MIN,
): { x: number; y: number; width: number; height: number } => {
  const width = Math.max(minSize, snapToGrid(bounds.width, snap) || snap);
  const height = Math.max(minSize, snapToGrid(bounds.height, snap) || snap);
  return {
    x: snapToGrid(bounds.x, snap),
    y: snapToGrid(bounds.y, snap),
    width,
    height,
  };
};

export const findControl = (controls: VirtualConsoleControl[], id: string): VirtualConsoleControl | undefined => {
  for (const control of controls) {
    if (control.id === id) {
      return control;
    }
    if (control.children) {
      const nested = findControl(control.children, id);
      if (nested) {
        return nested;
      }
    }
  }
  return undefined;
};

export const updateControlInTree = (
  controls: VirtualConsoleControl[],
  id: string,
  patch: Partial<VirtualConsoleControl>,
): VirtualConsoleControl[] =>
  controls.map(control => {
    if (control.id === id) {
      return { ...control, ...patch };
    }
    if (control.children) {
      return { ...control, children: updateControlInTree(control.children, id, patch) };
    }
    return control;
  });

export const extractControl = (
  controls: VirtualConsoleControl[],
  id: string,
): { controls: VirtualConsoleControl[]; control: VirtualConsoleControl | undefined } => {
  let extracted: VirtualConsoleControl | undefined;
  const next: VirtualConsoleControl[] = [];
  for (const candidate of controls) {
    if (candidate.id === id) {
      extracted = candidate;
      continue;
    }
    if (candidate.children) {
      const nested = extractControl(candidate.children, id);
      if (nested.control) {
        extracted = nested.control;
        next.push({ ...candidate, children: nested.controls });
        continue;
      }
    }
    next.push(candidate);
  }
  return { controls: next, control: extracted };
};

export const findControlAbsolutePosition = (
  controls: VirtualConsoleControl[],
  id: string,
  originX = 0,
  originY = 0,
): { x: number; y: number } | undefined => {
  for (const candidate of controls) {
    const x = originX + candidate.x;
    const y = originY + candidate.y;
    if (candidate.id === id) {
      return { x, y };
    }
    if (candidate.children) {
      const nested = findControlAbsolutePosition(
        candidate.children,
        id,
        x,
        y + (candidate.type === 'frame' ? frameHeaderHeight(candidate) : 0),
      );
      if (nested) {
        return nested;
      }
    }
  }
  return undefined;
};

export const findFrameOrigin = (
  controls: VirtualConsoleControl[],
  parentId: string | null,
): { x: number; y: number } => {
  if (parentId === null) {
    return { x: 0, y: 0 };
  }
  const frame = findControl(controls, parentId);
  const absolute = findControlAbsolutePosition(controls, parentId) ?? { x: 0, y: 0 };
  if (frame?.type !== 'frame') {
    return absolute;
  }
  return { x: absolute.x, y: absolute.y + frameHeaderHeight(frame) };
};

export const reparentControl = (
  controls: VirtualConsoleControl[],
  id: string,
  parentId: string | null,
  x: number,
  y: number,
): VirtualConsoleControl[] => {
  const extracted = extractControl(controls, id);
  if (!extracted.control) {
    return controls;
  }
  return insertControlInTree(extracted.controls, parentId, { ...extracted.control, x, y });
};

export const insertControlInTree = (
  controls: VirtualConsoleControl[],
  parentId: string | null,
  control: VirtualConsoleControl,
): VirtualConsoleControl[] => {
  if (parentId === null) {
    return [...controls, control];
  }
  return controls.map(candidate => {
    if (candidate.id === parentId) {
      return { ...candidate, children: [...(candidate.children ?? []), control] };
    }
    if (candidate.children) {
      return { ...candidate, children: insertControlInTree(candidate.children, parentId, control) };
    }
    return candidate;
  });
};

export const findControlParentId = (
  controls: VirtualConsoleControl[],
  id: string,
  parentId: string | null = null,
): string | null | undefined => {
  for (const candidate of controls) {
    if (candidate.id === id) {
      return parentId;
    }
    if (candidate.children) {
      const nested = findControlParentId(candidate.children, id, candidate.id);
      if (nested !== undefined) {
        return nested;
      }
    }
  }
  return undefined;
};

export const findDropTarget = (
  controls: VirtualConsoleControl[],
  x: number,
  y: number,
  ignoreId?: string,
): { parentId: string | null; localX: number; localY: number } => {
  for (let index = controls.length - 1; index >= 0; index -= 1) {
    const control = controls[index];
    if (!control || control.id === ignoreId || control.type !== 'frame') {
      continue;
    }
    const header = frameHeaderHeight(control);
    if (x < control.x || y < control.y + header || x > control.x + control.width || y > control.y + control.height) {
      continue;
    }
    const localX = x - control.x;
    const localY = y - control.y - header;
    const nested = findDropTarget(control.children ?? [], localX, localY, ignoreId);
    if (nested.parentId) {
      return nested;
    }
    return { parentId: control.id, localX, localY };
  }
  return { parentId: null, localX: x, localY: y };
};
