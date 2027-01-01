export type MidiAnimationEvents = {
  /** Play the active project's LED animation of this name on its controllers. */
  'midiAnimation.start': { name: string };
  'midiAnimation.stop': undefined;
  /** The running animation; null when none plays. */
  'midiAnimation.state': { name: string | null };
  'midiAnimation.state.request': undefined;
};
