export type ShowPlaybackStatus = 'playing' | 'paused' | 'stopped';

export type ShowPlaybackState = {
  showPublicId: string | null;
  status: ShowPlaybackStatus;
  positionMs: number;
  durationMs: number;
};

export type ShowEvents = {
  /** Plays the show from `fromMs`; without it a paused show resumes and any other starts at 0. */
  'show.play': { showPublicId: string; fromMs?: number };
  'show.pause': undefined;
  'show.stop': undefined;
  'show.state': ShowPlaybackState;
  'show.state.request': undefined;
  /** A single show was deleted; its audio files go right after. */
  'show.deleted': { showPublicId: string };
  /** Shows a project import deleted; their audio files go with them. */
  'shows.removed': { showPublicIds: string[] };
};
