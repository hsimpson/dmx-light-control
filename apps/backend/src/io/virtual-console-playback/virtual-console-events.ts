import type { MidiFeedback } from '@/midi-mappings/midi-mapping';

export type VirtualConsoleLedState = 'off' | 'on' | 'monitor';

/** LED state of one bound MIDI entry; `feedback` is the control's override, null means the entry's default. */
export type VirtualConsoleFeedback = {
  entryPublicId: string;
  state: VirtualConsoleLedState;
  feedback: MidiFeedback | null;
  deviceSerials?: string[] | null;
};

/** A control without a device scope is bound to every device using its mapping. */
export function listensToDevice(serials: readonly string[] | null | undefined, deviceSerial: string | null): boolean {
  return !serials?.length || (deviceSerial !== null && serials.includes(deviceSerial));
}

export type VirtualConsoleEvents = {
  /** A press (value > 0) / release (0) for buttons, or a raw slider value in control units. */
  'virtualConsole.input': { controlId: string; value: number };
  /** A MIDI mapping entry was played on a device: Note velocity or CC value 0-127 (Note-Off is 0). */
  'virtualConsole.midiInput': { entryPublicId: string; value: number; deviceSerial: string | null };
  /** The client that pressed these controls is gone: flash buttons must not stay on. */
  'virtualConsole.inputsReleased': { controlIds: string[] };
  'virtualConsole.state.request': undefined;
  /** Current value per button/slider of the active project's saved console. */
  'virtualConsole.state': { values: Record<string, number> };
  /** Smoothed bar levels (0..1, volume first) per enabled audio triggers control, and its BPM while one is known. */
  'virtualConsole.audioLevels': { levels: Record<string, number[]>; bpm: Record<string, number> };
  /** Tempo held after tapping a global tap, shared by all of them; null without one. */
  'virtualConsole.tapTempo': { bpm: number | null };
  /** LED state of every control bound to a MIDI entry. */
  'virtualConsole.feedback': { entries: VirtualConsoleFeedback[] };
};
