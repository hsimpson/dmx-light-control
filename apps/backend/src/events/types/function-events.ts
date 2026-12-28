export type FunctionEvents = {
  'function.deleted': { functionPublicId: string };
  /**
   * `beats` starts a stepped function as if it had already taken that many steps (a show seeking into a clip).
   * `sourceId` is the console control that starts it, whose level dims it; without one it plays at full level.
   * `ownTempo` keeps its own timing while a tapped tempo is held (a show's clip); real taps still step it.
   * `background` ranks it below every running function, however late it finishes loading (a show's start functions).
   */
  'function.start': {
    functionPublicId: string;
    stepped?: boolean;
    beats?: number;
    sourceId?: string;
    ownTempo?: boolean;
    background?: boolean;
  };
  /** Another console control took over a function that keeps running. */
  'function.source': { functionPublicId: string; sourceId: string };
  /** Level (0 to 1) of every console control; a function whose source is missing here keeps its last level. */
  'function.sourceLevels': { levels: Record<string, number> };
  /** Plays the next step of a function started with `stepped`; `timing` (ms) replaces that step's own. */
  'function.step': { functionPublicId: string; timing?: { fadeIn: number; hold: number; fadeOut: number } };
  /**
   * One tap for every running function; `timing` (ms) replaces the tapped step's own. `gapMs` is the tap tempo, which
   * keeps stepping them until `function.tapCleared`; `held` marks a gap from earlier taps, which this one did not measure.
   */
  'function.tap': { timing?: { fadeIn: number; hold: number; fadeOut: number }; gapMs?: number; held?: boolean };
  /** Ends the held tap tempo: functions go back to their own timing from their next step. */
  'function.tapCleared': undefined;
  /** Global crossfade time (ms) for every step without tempo timing of its own; 0 brings back each step's own. */
  'function.fadeTime': { ms: number };
  'function.stop': { functionPublicId: string };
  /** Stops every function that runs or still loads, whoever started it, except these. */
  'function.stopAll': { except: string[] };
  /** Freezes the output of these functions, stop fades included; they still count as running. */
  'function.pause': { functionPublicIds: string[] };
  /** Goes on from the frozen output; a start or stop of a frozen function resumes it as well. */
  'function.resume': { functionPublicIds: string[] };
  'function.state.request': undefined;
  'function.state': { running: string[] };
};
