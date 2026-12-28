export type ShowPlaybackStatus = 'playing' | 'paused' | 'stopped';

export type ShowPlaybackState = {
  showPublicId: string | null;
  status: ShowPlaybackStatus;
  positionMs: number;
  durationMs: number;
};

/** Ids of the soloed and muted light tracks. Never saved; a project switch clears them. */
export type ShowTracksState = { solo: string[]; muted: string[] };

export type ShowEvents = {
  /** Plays the show from `fromMs`; without it a paused show resumes and any other starts at 0. */
  'show.play': { showPublicId: string; fromMs?: number };
  'show.pause': undefined;
  'show.stop': undefined;
  /**
   * Ends the show without its end functions. The ones of `takeOver` the show runs go on for the console control
   * `sourceId`, restarted: a beat-driven one would never step again.
   */
  'show.abort': { takeOver: string[]; sourceId: string };
  'show.state': ShowPlaybackState;
  /** Asks for both `show.state` and `show.tracks`. */
  'show.state.request': undefined;
  'show.track': { trackId: string; solo: boolean; muted: boolean };
  'show.tracks': ShowTracksState;
  /** A single show was deleted; its audio files go right after. */
  'show.deleted': { showPublicId: string };
  /** Shows a project import deleted; their audio files go with them. */
  'shows.removed': { showPublicIds: string[] };
};
