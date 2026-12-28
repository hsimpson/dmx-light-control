import type { MidiFeedback } from '@/midi-mappings/midi-mapping';
import { registerEnumType } from '@nestjs/graphql';

export const VIRTUAL_CONSOLE_SCHEMA_VERSION = 1;
export const VIRTUAL_CONSOLE_DEFAULT_WIDTH = 1280;
export const VIRTUAL_CONSOLE_DEFAULT_HEIGHT = 720;
export const VIRTUAL_CONSOLE_MAX_NESTING_DEPTH = 8;
export const VIRTUAL_CONSOLE_SIZE_MIN = 1;
export const VIRTUAL_CONSOLE_SIZE_MAX = 4096;
export const VIRTUAL_CONSOLE_CONTROL_SIZE_MIN = 8;
export const VIRTUAL_CONSOLE_FONT_SIZE_MIN = 8;
export const VIRTUAL_CONSOLE_FONT_SIZE_MAX = 72;
export const VIRTUAL_CONSOLE_FONT_WEIGHT_MIN = 100;
export const VIRTUAL_CONSOLE_FONT_WEIGHT_MAX = 900;
export const VIRTUAL_CONSOLE_DEFAULT_PAGE_NAME = 'Page 1';
export const VIRTUAL_CONSOLE_DEFAULT_SNAP = 1;
export const VIRTUAL_CONSOLE_SNAP_MIN = 1;
export const VIRTUAL_CONSOLE_SNAP_MAX = 128;
export const VIRTUAL_CONSOLE_AUDIO_BANDS_MIN = 1;
export const VIRTUAL_CONSOLE_AUDIO_BANDS_MAX = 16;
export const VIRTUAL_CONSOLE_BEAT_DEFAULT_THRESHOLD = 20;
export const VIRTUAL_CONSOLE_FADE_POSITION_MAX = 100;
export const VIRTUAL_CONSOLE_FADE_MAX_OPTIONS_MS = [1_000, 2_000, 5_000, 10_000, 30_000];
export const VIRTUAL_CONSOLE_FADE_DEFAULT_MAX_MS = 5_000;
/** One function playback tick; a shorter fade cannot show. */
const FADE_MIN_MS = 25;

/**
 * Fade time (ms) of a global fade position: 0 is off, 1 to 100 spread logarithmically over 25 ms to `maxMs`.
 * The frontend repeats this in `globalFadeMs` (`virtual-console-document.ts`); change both together.
 */
export const globalFadeMs = (position: number, maxMs = VIRTUAL_CONSOLE_FADE_DEFAULT_MAX_MS): number =>
  position <= 0
    ? 0
    : Math.round(FADE_MIN_MS * (maxMs / FADE_MIN_MS) ** ((position - 1) / (VIRTUAL_CONSOLE_FADE_POSITION_MAX - 1)));

export const VIRTUAL_CONSOLE_CONTROL_TYPE = {
  Frame: 'frame',
  Slider: 'slider',
  Button: 'button',
  AudioTriggers: 'audioTriggers',
  GlobalTap: 'globalTap',
  GlobalFade: 'globalFade',
  Show: 'show',
  MasterDimmer: 'masterDimmer',
} as const;

export type VirtualConsoleControlType =
  (typeof VIRTUAL_CONSOLE_CONTROL_TYPE)[keyof typeof VIRTUAL_CONSOLE_CONTROL_TYPE];

export enum VirtualConsoleControlTypeEnum {
  frame = 'frame',
  slider = 'slider',
  button = 'button',
  audioTriggers = 'audioTriggers',
  globalTap = 'globalTap',
  globalFade = 'globalFade',
  show = 'show',
  masterDimmer = 'masterDimmer',
}

registerEnumType(VirtualConsoleControlTypeEnum, {
  name: 'VirtualConsoleControlType',
  description: 'Kind of virtual console control',
});

export enum VirtualConsoleSliderOrientation {
  vertical = 'vertical',
  horizontal = 'horizontal',
}

registerEnumType(VirtualConsoleSliderOrientation, {
  name: 'VirtualConsoleSliderOrientation',
  description: 'Slider orientation on the virtual console',
});

export enum VirtualConsoleSliderValueType {
  dmx = 'dmx',
  percentage = 'percentage',
}

export enum VirtualConsoleButtonMode {
  flash = 'flash',
  toggle = 'toggle',
  stopAll = 'stopAll',
  blackout = 'blackout',
}

registerEnumType(VirtualConsoleButtonMode, {
  name: 'VirtualConsoleButtonMode',
  description:
    'How a virtual console button reacts to a press: runs while held, latches, stops everything but its functions, or ' +
    'switches the blackout of the whole rig',
});

export enum VirtualConsoleMasterMode {
  grandmaster = 'grandmaster',
  submaster = 'submaster',
}

registerEnumType(VirtualConsoleMasterMode, {
  name: 'VirtualConsoleMasterMode',
  description: 'Whether a master dimmer scales the whole output or only what the controls of its frame put out',
});

registerEnumType(VirtualConsoleSliderValueType, {
  name: 'VirtualConsoleSliderValueType',
  description: 'How a slider value is interpreted',
});

export enum VirtualConsoleAudioBarMode {
  none = 'none',
  channels = 'channels',
  function = 'function',
}

registerEnumType(VirtualConsoleAudioBarMode, {
  name: 'VirtualConsoleAudioBarMode',
  description: 'What an audio triggers bar drives',
});

export type VirtualConsoleChannelBinding = {
  projectFixturePublicId: string;
  channelAssignmentPublicId: string;
  /** Present in export documents to remap bindings after catalog re-import. */
  channelNumber?: number;
  /** Present in export documents to remap bindings when assignment publicIds change. */
  channelDefinitionPublicId?: string;
};

/** Volume (index 0) or one spectrum band of an audio triggers control; thresholds in percent. */
export type VirtualConsoleAudioBar = {
  mode: `${VirtualConsoleAudioBarMode}`;
  minThreshold: number;
  maxThreshold: number;
  channelBindings?: VirtualConsoleChannelBinding[];
  functionPublicId?: string;
  /** Present in export documents to remap a function binding after re-import. */
  functionName?: string;
};

/** Fade in, hold and fade out of a stepped step, each in percent of the measured time between beats. */
export type VirtualConsoleBeatTiming = { fadeIn: number; hold: number; fadeOut: number };

/** Steps a function on each bass onset of an audio triggers control; quieter onsets (percent) do not count. */
export type VirtualConsoleBeatBar = {
  minThreshold: number;
  functionPublicId?: string;
  /** Present in export documents to remap a function binding after re-import. */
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
  children?: VirtualConsoleControl[];
  /** Whether only one button of this frame can be on at a time. */
  solo?: boolean | null;
  /** Whether a frame shows its header; absent: shown. */
  showHeader?: boolean | null;
  orientation?: `${VirtualConsoleSliderOrientation}`;
  foregroundColor?: string;
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: number;
  valueType?: `${VirtualConsoleSliderValueType}`;
  lowerLimit?: number | null;
  upperLimit?: number | null;
  channelBindings?: VirtualConsoleChannelBinding[];
  buttonMode?: `${VirtualConsoleButtonMode}`;
  /**
   * Functions a button starts and stops together; a stop-all button leaves only these running, an audio triggers
   * control starts them when it is switched off.
   */
  functionPublicIds?: string[];
  /** MIDI mapping entry that drives this button or slider; ignored when no project device uses its mapping. */
  midiEntryPublicId?: string | null;
  /** Serials of the MIDI devices this control listens to and lights up on; empty means every device using the mapping. */
  midiDeviceSerials?: string[] | null;
  /** Overrides the entry's default LED feedback. */
  feedback?: MidiFeedback | null;
  /** Spectrum bands of an audio triggers control. */
  bandCount?: number;
  /** Volume bar followed by one bar per band (`bandCount + 1` entries). */
  audioBars?: VirtualConsoleAudioBar[];
  /** Absent on audio triggers controls saved before beat bars existed. */
  beatBar?: VirtualConsoleBeatBar;
  /** Whether switching an audio triggers control on stops every running function first. */
  stopRunningFunctions?: boolean | null;
  /** Step timing of a global tap control; absent: each tapped step keeps the sequence's own timing. */
  tapTiming?: VirtualConsoleBeatTiming;
  /** Top of a global fade control, one of `VIRTUAL_CONSOLE_FADE_MAX_OPTIONS_MS`; absent: 5 s. */
  fadeMaxMs?: number;
  /** What a master dimmer scales; absent: grandmaster. */
  masterMode?: `${VirtualConsoleMasterMode}`;
  /** The show a show control plays; absent until one is picked. Not exported: shows are not part of project export. */
  showPublicId?: string | null;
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
