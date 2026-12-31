import { AppEventEmitter } from '@/events/app-event-emitter';
import { AUDIO_BYTES_PER_FRAME, AUDIO_SAMPLE_RATE } from '@/io/audio-file/decode-audio';
import { AUDIO_OUTPUT_FRAMES, AudioOutputService } from '@/io/audio-output/audio-output.service';
import { errorMessage } from '@/io/rt-audio';
import { LoadedShow, ShowRepository } from '@/shows/repositories/show.repository';
import { ShowAudioService } from '@/shows/show-audio.service';
import { showBeatsMs, showDurationMs, type ShowLightTrack } from '@/shows/show';
import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { closeSync, fstatSync, openSync, readSync } from 'node:fs';
import { ShowClock } from './show-clock';
import { ShowPlaybackStatus } from './show-events';
import { PcmClip, showPcm } from './show-pcm';
import {
  ActiveFunction,
  ActiveFunctions,
  activeFunctions,
  audibleTracks,
  beatCount,
  beatsBetween,
  diffActive,
  functionsSteppedAt,
} from './show-timeline';

const TICK_MS = 25;
const STATE_INTERVAL_MS = 100;

type Session = {
  show: LoadedShow;
  beatsMs: number[];
  durationMs: number;
  clips: PcmClip[];
  active: ActiveFunctions;
  /** Functions this show started; one the console already ran is left to the console. */
  claimed: Set<string>;
  /** Every function this show started, also ended ones: those may still be fading out. */
  started: Set<string>;
  /** Functions frozen by a pause. */
  paused: string[];
  positionMs: number;
  audioAttached: boolean;
};

/** Plays one show at a time: its audio on the project's audio output, its clips through function playback. */
@Injectable()
export class ShowPlaybackService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(ShowPlaybackService.name);
  private readonly clock = new ShowClock();
  private session: Session | null = null;
  private status: ShowPlaybackStatus = 'stopped';
  private running = new Set<string>();
  private readonly solo = new Set<string>();
  private readonly muted = new Set<string>();
  private timer: ReturnType<typeof setInterval> | undefined;
  private lastStateAt = 0;
  private projectPublicId: string | null = null;
  /** The show that last started and was not stopped since; playing it again is a jump, not a start. */
  private startedShowId: string | null = null;
  // Bumped by every play and stop: a show that finishes loading after a newer request must not start.
  private playToken = 0;

  public constructor(
    private readonly showRepository: ShowRepository,
    private readonly showAudio: ShowAudioService,
    private readonly audioOutput: AudioOutputService,
    private readonly eventEmitter: AppEventEmitter,
  ) {}

  public onModuleInit(): void {
    this.eventEmitter.on('show.play', ({ showPublicId, fromMs }) => {
      this.play(showPublicId, fromMs).catch((err: unknown) => {
        this.logger.error(`Show ${showPublicId} could not start: ${errorMessage(err)}`);
      });
    });
    this.eventEmitter.on('show.pause', () => {
      this.pause();
    });
    this.eventEmitter.on('show.stop', () => {
      this.finish();
    });
    this.eventEmitter.on('show.abort', ({ takeOver, sourceId }) => {
      this.abort(takeOver, sourceId);
    });
    this.eventEmitter.on('show.state.request', () => {
      this.emitState();
      this.emitTracks();
    });
    this.eventEmitter.on('show.track', ({ trackId, solo, muted }) => {
      toggle(this.solo, trackId, solo);
      toggle(this.muted, trackId, muted);
      this.emitTracks();
    });
    this.eventEmitter.on('show.deleted', ({ showPublicId }) => {
      this.stopRemoved([showPublicId]);
    });
    this.eventEmitter.on('shows.removed', ({ showPublicIds }) => {
      this.stopRemoved(showPublicIds);
    });
    this.eventEmitter.on('project.virtualConsoleUpdated', ({ projectPublicId }) => {
      // Also sent for reconnects and console or patch edits of the same project: only a switch ends the show.
      if (projectPublicId === this.projectPublicId) return;
      this.projectPublicId = projectPublicId;
      this.stop();
      this.solo.clear();
      this.muted.clear();
      this.emitTracks();
    });
    this.eventEmitter.on('function.state', ({ running }) => {
      const stopped = [...this.running].filter(id => !running.includes(id));
      this.running = new Set(running);
      if (this.status === 'paused' && this.session) this.giveUp(this.session, stopped);
    });
  }

  public onModuleDestroy(): void {
    this.stop();
  }

  public async play(showPublicId: string, fromMs?: number): Promise<void> {
    if (this.status === 'paused' && this.session?.show.publicId === showPublicId && fromMs === undefined) {
      this.resumeFunctions(this.session);
      this.startAt(this.session, this.session.positionMs);
      return;
    }
    // A jump or show change is no stop: the status stays, so no client (nor held LTP values) sees `stopped` between.
    this.close();
    const token = this.playToken;
    const show = await this.showRepository.findLoadedByPublicId(showPublicId);
    if (token !== this.playToken) return;
    if (!show) {
      this.logger.warn(`Show ${showPublicId} not found`);
      this.stop();
      return;
    }
    const starting = this.startedShowId !== showPublicId;
    if (starting) this.begin(show);
    this.startedShowId = showPublicId;
    const session = this.open(show);
    this.session = session;
    this.startAt(session, Math.min(fromMs ?? 0, session.durationMs));
    if (starting && show.stopRunningFunctions && this.session === session) this.stopOthers(session);
  }

  public pause(): void {
    const session = this.session;
    if (this.status !== 'playing' || !session) return;
    // Plays up to this moment first, or a beat since the last tick would be lost; that may end the show.
    this.tick();
    if (this.session !== session) return;
    this.stopClock(session);
    session.paused = [...session.started].filter(id => session.claimed.has(id) || !this.running.has(id));
    this.eventEmitter.emit('function.pause', { functionPublicIds: session.paused });
    this.status = 'paused';
    this.emitState();
  }

  public stop(): void {
    this.close();
    this.startedShowId = null;
    if (this.status === 'stopped') return;
    this.status = 'stopped';
    this.emitState();
  }

  /** A real start, no jump: the start functions run below the clips and, like the end functions, belong to no show. */
  private begin({ startFunctionPublicIds, stopRunningFunctions }: LoadedShow): void {
    // They start before the others stop, so the old light stays until they have loaded.
    for (const functionPublicId of startFunctionPublicIds.filter(id => !this.running.has(id))) {
      this.eventEmitter.emit('function.start', { functionPublicId, background: true });
    }
    // The others stop after the first tick; until then they count as stopped, so a clip on one claims and restarts it.
    if (stopRunningFunctions)
      this.running = new Set([...this.running].filter(id => startFunctionPublicIds.includes(id)));
    // Counted as running while they load, or a clip at the very start would claim and later stop them.
    startFunctionPublicIds.forEach(id => this.running.add(id));
  }

  /**
   * After the first tick: the clips loading by then hold the old light, a stop before them would black out until they
   * load. Also cancels functions still loading, such as the start functions of a show just left.
   */
  private stopOthers({ show, claimed }: Session): void {
    const { startFunctionPublicIds } = show;
    this.eventEmitter.emit('function.stopAll', { except: [...startFunctionPublicIds, ...claimed] });
    // The stop reports only loaded functions as running; the start functions may still load.
    startFunctionPublicIds.forEach(id => this.running.add(id));
  }

  /** The show played out or the user stopped it: its end functions follow, unlike when something else ends it. */
  private finish(): void {
    if (this.session) this.startEndFunctions(this.session);
    this.stop();
  }

  /** Hands over before the show's functions stop, so the light changes without a dark moment. */
  private abort(takeOver: string[], sourceId: string): void {
    for (const functionPublicId of takeOver) {
      if (this.session?.claimed.delete(functionPublicId)) {
        this.eventEmitter.emit('function.start', { functionPublicId, sourceId });
      }
    }
    this.stop();
  }

  /** Called before the show's functions stop, so the end functions fade in from their output instead of from dark. */
  private startEndFunctions(session: Session): void {
    for (const id of session.show.endFunctionPublicIds) {
      // One the show plays itself is handed over by a restart: a beat-driven one would never step again.
      if (session.claimed.delete(id) || !this.running.has(id)) {
        this.eventEmitter.emit('function.start', { functionPublicId: id });
      }
    }
  }

  /** Nothing is left to stop a deleted show with, so its light must not stay on. */
  private stopRemoved(showPublicIds: string[]): void {
    const playing = this.session?.show.publicId;
    if (playing && showPublicIds.includes(playing)) this.stop();
  }

  /** Ends the session and cancels a pending load; the status is left to the caller. */
  private close(): void {
    this.playToken++;
    const session = this.session;
    if (!session) return;
    this.halt(session);
    for (const clip of session.clips) closeSync(clip.fd);
    this.session = null;
  }

  private open(show: LoadedShow): Session {
    return {
      show,
      beatsMs: showBeatsMs(show.audioClips),
      durationMs: showDurationMs(show.audioClips, show.lightTracks),
      clips: show.audioClips.flatMap(clip => this.openClip(show, clip)),
      active: new Map(),
      claimed: new Set(),
      started: new Set(),
      paused: [],
      positionMs: 0,
      audioAttached: false,
    };
  }

  // A missing file plays as silence: the lights must still run.
  private openClip(show: LoadedShow, clip: LoadedShow['audioClips'][number]): PcmClip[] {
    if (!show.publicId || !clip.publicId) return [];
    let fd: number | undefined;
    try {
      fd = openSync(this.showAudio.clipPath(show.publicId, clip.publicId), 'r');
      const frames = Math.floor(fstatSync(fd).size / AUDIO_BYTES_PER_FRAME);
      return [{ fd, frames, startFrame: msToFrames(clip.startMs) }];
    } catch (err) {
      if (fd !== undefined) closeSync(fd);
      this.logger.warn(`Audio of clip ${clip.publicId} unavailable: ${errorMessage(err)}`);
      return [];
    }
  }

  private startAt(session: Session, positionMs: number): void {
    session.positionMs = positionMs;
    this.clock.start(positionMs);
    this.status = 'playing';
    this.timer ??= setInterval(() => {
      this.tick();
    }, TICK_MS);
    this.tick();
    this.emitState();
  }

  private stopClock(session: Session): void {
    clearInterval(this.timer);
    this.timer = undefined;
    this.detachAudio(session);
  }

  /** Functions the console stopped during a pause: Play claims them anew, unless the console runs them by then. */
  private giveUp(session: Session, functionPublicIds: string[]): void {
    for (const id of functionPublicIds) {
      if (session.claimed.delete(id)) session.active.delete(id);
    }
  }

  private resumeFunctions(session: Session): void {
    this.eventEmitter.emit('function.resume', { functionPublicIds: session.paused });
    session.paused = [];
  }

  /** Stops time, sound and the show's functions. */
  private halt(session: Session): void {
    this.stopClock(session);
    // A fade frozen by a pause must still end.
    this.resumeFunctions(session);
    this.stopFunctions(session.claimed);
    session.claimed.clear();
    session.active = new Map();
  }

  private stopFunctions(functionPublicIds: ReadonlySet<string>): void {
    for (const id of functionPublicIds) this.eventEmitter.emit('function.stop', { functionPublicId: id });
  }

  private tick(): void {
    const session = this.session;
    if (this.status !== 'playing' || !session) return;
    this.syncAudio(session);
    const positionMs = this.clock.positionMs();
    if (positionMs >= session.durationMs) {
      this.finish();
      return;
    }
    const lightTracks = audibleTracks(session.show.lightTracks, this.solo, this.muted);
    const started = this.applyFunctions(session, lightTracks, positionMs);
    this.applyBeats(session, lightTracks, positionMs, started);
    session.positionMs = positionMs;
    if (positionMs - this.lastStateAt >= STATE_INTERVAL_MS) this.emitState();
  }

  private applyFunctions(session: Session, lightTracks: ShowLightTrack[], positionMs: number): Set<string> {
    const next = activeFunctions(lightTracks, positionMs);
    const { stop, start } = diffActive(session.active, next);
    const release = (id: string) => {
      if (session.claimed.delete(id)) this.eventEmitter.emit('function.stop', { functionPublicId: id });
    };
    // A restarting function stops first; other clips start before the ending ones stop, so a clip taking over fades
    // in from their output.
    stop.filter(id => start.includes(id)).forEach(release);
    const started = new Set(start.filter(id => this.claim(session, id, next.get(id), positionMs)));
    stop.filter(id => !start.includes(id)).forEach(release);
    session.active = next;
    return started;
  }

  /** Starts a function for the show unless the console already runs it. */
  private claim(session: Session, id: string, active: ActiveFunction | undefined, positionMs: number): boolean {
    if (!active || this.running.has(id)) return false;
    session.claimed.add(id);
    session.started.add(id);
    // Seeking into a clip starts it on the step it would have reached; the beat count already covers this tick.
    const beats = active.stepped ? beatCount(session.beatsMs, active.beatsFromMs, positionMs) : 0;
    this.eventEmitter.emit('function.start', { functionPublicId: id, stepped: active.stepped, beats, ownTempo: true });
    return true;
  }

  private applyBeats(session: Session, lightTracks: ShowLightTrack[], positionMs: number, started: Set<string>): void {
    for (const beatMs of beatsBetween(session.beatsMs, session.positionMs, positionMs)) {
      for (const id of functionsSteppedAt(lightTracks, beatMs)) {
        if (session.claimed.has(id) && !started.has(id)) {
          this.eventEmitter.emit('function.step', { functionPublicId: id });
        }
      }
    }
  }

  /** Follows the output: audio clock while it is open, wall clock while not, also when it comes or goes mid-show. */
  private syncAudio(session: Session): void {
    const open = this.audioOutput.openHandle() !== null;
    if (open && !session.audioAttached) this.attachAudio(session);
    if (!open && session.audioAttached) this.detachAudio(session);
  }

  private attachAudio(session: Session): void {
    const startFrame = msToFrames(this.clock.positionMs());
    this.clock.attachAudio(this.clock.positionMs());
    this.audioOutput.setSource(() => {
      const pcm = showPcm(session.clips, startFrame + this.clock.pulledFrames(), AUDIO_OUTPUT_FRAMES, readSync);
      this.clock.onPulled(AUDIO_OUTPUT_FRAMES);
      return pcm;
    });
    session.audioAttached = true;
  }

  private detachAudio(session: Session): void {
    if (!session.audioAttached) return;
    this.audioOutput.setSource(null);
    this.clock.detachAudio();
    session.audioAttached = false;
  }

  private emitTracks(): void {
    this.eventEmitter.emit('show.tracks', { solo: [...this.solo], muted: [...this.muted] });
  }

  private emitState(): void {
    const session = this.session;
    const positionMs = session ? Math.round(session.positionMs) : 0;
    this.lastStateAt = positionMs;
    this.eventEmitter.emit('show.state', {
      showPublicId: session?.show.publicId ?? null,
      status: this.status,
      positionMs,
      durationMs: session?.durationMs ?? 0,
    });
  }
}

function toggle(ids: Set<string>, id: string, on: boolean): void {
  if (on) ids.add(id);
  else ids.delete(id);
}

function msToFrames(ms: number): number {
  return Math.round((ms * AUDIO_SAMPLE_RATE) / 1000);
}
