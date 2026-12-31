import type { ShowPlaybackState, ShowTracksState } from '@/io/show-playback/show-events';
import { DmxValue } from './types/dmx.types';

export const DMX_WS_PATH = '/dmx';

export type DmxWsSnapshotMessage = {
  type: 'snapshot';
  channels: number[];
};

export type DmxWsDeltaMessage = {
  type: 'delta';
  values: DmxValue[];
};

export type DmxWsSetMessage = {
  type: 'set';
  values: DmxValue[];
};

export type DmxWsFunctionMessage = {
  type: 'functionStart' | 'functionStop';
  functionPublicId: string;
};

export type DmxWsFunctionStateMessage = {
  type: 'functionState';
  running: string[];
};

export type DmxWsMidiInputMessage = {
  type: 'midiInput';
  portName: string;
  message: number[];
};

export type DmxWsControlValueMessage = {
  type: 'controlValue';
  controlId: string;
  value: number;
};

export type DmxWsControlStateMessage = {
  type: 'controlState';
  values: Record<string, number>;
};

export type DmxWsSoundLevelMessage = {
  type: 'soundLevel';
  levels: number[];
};

export type DmxWsAudioLevelsMessage = {
  type: 'audioLevels';
  levels: Record<string, number[]>;
  /** Beats per minute per control; a control without a known tempo is left out. */
  bpm: Record<string, number>;
};

/** The tempo every global tap shows; null without one. */
export type DmxWsTapTempoMessage = { type: 'tapTempo'; bpm: number | null };

export type DmxWsShowPlayMessage = { type: 'showPlay'; showPublicId: string; fromMs?: number };

export type DmxWsShowTransportMessage = { type: 'showPause' | 'showStop' };

/** Solo and mute of one light track; both flags are always sent. */
export type DmxWsShowTrackMessage = { type: 'showTrack'; trackId: string; solo: boolean; muted: boolean };

export type DmxWsShowTracksMessage = { type: 'showTracks' } & ShowTracksState;

export type DmxWsShowStateMessage = { type: 'showState' } & ShowPlaybackState;

export type DmxWsMidiAnimationStartMessage = { type: 'midiAnimationStart'; name: string };

export type DmxWsMidiAnimationStopMessage = { type: 'midiAnimationStop' };

/** The LED animation playing on the controllers; null when none plays. */
export type DmxWsMidiAnimationStateMessage = { type: 'midiAnimationState'; name: string | null };

export type DmxWsClientMessage =
  | DmxWsMidiAnimationStartMessage
  | DmxWsMidiAnimationStopMessage
  | DmxWsSetMessage
  | DmxWsFunctionMessage
  | DmxWsControlValueMessage
  | DmxWsShowPlayMessage
  | DmxWsShowTransportMessage
  | DmxWsShowTrackMessage;

export function dmxWsShowStateMessage(state: ShowPlaybackState): DmxWsShowStateMessage {
  return { type: 'showState', ...state };
}

export function dmxWsShowTracksMessage(state: ShowTracksState): DmxWsShowTracksMessage {
  return { type: 'showTracks', ...state };
}

export function dmxWsSnapshotMessage(channels: number[]): DmxWsSnapshotMessage {
  return { type: 'snapshot', channels };
}

export function dmxWsDeltaMessage(values: DmxValue[]): DmxWsDeltaMessage {
  return { type: 'delta', values };
}

export function dmxWsFunctionStateMessage(running: string[]): DmxWsFunctionStateMessage {
  return { type: 'functionState', running };
}

export function dmxWsMidiInputMessage(portName: string, message: readonly number[]): DmxWsMidiInputMessage {
  return { type: 'midiInput', portName, message: [...message] };
}

export function dmxWsControlStateMessage(values: Record<string, number>): DmxWsControlStateMessage {
  return { type: 'controlState', values };
}

export function dmxWsSoundLevelMessage(levels: number[]): DmxWsSoundLevelMessage {
  return { type: 'soundLevel', levels };
}

export function dmxWsAudioLevelsMessage(
  levels: Record<string, number[]>,
  bpm: Record<string, number>,
): DmxWsAudioLevelsMessage {
  return { type: 'audioLevels', levels, bpm };
}

export function dmxWsMidiAnimationStateMessage(name: string | null): DmxWsMidiAnimationStateMessage {
  return { type: 'midiAnimationState', name };
}

export function dmxWsTapTempoMessage(bpm: number | null): DmxWsTapTempoMessage {
  return { type: 'tapTempo', bpm };
}

export function parseDmxWsClientMessage(raw: string): DmxWsClientMessage | undefined {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw) as unknown;
  } catch {
    return undefined;
  }
  if (typeof parsed !== 'object' || parsed === null) {
    return undefined;
  }
  const message = parsed as {
    type?: unknown;
    values?: unknown;
    functionPublicId?: unknown;
    controlId?: unknown;
    value?: unknown;
    showPublicId?: unknown;
    fromMs?: unknown;
    trackId?: unknown;
    solo?: unknown;
    muted?: unknown;
    name?: unknown;
  };
  if (message.type === 'midiAnimationStop') {
    return { type: message.type };
  }
  if (message.type === 'midiAnimationStart') {
    return parseMidiAnimationStart(message.name);
  }
  if (message.type === 'showPause' || message.type === 'showStop') {
    return { type: message.type };
  }
  if (message.type === 'showPlay') {
    return parseShowPlay(message.showPublicId, message.fromMs);
  }
  if (message.type === 'showTrack') {
    return parseShowTrack(message.trackId, message.solo, message.muted);
  }
  if (message.type === 'controlValue') {
    return parseControlValue(message.controlId, message.value);
  }
  if (message.type === 'functionStart' || message.type === 'functionStop') {
    if (typeof message.functionPublicId !== 'string' || message.functionPublicId.length === 0) {
      return undefined;
    }
    return { type: message.type, functionPublicId: message.functionPublicId };
  }
  if (message.type !== 'set' || !Array.isArray(message.values)) {
    return undefined;
  }
  const values: DmxValue[] = [];
  for (const entry of message.values) {
    if (typeof entry !== 'object' || entry === null) {
      continue;
    }
    const { channel, value } = entry as { channel?: unknown; value?: unknown };
    if (typeof channel !== 'number' || typeof value !== 'number') {
      continue;
    }
    values.push({ channel, value });
  }
  return { type: 'set', values };
}

export function parseDmxWsSetMessage(raw: string): DmxValue[] | undefined {
  const message = parseDmxWsClientMessage(raw);
  if (message?.type !== 'set') {
    return undefined;
  }
  return message.values;
}

const MAX_TRACK_ID_LENGTH = 64;
const MAX_ANIMATION_NAME_LENGTH = 64;

function parseMidiAnimationStart(name: unknown): DmxWsMidiAnimationStartMessage | undefined {
  if (typeof name !== 'string' || name.length === 0 || name.length > MAX_ANIMATION_NAME_LENGTH) return undefined;
  return { type: 'midiAnimationStart', name };
}
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Must be a UUID: the database rejects anything else; an unknown one plays nothing.
function parseShowPlay(showPublicId: unknown, fromMs: unknown): DmxWsShowPlayMessage | undefined {
  if (typeof showPublicId !== 'string' || !UUID_PATTERN.test(showPublicId)) return undefined;
  if (fromMs === undefined) return { type: 'showPlay', showPublicId };
  if (typeof fromMs !== 'number' || !Number.isFinite(fromMs) || fromMs < 0) return undefined;
  return { type: 'showPlay', showPublicId, fromMs };
}

// Same id length as a saved track; an unknown id affects nothing.
function parseShowTrack(trackId: unknown, solo: unknown, muted: unknown): DmxWsShowTrackMessage | undefined {
  if (typeof trackId !== 'string' || trackId.length === 0 || trackId.length > MAX_TRACK_ID_LENGTH) return undefined;
  if (typeof solo !== 'boolean' || typeof muted !== 'boolean') return undefined;
  return { type: 'showTrack', trackId, solo, muted };
}

// Ids are allowlisted later against the active console; here only the shape is checked.
function parseControlValue(controlId: unknown, value: unknown): DmxWsControlValueMessage | undefined {
  if (typeof controlId !== 'string' || controlId.length === 0 || typeof value !== 'number' || !Number.isFinite(value)) {
    return undefined;
  }
  return { type: 'controlValue', controlId, value };
}
