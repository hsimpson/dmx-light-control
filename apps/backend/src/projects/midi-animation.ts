/** One LED look of an animation, referenced by `key` in the frames. */
export type MidiAnimationColor = { key: string; color: number; behavior: number };

/** A controller on the animation canvas, matched by the custom name of a project MIDI device. */
export type MidiAnimationController = { name: string; x: number; y: number; pads: (number | null)[][] };

/** An LED animation across the pads of one or more MIDI controllers; plays its frames once. */
export type MidiAnimation = {
  name: string;
  frameMs: number;
  colors: MidiAnimationColor[];
  controllers: MidiAnimationController[];
  frames: string[][];
};

/** Canvas character of an unlit pad. */
export const MIDI_ANIMATION_OFF = '.';
